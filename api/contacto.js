// /api/contacto — recebe os formulários do site (D-054, esboço 31)
//
// GET  → entrega um bilhete assinado (prova de que o pedido passou pelo site)
// POST → verifica tudo e reencaminha o pedido para o webhook do n8n da LT, que
//        cria a lead no LT Go Data e envia o email de alerta à loja.
//
// WEBHOOK_CONTACTO, SEGREDO_CONTACTO e TOKEN_WEBHOOK_CONTACTO vêm das variáveis de
// ambiente da Vercel. O token vai no cabeçalho X-Galerias-Token, que o nó Webhook
// do n8n exige (Header Auth). A chave do CRM e o email ficam no n8n, nunca aqui.
// Modelo: api/contacto.js do site Compasso.

import crypto from 'node:crypto';

const WEBHOOK = process.env.WEBHOOK_CONTACTO;
const SEGREDO = process.env.SEGREDO_CONTACTO;
const TOKEN_WEBHOOK = process.env.TOKEN_WEBHOOK_CONTACTO;

const ORIGENS = ['https://galeriasimpacto.com', 'https://www.galeriasimpacto.com'];
for (const v of ['VERCEL_URL', 'VERCEL_BRANCH_URL', 'VERCEL_PROJECT_PRODUCTION_URL']) {
  if (process.env[v]) ORIGENS.push('https://' + process.env[v]);
}
if (!process.env.VERCEL) ORIGENS.push('http://localhost:4321', 'http://localhost:4400');

const FORMULARIOS = ['orcamento', 'contacto'];
const ASSUNTOS = ['Marcar visita', 'Pedir orçamento', 'Outra questão'];
const CONTACTOS = ['Telefone', 'WhatsApp', 'Email'];

const TEMPO_MIN = 3 * 1000; // ninguém preenche o formulário em menos de 3 s
const TEMPO_MAX = 6 * 60 * 60 * 1000; // um bilhete vale 6 horas (há quem deixe a página aberta)
const LIMITE = 5; // envios por IP...
const JANELA = 10 * 60 * 1000; // ...a cada 10 minutos

// Contagem por IP na memória de cada instância: é só um travão extra.
const envios = new Map();

function assinar(ts) {
  return crypto.createHmac('sha256', SEGREDO).update(String(ts)).digest('hex');
}

function bilheteValido(bilhete) {
  const [ts, assinatura] = String(bilhete || '').split('.');
  if (!ts || !assinatura || !/^\d+$/.test(ts)) return false;
  const esperado = Buffer.from(assinar(ts));
  const recebido = Buffer.from(assinatura);
  if (esperado.length !== recebido.length || !crypto.timingSafeEqual(esperado, recebido)) return false;
  const idade = Date.now() - Number(ts);
  return idade >= TEMPO_MIN && idade <= TEMPO_MAX;
}

function excedeuLimite(ip) {
  const agora = Date.now();
  const recentes = (envios.get(ip) || []).filter((t) => agora - t < JANELA);
  recentes.push(agora);
  envios.set(ip, recentes);
  if (envios.size > 5000) envios.clear(); // não deixar a memória crescer sem fim
  return recentes.length > LIMITE;
}

/** Texto limpo: sem caracteres de controlo (as mudanças de linha ficam onde se pede), cortado ao máximo. */
function texto(v, max, linhas = false) {
  if (typeof v !== 'string') return '';
  const limpo = linhas
    ? v.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ')
    : v.replace(/[\u0000-\u001f\u007f]/g, ' ');
  return limpo.trim().slice(0, max);
}

function validar(c) {
  const formulario = texto(c['form-name'], 20);
  const nome = texto(c.nome, 80);
  const telefone = texto(c.telefone, 25);
  const email = texto(c.email, 120).toLowerCase();

  if (!FORMULARIOS.includes(formulario)) return null;
  if (nome.length < 2) return null;
  if (!/^[+\d\s().-]{9,25}$/.test(telefone) || telefone.replace(/\D/g, '').length < 9) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return null;
  if (c.consentimento !== 'Sim') return null; // autorização RGPD obrigatória

  const assunto = texto(c.assunto, 40);
  const contacto = texto(c.contacto, 20);
  if (assunto && !ASSUNTOS.includes(assunto)) return null;
  if (contacto && !CONTACTOS.includes(contacto)) return null;

  return {
    formulario,
    origem: texto(c.origem, 80) || 'Site',
    nome,
    telefone,
    email,
    procura: texto(c.procura, 80),
    assunto,
    dia: texto(c.dia, 80),
    localidade: texto(c.localidade, 80),
    contacto,
    medidas: texto(c.medidas, 200),
    produtos: texto(c.produtos, 4000, true),
    mensagem: texto(c.mensagem, 3000, true),
  };
}

// Ligações no que a pessoa escreve são o sinal mais comum de spam. O pedido segue na mesma (nada se perde),
// marcado: o email abre com o aviso e o n8n recebe possivelSpam. "produtos" fica de fora: leva ligações do site.
const LIGACAO = /https?:\/\/|www\.|\[url|<a\s/i;
const possivelSpam = (d) => [d.nome, d.mensagem, d.medidas, d.localidade, d.dia].some((v) => LIGACAO.test(v));

/** Linhas do email, pela ordem do formulário; só as preenchidas. */
function linhas(d) {
  return [
    ['Atenção', possivelSpam(d) ? 'Possível spam: a mensagem tem ligações (links).' : ''],
    ['Formulário', d.origem],
    ['Nome', d.nome],
    ['Telefone', d.telefone],
    ['Email', d.email],
    ['Assunto', d.assunto],
    ['Dia preferido para a visita', d.dia],
    ['O que procura', d.procura],
    ['Produtos', d.produtos],
    ['Localidade', d.localidade],
    ['Prefere contacto por', d.contacto],
    ['Medidas', d.medidas],
    ['Mensagem', d.mensagem],
  ]
    .filter(([, v]) => v)
    .map(([rotulo, valor]) => ({ rotulo, valor }));
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (!WEBHOOK || !SEGREDO || !TOKEN_WEBHOOK) {
    console.error('contacto: faltam as variáveis WEBHOOK_CONTACTO / SEGREDO_CONTACTO / TOKEN_WEBHOOK_CONTACTO');
    return res.status(500).json({ ok: false });
  }

  if (req.method === 'GET') {
    const ts = Date.now();
    return res.status(200).json({ bilhete: ts + '.' + assinar(ts) });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ ok: false });
  }

  if (!ORIGENS.includes(req.headers.origin)) return res.status(403).json({ ok: false });
  if (!String(req.headers['content-type'] || '').startsWith('application/json')) {
    return res.status(415).json({ ok: false });
  }

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'desconhecido';
  if (excedeuLimite(ip)) return res.status(429).json({ ok: false });

  const corpo = req.body && typeof req.body === 'object' ? req.body : {};

  // Armadilha preenchida: é um robô. Finge que correu bem e não envia nada.
  if (corpo['campo-isco']) return res.status(200).json({ ok: true });

  if (!bilheteValido(corpo.bilhete)) return res.status(403).json({ ok: false });

  const dados = validar(corpo);
  if (!dados) return res.status(400).json({ ok: false });

  try {
    const r = await fetch(WEBHOOK, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Galerias-Token': TOKEN_WEBHOOK },
      body: JSON.stringify({
        ...dados,
        possivelSpam: possivelSpam(dados),
        linhas: linhas(dados),
        pagina: texto(req.headers.referer, 300),
        data: new Date().toISOString(),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) throw new Error('webhook respondeu ' + r.status);
  } catch (e) {
    console.error('contacto: falhou o envio para o webhook', e.message);
    return res.status(502).json({ ok: false });
  }

  return res.status(200).json({ ok: true });
}
