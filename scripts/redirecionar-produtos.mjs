// Gera os 301 das páginas de produto do site antigo (Wix, /product-page/…) para o site novo (D-084).
// Fonte: design/site-atual/produtos-sitemap.xml (cópia do store-products-sitemap.xml do Wix, 2026-12-17).
// Destino: o produto com o mesmo nome; senão, a categoria pelas palavras do nome; senão, a pesquisa.
// Uso: node scripts/redirecionar-produtos.mjs   (reescreve as entradas /product-page/ do vercel.json)
// Voltar a correr se a loja mudar o nome (slug) ou apagar produtos no painel.
import fs from 'node:fs';

const produtos = JSON.parse(fs.readFileSync('src/conteudo/produtos.json', 'utf8'));
const xml = fs.readFileSync('design/site-atual/produtos-sitemap.xml', 'utf8');
const antigos = [...xml.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => new URL(m[1]).pathname);

const simples = (s) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Mesmas palavras por outra ordem ("madrid-sala-estar-nogueira" = "sala-de-estar-madrid-nogueira").
const VAZIAS = new Set(['de', 'da', 'do', 'e', 'casal']);
const palavras = (s) => [...new Set(s.split('-').filter((w) => !VAZIAS.has(w)))].sort().join(' ');
const porPalavras = new Map();
for (const p of produtos) {
  const k = palavras(p.slug);
  porPalavras.set(k, porPalavras.has(k) ? null : p); // null: ambíguo, não se usa
}

const porNome = new Map();
for (const p of produtos) {
  if (!porNome.has(p.slug)) porNome.set(p.slug, p);
  if (!porNome.has(simples(p.nome))) porNome.set(simples(p.nome), p);
}

// Por ordem: a primeira que acerta ganha.
const REGRAS = [
  [/cozinha/, '/cozinhas-por-medida'],
  [/colchao|sommier|almofada|topper|protetor|edredao|estrado|base-para-cama|articulad|viskoroller|molaflex/, '/colchoes'],
  [/roupeir|closet|armario|nicho|vao-de-porta|embutir|biblioteca|d[ei]spenseiro|bancada/, '/roupeiros-por-medida'],
  [/porta|(^|-)chao(-|$)|ripad|pavimento|escada/, '/portas-e-chao'], // "chao" inteiro: "colchao" também o contém
  [/cadeirao|poltrona|puf|pouf|relax/, '/sofas/cadeiroes-poltronas-e-pufes'],
  [/sofa/, '/sofas'],
  [/consol|sapateira|cabide|bengaleiro|hall|espelho|camiseiro|entrada|^movel|^moveis/, '/entrada-e-arrumacao'],
  [/cabeceira-estofada|cabeceira-e-estofa|^cama|-cama-|-cama$|beliche/, '/quartos/camas'],
  [/comoda/, '/quartos/comodas'],
  [/mesa-de-cabeceira|mesas-de-cabeceira/, '/quartos/mesas-de-cabeceira'],
  [/quarto|juvenil/, '/quartos'],
  [/cadeira/, '/salas-de-jantar/cadeiras'],
  [/vitrine/, '/salas-de-jantar/vitrines'],
  [/aparador/, '/salas-de-jantar/aparadores'],
  [/sala-de-jantar|sala-jantar|mesa-de-refeic|mesa-extensiv|mesa-de-jantar/, '/salas-de-jantar'],
  [/estante|base-(de-)?tv|movel-tv|mesa-de-centro|sala-de-estar|sala-estar|estudio/, '/salas-de-estar'],
  // Projetos numerados da loja ("90-galerias-impacto-porta-interior"): só no fim, depois das palavras do nome
  [/^\d+-galerias-impacto/, '/roupeiros-por-medida'],
];

// Casos lidos um a um no site antigo (título da página), onde o nome não chega.
const EXCECOES = {
  'chiado-mesa-aberta-branco': '/salas-de-jantar/mesas-de-refeicao/mesa-chiado-aberta-branco',
  'base-wood': '/colchoes/bases-e-estrados/base-wood-25', // "Base Wood 25"
  '0': '/roupeiros-por-medida', // "34 - Galerias Impacto - Roupeiro por medida"
  'candeeiros-39': '/entrada-e-arrumacao/bengaleiros-e-cabides', // "Cabides Vários"
  'viena-pessoa-faia': '/quartos', // "Quarto Individual Viena Faia"
  'viena-pessoa-cinza-branco': '/quartos',
};

const urlProduto = (p) => `/${p.categoria}/${p.subcategoria}/${p.slug}`;

function destino(caminho) {
  const s = simples(decodeURIComponent(caminho).replace('/product-page/', ''));
  if (EXCECOES[s]) return { url: EXCECOES[s], tipo: EXCECOES[s].split('/').length > 3 ? 'produto' : 'categoria' };
  const p =
    porNome.get(s) ??
    porNome.get(s.replace(/-\d+$/, '')) ??
    porPalavras.get(palavras(s)) ??
    // Referências de fornecedor: "r-580688r-e" → "aparador-ref-r-580688r-e"
    (/\d/.test(s) ? produtos.find((x) => x.slug.endsWith('-' + s)) : undefined);
  if (p) return { url: urlProduto(p), tipo: 'produto' };
  const r = REGRAS.find(([re]) => re.test(s));
  // Sem pista: a pesquisa do site com as palavras do nome (ex.: "Viena Faia", que existe em quarto, sala e entrada).
  return r ? { url: r[1], tipo: 'categoria' } : { url: `/pesquisa?q=${s.replace(/-/g, '+')}`, tipo: 'pesquisa' };
}

const novos = [];
const contagem = { produto: 0, categoria: 0, pesquisa: 0 };
const vistos = new Set();
for (const caminho of antigos) {
  const source = encodeURI(decodeURI(caminho)); // o browser pede com acentos codificados (%C3%A3)
  if (vistos.has(source)) continue;
  vistos.add(source);
  const d = destino(caminho);
  contagem[d.tipo]++;
  novos.push({ source, destination: d.url, statusCode: 301 });
}

const vercel = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
vercel.redirects = [...vercel.redirects.filter((r) => !r.source.startsWith('/product-page/')), ...novos];
fs.writeFileSync('vercel.json', JSON.stringify(vercel, null, 2) + '\n');

console.log(`${novos.length} produtos antigos: ${contagem.produto} para o produto, ${contagem.categoria} para a categoria, ${contagem.pesquisa} para a pesquisa.`);
