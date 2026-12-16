// POST /api/admin/recuperar — recuperar a palavra-passe do painel por email (esboço 37, D-065).
//   { email }           → envia para esse email uma ligação para escolher outra (30 minutos, uma só vez)
//   { ligacao }         → de que conta é a ligação (ou que já não funciona)
//   { ligacao, nova }   → grava a nova palavra-passe (painel/contas.enc) e abre a sessão
//
// O email sai pelo fluxo n8n "[Site Galerias Impacto] Recuperar palavra-passe do painel":
//   WEBHOOK_RECUPERAR       endereço do webhook desse fluxo
//   TOKEN_WEBHOOK_CONTACTO  o mesmo cabeçalho X-Galerias-Token dos formulários do site
// A resposta ao pedido é sempre a mesma, haja ou não conta com esse email.
import { abrirSessao, configurado, contaDe, corpo, criarLigacao, ip, lerLigacao, mudarSenha, origemValida, responder } from './_lib.js';

const WEBHOOK = process.env.WEBHOOK_RECUPERAR;
const TOKEN_WEBHOOK = process.env.TOKEN_WEBHOOK_CONTACTO;

const JANELA = 60 * 60 * 1000; // 1 hora
const pedidos = new Map(); // na memória de cada instância: travão extra, como na entrada

function excede(chave, limite) {
  const agora = Date.now();
  const lista = (pedidos.get(chave) || []).filter((t) => agora - t < JANELA);
  lista.push(agora);
  pedidos.set(chave, lista);
  if (pedidos.size > 5000) pedidos.clear();
  return lista.length > limite;
}

const FORA_DE_PRAZO = 'Esta ligação já não funciona: passou de 30 minutos ou já foi usada. Peça outra.';

export default async function handler(req, res) {
  if (req.method !== 'POST') return responder(res, 405, { erro: 'Método não permitido' });
  if (!origemValida(req)) return responder(res, 403, { erro: 'Origem não permitida' });
  if (!configurado()) return responder(res, 503, { erro: 'O painel ainda não está configurado.' });

  const { email, ligacao, nova } = corpo(req);

  try {
    // Escolher a nova palavra-passe a partir da ligação do email.
    if (ligacao !== undefined) {
      const conta = await lerLigacao(ligacao);
      if (!conta) return responder(res, 400, { erro: FORA_DE_PRAZO, foraDePrazo: true });
      if (nova === undefined) return responder(res, 200, { email: conta });
      const n = String(nova);
      if (n.length < 12) return responder(res, 400, { erro: 'A nova palavra-passe tem de ter pelo menos 12 caracteres.' });
      if (n.length > 200) return responder(res, 400, { erro: 'A nova palavra-passe é demasiado longa.' });
      const hash = await mudarSenha(conta, n);
      await abrirSessao(res, conta, hash);
      return responder(res, 200, { ok: true });
    }

    // Pedir a ligação.
    const e = String(email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) || e.length > 200) return responder(res, 400, { erro: 'Escreva um email válido.' });
    const demaisEmail = excede(`email:${e}`, 3); // conta os dois, mesmo quando o primeiro já passou
    const demaisIp = excede(`ip:${ip(req)}`, 10);
    if (demaisEmail || demaisIp) {
      return responder(res, 429, { erro: 'Já pediu várias ligações. Espere uma hora e tente outra vez.' });
    }
    if (!WEBHOOK || !TOKEN_WEBHOOK) {
      console.error('recuperar: faltam as variáveis WEBHOOK_RECUPERAR / TOKEN_WEBHOOK_CONTACTO');
      return responder(res, 503, { erro: 'O envio do email ainda não está ligado. Fale com a LT.' });
    }
    const conta = await contaDe(e);
    if (conta) {
      const r = await fetch(WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Galerias-Token': TOKEN_WEBHOOK },
        body: JSON.stringify({ para: e, ligacao: `${req.headers.origin}/admin#recuperar=${criarLigacao(e, conta.hash)}`, minutos: 30 }),
        signal: AbortSignal.timeout(8000),
      });
      if (!r.ok) throw new Error(`webhook respondeu ${r.status}`);
    }
    return responder(res, 200, { ok: true });
  } catch (err) {
    console.error('recuperar:', err.message);
    return responder(res, 502, { erro: 'Não foi possível fazer isto agora. Tente outra vez dentro de momentos.' });
  }
}
