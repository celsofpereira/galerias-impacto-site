// Biblioteca comum do painel /admin (D-057, esboço 32). Ficheiros com "_" não são rotas na Vercel.
//
// Variáveis de ambiente (Vercel, só Production):
//   ADMIN_SEGREDO       chave para assinar a sessão (npm run criar-utilizador -- --segredo)
//   ADMIN_UTILIZADORES  contas: "email:sal:hash;email:sal:hash" (npm run criar-utilizador -- email).
//                       Só a LT cria e retira contas; quem muda a própria palavra-passe no painel
//                       fica com ela em painel/contas.enc (cifrado com ADMIN_SEGREDO, D-059).
//   GITHUB_TOKEN        chave fine-grained com "Contents: read and write" só neste repositório
//   GITHUB_REPO         "dono/repositório"
//   GITHUB_RAMO         ramo publicado (por omissão: main)

import crypto from 'node:crypto';
import { readFileSync } from 'node:fs';

export const REPO = process.env.GITHUB_REPO;
export const RAMO = process.env.GITHUB_RAMO || 'main';
const SEGREDO = process.env.ADMIN_SEGREDO;

export const CAMINHOS = {
  produtos: 'src/conteudo/produtos.json',
  projetos: 'src/conteudo/projetos.json',
  testemunhos: 'src/conteudo/testemunhos.json',
  textos: 'src/conteudo/textos.json',
  artigos: 'src/conteudo/artigos.json',
  perguntas: 'src/conteudo/perguntas.json',
};
export const PASTA_PRODUTOS = 'src/assets/produtos/';
export const PASTA_PROJETOS = 'src/assets/projetos/';
export const PASTA_ARTIGOS = 'src/assets/artigos/';

// ---------- Pedido e resposta ----------

const ORIGENS = ['https://galeriasimpacto.com', 'https://www.galeriasimpacto.com'];
for (const v of ['VERCEL_URL', 'VERCEL_BRANCH_URL', 'VERCEL_PROJECT_PRODUCTION_URL']) {
  if (process.env[v]) ORIGENS.push('https://' + process.env[v]);
}
if (!process.env.VERCEL) ORIGENS.push('http://localhost:4321', 'http://localhost:4400');

/** Os pedidos que mudam algo têm de vir do próprio site (além do cookie SameSite=Strict). */
export const origemValida = (req) => ORIGENS.includes(req.headers.origin);

export const ip = (req) => String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'desconhecido';

export function corpo(req) {
  const b = req.body;
  if (b && typeof b === 'object') return b;
  try {
    return JSON.parse(b || '{}');
  } catch {
    return {};
  }
}

export const responder = (res, estado, dados) => {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(estado).json(dados);
};

const VARIAVEIS = ['ADMIN_SEGREDO', 'ADMIN_UTILIZADORES', 'GITHUB_TOKEN', 'GITHUB_REPO'];
/** Nomes (nunca os valores) das variáveis do painel que faltam nesta publicação. */
export const variaveisEmFalta = () => VARIAVEIS.filter((v) => !String(process.env[v] ?? '').trim());
export const configurado = () => variaveisEmFalta().length === 0;

// ---------- Contas e sessão ----------

const COOKIE = 'gi_admin';
const DURACAO = 7 * 24 * 60 * 60; // 7 dias, em segundos
export const FICHEIRO_CONTAS = 'painel/contas.enc';

/** Contas criadas pela LT (variável da Vercel): email → { sal, hash }. */
function contasDaLT() {
  const mapa = new Map();
  for (const linha of String(process.env.ADMIN_UTILIZADORES || '').split(';')) {
    const [email, sal, hash] = linha.trim().split(':');
    if (email && sal && hash) mapa.set(email.toLowerCase(), { sal, hash });
  }
  return mapa;
}

// Palavras-passe mudadas no painel: ficheiro no repositório (público), por isso cifrado (AES-256-GCM).
const chave = () => crypto.createHash('sha256').update(`${SEGREDO}:contas`).digest();
function cifrar(objeto) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', chave(), iv);
  const dados = Buffer.concat([c.update(JSON.stringify(objeto)), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), dados]).toString('base64');
}
function decifrar(texto) {
  const b = Buffer.from(texto, 'base64');
  const d = crypto.createDecipheriv('aes-256-gcm', chave(), b.subarray(0, 12));
  d.setAuthTag(b.subarray(12, 28));
  return JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString());
}

let cacheMudadas = { ate: 0, contas: {}, sha: null };
/** Palavras-passe mudadas no painel ({ email: { sal, hash } }) e o sha do ficheiro; 30 s em cache. */
async function lerMudadas(fresco = false) {
  if (!fresco && Date.now() < cacheMudadas.ate) return cacheMudadas;
  try {
    const f = await github(`/contents/${FICHEIRO_CONTAS}?ref=${RAMO}`);
    cacheMudadas = { ate: Date.now() + 30000, contas: decifrar(f.content.replace(/\s/g, '')), sha: f.sha };
  } catch (e) {
    if (e.estado !== 404) throw e;
    cacheMudadas = { ate: Date.now() + 30000, contas: {}, sha: null };
  }
  return cacheMudadas;
}

/** Contas em vigor: as da LT, com a palavra-passe mudada no painel quando existir. */
async function contas(fresco = false) {
  const mapa = contasDaLT();
  const { contas: mudadas } = await lerMudadas(fresco);
  for (const [email, c] of Object.entries(mudadas)) if (mapa.has(email)) mapa.set(email, c);
  return mapa;
}

export const derivar = (senha, sal) =>
  crypto.scryptSync(String(senha), Buffer.from(sal, 'base64url'), 32, { N: 16384, r: 8, p: 1 }).toString('base64url');

const SAL_FALSO = crypto.randomBytes(16).toString('base64url');

/** Verifica email e palavra-passe; demora o mesmo quer a conta exista quer não. */
export async function verificarConta(email, senha) {
  const conta = (await contas()).get(String(email || '').trim().toLowerCase());
  const calculado = Buffer.from(derivar(senha || '', conta ? conta.sal : SAL_FALSO));
  if (!conta) return false;
  const guardado = Buffer.from(conta.hash);
  return guardado.length === calculado.length && crypto.timingSafeEqual(guardado, calculado);
}

/** Grava a nova palavra-passe da conta (um commit em painel/contas.enc). */
export async function mudarSenha(email, nova) {
  const atual = await lerMudadas(true);
  const sal = crypto.randomBytes(16).toString('base64url');
  const novas = { ...atual.contas, [email]: { sal, hash: derivar(nova, sal) } };
  for (const e of Object.keys(novas)) if (!contasDaLT().has(e)) delete novas[e]; // contas retiradas pela LT
  await github(`/contents/${FICHEIRO_CONTAS}`, {
    method: 'PUT',
    body: JSON.stringify({ message: 'Painel: palavra-passe alterada', content: cifrar(novas), branch: RAMO, ...(atual.sha ? { sha: atual.sha } : {}) }),
  });
  cacheMudadas = { ate: 0, contas: {}, sha: null };
  return novas[email].hash;
}

const assinar = (texto) => crypto.createHmac('sha256', SEGREDO).update(texto).digest('base64url');
// A sessão leva uma marca da palavra-passe: ao mudá-la, as sessões abertas noutros sítios terminam.
const marca = (hash) => hash.slice(0, 12);

export async function abrirSessao(res, email, hash) {
  email = email.toLowerCase();
  hash ??= (await contas()).get(email).hash;
  const fim = Math.floor(Date.now() / 1000) + DURACAO;
  const valor = `${Buffer.from(email).toString('base64url')}.${fim}.${marca(hash)}`;
  const seguro = process.env.VERCEL ? '; Secure' : '';
  res.setHeader('Set-Cookie', `${COOKIE}=${valor}.${assinar(valor)}; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=${DURACAO}${seguro}`);
}

export function fecharSessao(res) {
  const seguro = process.env.VERCEL ? '; Secure' : '';
  res.setHeader('Set-Cookie', `${COOKIE}=; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=0${seguro}`);
}

/** Email da sessão válida, ou null. A conta tem de existir e a palavra-passe ser a mesma. */
export async function sessao(req) {
  const m = String(req.headers.cookie || '').match(/(?:^|;\s*)gi_admin=([^;]+)/);
  if (!m || !SEGREDO) return null;
  const [emailB64, fim, marcaSessao, assinatura] = m[1].split('.');
  if (!emailB64 || !fim || !marcaSessao || !assinatura) return null;
  const esperada = Buffer.from(assinar(`${emailB64}.${fim}.${marcaSessao}`));
  const recebida = Buffer.from(assinatura);
  if (esperada.length !== recebida.length || !crypto.timingSafeEqual(esperada, recebida)) return null;
  if (Number(fim) < Date.now() / 1000) return null;
  const email = Buffer.from(emailB64, 'base64url').toString();
  const conta = (await contas()).get(email);
  return conta && marca(conta.hash) === marcaSessao ? email : null;
}

// ---------- Recuperar a palavra-passe (esboço 37, D-065) ----------

/** Conta em vigor com este email ({ sal, hash }), ou undefined. */
export const contaDe = async (email, fresco = false) => (await contas(fresco)).get(String(email || '').trim().toLowerCase());

const VALIDADE_LIGACAO = 30 * 60; // 30 minutos, em segundos
// A ligação leva uma marca da palavra-passe atual: depois de a mudar, deixa de funcionar (só serve uma vez).
const marcaLigacao = (hash) => crypto.createHash('sha256').update(`ligacao:${hash}`).digest('base64url').slice(0, 16);

/** Código da ligação enviada por email: email.fim.marca.assinatura. */
export function criarLigacao(email, hash) {
  const fim = Math.floor(Date.now() / 1000) + VALIDADE_LIGACAO;
  const valor = `${Buffer.from(email).toString('base64url')}.${fim}.${marcaLigacao(hash)}`;
  return `${valor}.${assinar(`recuperar:${valor}`)}`;
}

/** Email da conta de uma ligação válida (assinada, dentro do prazo, ainda por usar), ou null. */
export async function lerLigacao(codigo) {
  const [emailB64, fim, marcaRecebida, assinatura] = String(codigo || '').split('.');
  if (!emailB64 || !fim || !marcaRecebida || !assinatura || !SEGREDO) return null;
  const esperada = Buffer.from(assinar(`recuperar:${emailB64}.${fim}.${marcaRecebida}`));
  const recebida = Buffer.from(assinatura);
  if (esperada.length !== recebida.length || !crypto.timingSafeEqual(esperada, recebida)) return null;
  if (Number(fim) < Date.now() / 1000) return null;
  const email = Buffer.from(emailB64, 'base64url').toString();
  // Sem cache: noutro servidor a cache de 30 s ainda teria a palavra-passe antiga e a ligação voltaria a servir.
  const conta = await contaDe(email, true);
  return conta && marcaLigacao(conta.hash) === marcaRecebida ? email : null;
}

// ---------- GitHub ----------

export async function github(caminho, opcoes = {}) {
  const r = await fetch(`https://api.github.com/repos/${REPO}${caminho}`, {
    ...opcoes,
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'painel-galerias-impacto',
      ...(opcoes.body ? { 'Content-Type': 'application/json' } : {}),
    },
    signal: AbortSignal.timeout(15000),
  });
  const dados = await r.json().catch(() => ({}));
  if (!r.ok) {
    const erro = new Error(`GitHub ${r.status} em ${caminho}: ${dados.message || ''}`);
    erro.estado = r.status;
    throw erro;
  }
  return dados;
}

/** Último commit do ramo e a lista de ficheiros (caminho → sha do conteúdo). */
export async function estadoAtual() {
  const ref = await github(`/git/ref/heads/${RAMO}`);
  const commit = ref.object.sha;
  return { commit, ficheiros: await ficheirosDe(commit) };
}

export async function ficheirosDe(commit) {
  const c = await github(`/git/commits/${commit}`);
  const arvore = await github(`/git/trees/${c.tree.sha}?recursive=1`);
  if (arvore.truncated) throw new Error('Árvore do repositório truncada pelo GitHub');
  const ficheiros = new Map();
  for (const e of arvore.tree) if (e.type === 'blob') ficheiros.set(e.path, e.sha);
  return ficheiros;
}

export async function lerJson(sha) {
  const b = await github(`/git/blobs/${sha}`);
  return JSON.parse(Buffer.from(b.content, 'base64').toString('utf8'));
}

// ---------- Categorias (lidas dos ficheiros de navegação, a fonte única) ----------

/**
 * Pares categoria → subcategorias de produto, a partir do texto de src/data/navegacao.ts
 * (ficam de fora as subcategorias com href, que ligam para fora do catálogo).
 * O `check` confirma que esta leitura bate certo com o próprio navegacao.ts (scripts/regras.mjs).
 */
export function lerCategoriasCatalogo(texto) {
  const bloco = texto.slice(texto.indexOf('export const categorias'), texto.indexOf('export const porMedida'));
  const mapa = {};
  let atual = null;
  for (const linha of bloco.split(/\r?\n/)) {
    const cat = linha.match(/^ {4}slug: '([a-z0-9-]+)',/);
    if (cat) {
      atual = cat[1];
      mapa[atual] = [];
      continue;
    }
    const sub = linha.match(/^ {6}\{ rotulo: '[^']*', slug: '([a-z0-9-]+)'( \}|, href)/);
    if (sub && atual && sub[2] === ' }') mapa[atual].push(sub[1]);
  }
  return mapa;
}

/** Tipos de projeto, a partir do texto de src/data/projetos.ts. */
export const lerCategoriasProjetos = (texto) => [...texto.matchAll(/\{ id: '([a-z0-9-]+)', nome: '/g)].map((m) => m[1]);

let cache;
export function categorias() {
  cache ??= {
    catalogo: lerCategoriasCatalogo(readFileSync(new URL('../../src/data/navegacao.ts', import.meta.url), 'utf8')),
    projetos: lerCategoriasProjetos(readFileSync(new URL('../../src/data/projetos.ts', import.meta.url), 'utf8')),
  };
  return cache;
}

// ---------- Validação ----------

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const NOME_FOTO = /^[a-z0-9]+(?:-[a-z0-9]+)*$/; // sem "_" no início: _heroi e _ajuda são da LT

function texto(v, campo, min, max, erros) {
  if (typeof v !== 'string') return erros.push(`${campo}: em falta`), '';
  const t = v.replace(/\s+/g, ' ').trim();
  if (t.length < min) erros.push(`${campo}: demasiado curto`);
  if (t.length > max) erros.push(`${campo}: demasiado longo (máx. ${max})`);
  if (/[<>]/.test(t)) erros.push(`${campo}: não pode ter os sinais < ou >`);
  return t;
}

/** Ligação para uma página do próprio site: { rotulo, href } com href "/…". */
function ligacaoInterna(l, campo, erros) {
  if (!l || typeof l !== 'object') return erros.push(`${campo}: inválida`), null;
  const href = String(l.href || '');
  if (!/^\/[a-z0-9\-/]*(#[a-z0-9-]+)?$/.test(href) || href.length > 120) erros.push(`${campo}: endereço inválido`);
  return { rotulo: texto(l.rotulo, `${campo} (nome)`, 2, 60, erros), href };
}

function lista(v, campo, max, erros) {
  if (!Array.isArray(v)) return erros.push(`${campo}: tem de ser uma lista`), [];
  if (v.length > max) erros.push(`${campo}: demasiados (máx. ${max})`);
  return v.slice(0, max);
}

/**
 * Valida e normaliza cada ficheiro de conteúdo. `existe(caminho)` diz se uma foto existe
 * (no repositório ou nas fotos novas deste envio). Devolve { dados, erros }.
 */
export const validar = {
  produtos(v, existe) {
    const erros = [];
    const { catalogo } = categorias();
    const slugs = new Set();
    const dados = lista(v, 'Produtos', 3000, erros).map((p, i) => {
      const onde = `Produto ${i + 1}`;
      if (!p || typeof p !== 'object') return erros.push(`${onde}: inválido`), null;
      const nome = texto(p.nome, `${onde} (nome)`, 2, 120, erros);
      const o = { slug: String(p.slug || ''), nome, categoria: String(p.categoria || ''), subcategoria: String(p.subcategoria || '') };
      if (!SLUG.test(o.slug) || o.slug.length > 90) erros.push(`${nome || onde}: endereço inválido`);
      if (slugs.has(o.slug)) erros.push(`${nome}: endereço repetido (${o.slug})`);
      slugs.add(o.slug);
      if (!catalogo[o.categoria]?.includes(o.subcategoria)) erros.push(`${nome}: categoria ou subcategoria inválida`);
      const fotos = [p.foto, ...lista(p.galeria ?? [], `${nome} (galeria)`, 40, erros)];
      for (const f of fotos) {
        if (typeof f !== 'string' || !NOME_FOTO.test(f)) erros.push(`${nome}: nome de foto inválido`);
        else if (!existe(`${PASTA_PRODUTOS}${o.categoria}/${f}.jpg`)) erros.push(`${nome}: foto em falta (${f})`);
      }
      o.foto = p.foto;
      if (p.etiqueta !== undefined) {
        if (p.etiqueta !== 'Novidade') erros.push(`${nome}: etiqueta inválida`);
        o.etiqueta = 'Novidade';
      }
      if (p.galeria?.length) o.galeria = p.galeria;
      if (p.caracteristicas?.length) {
        o.caracteristicas = lista(p.caracteristicas, `${nome} (características)`, 40, erros).map((c, j) =>
          texto(c, `${nome} (característica ${j + 1})`, 1, 300, erros),
        );
      }
      return o;
    });
    return { dados, erros };
  },

  projetos(v, existe) {
    const erros = [];
    const tipos = categorias().projetos;
    const dados = lista(v, 'Projetos', 1000, erros).map((p, i) => {
      const onde = `Projeto ${i + 1}`;
      if (!p || typeof p !== 'object') return erros.push(`${onde}: inválido`), null;
      if (typeof p.foto !== 'string' || !/^projeto-\d+$/.test(p.foto)) erros.push(`${onde}: nome de foto inválido`);
      else if (!existe(`${PASTA_PROJETOS}${p.foto}.jpg`)) erros.push(`${onde}: foto em falta (${p.foto})`);
      if (!tipos.includes(p.categoria)) erros.push(`${onde}: tipo inválido`);
      return { foto: p.foto, categoria: p.categoria };
    });
    return { dados, erros };
  },

  testemunhos(v) {
    const erros = [];
    const dados = lista(v, 'Testemunhos', 100, erros).map((t, i) => {
      const onde = `Testemunho ${i + 1}`;
      if (!t || typeof t !== 'object') return erros.push(`${onde}: inválido`), null;
      const o = { texto: texto(t.texto, `${onde} (texto)`, 10, 1500, erros), autor: texto(t.autor, `${onde} (nome)`, 2, 80, erros) };
      if (t.contexto) o.contexto = texto(t.contexto, `${onde} (o que comprou)`, 2, 80, erros);
      return o;
    });
    return { dados, erros };
  },

  textos(v) {
    const erros = [];
    if (!v || typeof v !== 'object' || !v.inicio || !v.horario) return { dados: null, erros: ['Textos: inválidos'] };
    const dados = {
      inicio: {
        sobretitulo: texto(v.inicio.sobretitulo, 'Topo da página inicial (sobretítulo)', 2, 60, erros),
        titulo: texto(v.inicio.titulo, 'Topo da página inicial (título)', 2, 60, erros),
        apoio: texto(v.inicio.apoio, 'Topo da página inicial (frase)', 2, 160, erros),
      },
      horario: {
        linhas: lista(v.horario.linhas, 'Horário', 5, erros).map((l, j) => texto(l, `Horário (linha ${j + 1})`, 2, 120, erros)),
        notaOrcamentos: texto(v.horario.notaOrcamentos, 'Horário (nota dos orçamentos)', 2, 300, erros),
      },
    };
    if (!dados.horario.linhas.length) erros.push('Horário: pelo menos uma linha');

    // Aviso no topo do site e "Sobre nós" (D-066, esboço 38).
    const av = v.aviso && typeof v.aviso === 'object' ? v.aviso : {};
    dados.aviso = { ligado: av.ligado === true, texto: '', ligacao: null, ate: '' };
    if (dados.aviso.ligado || av.texto) dados.aviso.texto = texto(av.texto ?? '', 'Aviso no topo do site (texto)', dados.aviso.ligado ? 5 : 0, 120, erros);
    if (av.ligacao) dados.aviso.ligacao = ligacaoInterna(av.ligacao, 'Aviso no topo do site (ligação)', erros);
    if (av.ate) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(av.ate) || Number.isNaN(Date.parse(av.ate))) erros.push('Aviso no topo do site: data inválida');
      else dados.aviso.ate = av.ate;
    }
    const so = v.sobre && typeof v.sobre === 'object' ? v.sobre : {};
    dados.sobre = {
      titulo: texto(so.titulo, 'Sobre nós (título)', 2, 80, erros),
      paragrafos: lista(so.paragrafos ?? [], 'Sobre nós (texto)', 4, erros).map((t, j) => texto(t, `Sobre nós (parágrafo ${j + 1})`, 10, 1500, erros)),
    };
    if (!dados.sobre.paragrafos.length) erros.push('Sobre nós: falta o texto');
    return { dados, erros };
  },

  // Perguntas frequentes (D-066, esboço 38): temas fixos; as 3 respostas automáticas vêm da morada e do horário.
  perguntas(v) {
    const erros = [];
    const temas = ['entrega-e-montagem', 'orcamentos', 'visitar-a-loja'];
    if (!Array.isArray(v) || v.length !== temas.length || v.some((g, i) => g?.id !== temas[i])) {
      return { dados: null, erros: ['Perguntas frequentes: os temas não podem mudar'] };
    }
    const autos = [];
    const dados = v.map((g) => ({
      id: g.id,
      perguntas: lista(g.perguntas, `Perguntas frequentes (${g.id})`, 20, erros).map((p, j) => {
        const onde = `Pergunta ${j + 1} de "${g.id}"`;
        if (!p || typeof p !== 'object') return erros.push(`${onde}: inválida`), null;
        const pergunta = texto(p.pergunta, `${onde} (pergunta)`, 5, 200, erros);
        if (p.auto !== undefined) {
          if (!['morada', 'horario', 'visita'].includes(p.auto)) erros.push(`${pergunta}: resposta automática inválida`);
          autos.push(p.auto);
          return { pergunta, auto: p.auto };
        }
        const o = { pergunta, resposta: texto(p.resposta, `${pergunta || onde} (resposta)`, 10, 1500, erros) };
        const ligacoes = lista(p.ligacoes ?? [], `${pergunta} (ligações)`, 3, erros).map((l) => ligacaoInterna(l, `${pergunta} (ligação)`, erros));
        if (ligacoes.length) o.ligacoes = ligacoes;
        return o;
      }),
    }));
    if (autos.length !== 3 || new Set(autos).size !== 3) erros.push('Perguntas frequentes: as 3 respostas automáticas (morada, horário, visita) têm de ficar');
    return { dados, erros };
  },

  // Blog (D-061). O texto segue o Markdown reduzido de src/scripts/textoArtigo.ts, que escapa o HTML.
  artigos(v, existe) {
    const erros = [];
    const slugs = new Set();
    const dados = lista(v, 'Artigos', 500, erros).map((a, i) => {
      if (!a || typeof a !== 'object') return erros.push(`Artigo ${i + 1}: inválido`), null;
      const titulo = texto(a.titulo, `Artigo ${i + 1} (título)`, 2, 120, erros);
      const onde = titulo || `Artigo ${i + 1}`;
      const o = { slug: String(a.slug || ''), titulo, data: String(a.data || '') };
      // Com pelo menos uma letra: /blog/2 é a segunda página da lista.
      if (!SLUG.test(o.slug) || o.slug.length > 90 || !/[a-z]/.test(o.slug)) erros.push(`${onde}: endereço inválido`);
      if (slugs.has(o.slug)) erros.push(`${onde}: endereço repetido (${o.slug})`);
      slugs.add(o.slug);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(o.data) || Number.isNaN(Date.parse(o.data))) erros.push(`${onde}: data inválida`);
      const rascunho = a.rascunho === true;
      o.foto = String(a.foto || '');
      if (o.foto) {
        if (!NOME_FOTO.test(o.foto)) erros.push(`${onde}: nome da foto de capa inválido`);
        else if (!existe(`${PASTA_ARTIGOS}${o.foto}.jpg`)) erros.push(`${onde}: foto de capa em falta`);
      } else if (!rascunho) erros.push(`${onde}: falta a foto de capa`);
      o.resumo = rascunho && !a.resumo ? '' : texto(a.resumo, `${onde} (resumo)`, 10, 160, erros);
      if (typeof a.texto !== 'string') erros.push(`${onde}: texto em falta`);
      o.texto = String(a.texto ?? '').replace(/\r\n?/g, '\n').trim();
      if (o.texto.length > 40000) erros.push(`${onde}: texto demasiado longo`);
      if (!rascunho && o.texto.length < 50) erros.push(`${onde}: texto demasiado curto`);
      for (const m of o.texto.matchAll(/^\s*!\[[^\]]*\]\(([^)]*)\)\s*$/gm)) {
        if (!NOME_FOTO.test(m[1])) erros.push(`${onde}: nome de foto inválido no texto`);
        else if (!existe(`${PASTA_ARTIGOS}${m[1]}.jpg`)) erros.push(`${onde}: foto em falta no texto (${m[1]})`);
      }
      const produtos = lista(a.produtos ?? [], `${onde} (produtos)`, 4, erros);
      if (produtos.some((s) => typeof s !== 'string' || !SLUG.test(s))) erros.push(`${onde}: produto inválido`);
      if (produtos.length) o.produtos = produtos;
      // Casa de cliente (esboço 35, D-063): ficha, galeria de fotos de projetos e testemunho, todos opcionais.
      if (a.tipo !== undefined && a.tipo !== 'cliente') erros.push(`${onde}: tipo inválido`);
      if (a.tipo === 'cliente') {
        o.tipo = 'cliente';
        const f = a.ficha && typeof a.ficha === 'object' ? a.ficha : {};
        const ficha = {};
        for (const [chave, rotulo] of [['feito', 'o que fizemos'], ['onde', 'onde'], ['prazo', 'prazo']]) {
          if (typeof f[chave] === 'string' && f[chave].trim()) ficha[chave] = texto(f[chave], `${onde} (${rotulo})`, 1, 60, erros);
        }
        if (Object.keys(ficha).length) o.ficha = ficha;
        const galeria = lista(a.galeria ?? [], `${onde} (fotos do projeto)`, 3, erros);
        for (const g of galeria) {
          if (typeof g !== 'string' || !/^projeto-\d+$/.test(g)) erros.push(`${onde}: foto do projeto inválida`);
          else if (!existe(`${PASTA_PROJETOS}${g}.jpg`)) erros.push(`${onde}: foto do projeto em falta (${g})`);
        }
        if (galeria.length) o.galeria = galeria;
        const t = a.testemunho;
        if (t && typeof t === 'object' && (t.texto || t.autor)) {
          o.testemunho = { texto: texto(t.texto, `${onde} (testemunho)`, 10, 1500, erros), autor: texto(t.autor, `${onde} (nome do cliente)`, 2, 80, erros) };
          if (t.contexto) o.testemunho.contexto = texto(t.contexto, `${onde} (o que comprou)`, 2, 80, erros);
        }
      }
      if (rascunho) o.rascunho = true;
      return o;
    });
    return { dados, erros };
  },
};

/** Caminhos permitidos para fotos novas. */
export function caminhoFotoValido(caminho) {
  if (/^src\/assets\/artigos\/[a-z0-9]+(?:-[a-z0-9]+)*\.jpg$/.test(String(caminho))) return true;
  const m = String(caminho).match(/^src\/assets\/(?:produtos\/([a-z0-9-]+)\/([a-z0-9-]+)|projetos\/(projeto-\d+))\.jpg$/);
  if (!m) return false;
  if (m[1]) return Boolean(categorias().catalogo[m[1]]) && NOME_FOTO.test(m[2]);
  return true;
}
