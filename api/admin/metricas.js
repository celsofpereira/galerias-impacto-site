// GET /api/admin/metricas?periodo=7|30|365 → números do ecrã Início do painel (esboço 50, D-087).
// Cada fonte é opcional e falha sozinha: o painel mostra o que houver.
//   Publicações: histórico do GitHub (commits "Painel: …" em src/conteudo).
//   Pedidos:     fluxo n8n "[Site Galerias Impacto] Métricas do painel" (WEBHOOK_METRICAS, com o mesmo
//                cabeçalho X-Galerias-Token dos formulários). Só data e origem de cada pedido, sem dados pessoais.
//   Visitas:     Plausible Stats API v2 (PLAUSIBLE_API_KEY + PUBLIC_PLAUSIBLE_DOMAIN), depois do lançamento.
import { RAMO, github, responder, sessao } from './_lib.js';

const WEBHOOK = process.env.WEBHOOK_METRICAS;
const TOKEN_WEBHOOK = process.env.TOKEN_WEBHOOK_CONTACTO;
const PLAUSIBLE_CHAVE = process.env.PLAUSIBLE_API_KEY;
const PLAUSIBLE_SITE = process.env.PUBLIC_PLAUSIBLE_DOMAIN;
const OBJETIVOS = ['Telefone', 'WhatsApp'];

const PERIODOS = { 7: 7, 30: 30, 365: 365 };

/** Data AAAA-MM-DD em Lisboa (a loja e o Plausible contam pelo dia de cá). */
const diaLisboa = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon' }).format(d);
const somarDias = (dia, n) => {
  const d = new Date(`${dia}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/**
 * Baldes do gráfico: um por dia (7 e 30 dias) ou um por mês (12 meses), do mais antigo ao mais recente.
 * `chave(dia)` diz a que balde pertence um dia.
 */
function baldes(inicio, fim, mensal) {
  const chave = (dia) => (mensal ? dia.slice(0, 7) : dia);
  const lista = [];
  for (let d = inicio; d <= fim; d = somarDias(d, 1)) if (lista.at(-1) !== chave(d)) lista.push(chave(d));
  return { lista, chave };
}

async function publicacoes() {
  const commits = await github(`/commits?sha=${RAMO}&path=src/conteudo&per_page=30`);
  return commits
    .map((c) => ({ mensagem: String(c.commit?.message ?? '').split('\n')[0], data: c.commit?.committer?.date }))
    .filter((c) => c.mensagem.startsWith('Painel: ') && c.data)
    .slice(0, 4)
    .map((c) => ({ resumo: c.mensagem.slice('Painel: '.length), data: c.data }));
}

async function pedidos(desde) {
  if (!WEBHOOK || !TOKEN_WEBHOOK) return null;
  const r = await fetch(`${WEBHOOK}?desde=${desde}`, {
    headers: { 'X-Galerias-Token': TOKEN_WEBHOOK },
    signal: AbortSignal.timeout(10000),
  });
  if (!r.ok) throw new Error(`n8n ${r.status}`);
  const d = await r.json();
  const lista = Array.isArray(d?.pedidos) ? d.pedidos : [];
  return lista
    .map((p) => ({ dia: String(p?.dia ?? '').slice(0, 10), origem: String(p?.origem ?? '').slice(0, 80) || 'Site' }))
    .filter((p) => /^\d{4}-\d{2}-\d{2}$/.test(p.dia));
}

async function plausible(consulta) {
  const r = await fetch('https://plausible.io/api/v2/query', {
    method: 'POST',
    headers: { Authorization: `Bearer ${PLAUSIBLE_CHAVE}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ site_id: PLAUSIBLE_SITE, ...consulta }),
    signal: AbortSignal.timeout(10000),
  });
  if (!r.ok) throw new Error(`Plausible ${r.status}`);
  return (await r.json()).results ?? [];
}

/** Visitas e cliques para ligar/WhatsApp por dia (os dois períodos de uma vez) e as páginas mais vistas. */
async function visitas(inicioAnterior, inicio, fim) {
  if (!PLAUSIBLE_CHAVE || !PLAUSIBLE_SITE) return null;
  const [porDia, cliques, paginas] = await Promise.all([
    plausible({ metrics: ['visits'], date_range: [inicioAnterior, fim], dimensions: ['time:day'] }),
    plausible({
      metrics: ['events'],
      date_range: [inicioAnterior, fim],
      dimensions: ['time:day'],
      filters: [['is', 'event:goal', OBJETIVOS]],
    }),
    plausible({
      metrics: ['visitors'],
      date_range: [inicio, fim],
      dimensions: ['event:page'],
      order_by: [['visitors', 'desc']],
      pagination: { limit: 30 },
    }),
  ]);
  const mapa = (linhas) => new Map(linhas.map((l) => [String(l.dimensions[0]).slice(0, 10), Number(l.metrics[0]) || 0]));
  return {
    visitas: mapa(porDia),
    cliques: mapa(cliques),
    paginas: paginas.map((l) => ({ caminho: String(l.dimensions[0]), visitantes: Number(l.metrics[0]) || 0 })),
  };
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return responder(res, 405, { erro: 'Método não permitido' });
  const email = await sessao(req).catch(() => null);
  if (!email) return responder(res, 401, { erro: 'Sessão terminada. Entre outra vez.' });

  const url = new URL(req.url, 'http://local');
  const dias = PERIODOS[url.searchParams.get('periodo')] ?? 30;
  const mensal = dias === 365;
  const fim = diaLisboa(new Date());
  const inicio = somarDias(fim, -(dias - 1));
  const inicioAnterior = somarDias(inicio, -dias);
  const fimAnterior = somarDias(inicio, -1);
  const { lista, chave } = baldes(inicio, fim, mensal);

  const [pub, ped, vis] = await Promise.allSettled([publicacoes(), pedidos(inicioAnterior), visitas(inicioAnterior, inicio, fim)]);
  for (const [nome, r] of [['publicações', pub], ['pedidos', ped], ['visitas', vis]]) {
    if (r.status === 'rejected') console.error(`metricas: ${nome}:`, r.reason?.message ?? r.reason);
  }

  /** Série do gráfico, total do período e total do período anterior, a partir de um mapa dia → número. */
  const resumir = (mapa) => {
    const serie = lista.map(() => 0);
    let total = 0;
    let anterior = 0;
    for (const [dia, n] of mapa) {
      if (dia >= inicio && dia <= fim) {
        total += n;
        const i = lista.indexOf(chave(dia));
        if (i >= 0) serie[i] += n;
      } else if (dia >= inicioAnterior && dia <= fimAnterior) anterior += n;
    }
    return { serie, total, anterior };
  };

  let pedidosRes = null;
  if (ped.status === 'fulfilled' && ped.value) {
    const porDia = new Map();
    const porOrigem = new Map();
    for (const p of ped.value) {
      porDia.set(p.dia, (porDia.get(p.dia) ?? 0) + 1);
      if (p.dia >= inicio && p.dia <= fim) porOrigem.set(p.origem, (porOrigem.get(p.origem) ?? 0) + 1);
    }
    pedidosRes = {
      ...resumir(porDia),
      origens: [...porOrigem].map(([origem, n]) => ({ origem, n })).sort((a, b) => b.n - a.n),
    };
  }

  let visitasRes = null;
  if (vis.status === 'fulfilled' && vis.value) {
    visitasRes = { visitas: resumir(vis.value.visitas), cliques: resumir(vis.value.cliques), paginas: vis.value.paginas };
  }

  return responder(res, 200, {
    periodo: dias,
    rotulos: lista,
    mensal,
    publicacoes: pub.status === 'fulfilled' ? pub.value : [],
    pedidos: pedidosRes,
    pedidosErro: ped.status === 'rejected',
    visitas: visitasRes,
    visitasErro: vis.status === 'rejected',
  });
}
