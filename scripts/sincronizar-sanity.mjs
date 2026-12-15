/*
 * Corre antes do build (D-045). Com PUBLIC_SANITY_PROJECT_ID definido, descarrega do Sanity os produtos,
 * projetos e testemunhos publicados para src/data/sanity/*.json e as fotos para src/assets/sanity/
 * (as duas pastas estão fora do git). O site usa-os em vez das listas locais.
 * Sem o Project ID não faz nada e o site usa as listas locais.
 * Qualquer erro para o build: assim o site publicado nunca fica com conteúdo a meio.
 */
import { createClient } from '@sanity/client';
import { loadEnv } from 'vite';
import { existsSync } from 'node:fs';
import { copyFile, mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');
const projectId = env.PUBLIC_SANITY_PROJECT_ID;
const DADOS = 'src/data/sanity';
const FOTOS = 'src/assets/sanity';
// Cache das fotos entre builds (a Vercel guarda node_modules entre builds)
const CACHE = 'node_modules/.cache/sanity-fotos';

await rm(DADOS, { recursive: true, force: true });
await rm(FOTOS, { recursive: true, force: true });

if (!projectId) {
  console.log('[sanity] Sem PUBLIC_SANITY_PROJECT_ID: o site usa as listas locais.');
  process.exit(0);
}

// Importado só aqui: o Node lê o .ts diretamente (Node 24, "engines" no package.json).
const { categorias } = await import('../src/data/navegacao.ts');

const cliente = createClient({
  projectId,
  dataset: env.PUBLIC_SANITY_DATASET || 'production',
  apiVersion: '2025-02-19',
  useCdn: false,
  perspective: 'published',
});

const foto = `{ "id": asset->_id, "url": asset->url }`;
const [produtosS, projetosS, testemunhosS] = await Promise.all([
  cliente.fetch(`*[_type == "produto"] | order(orderRank) {
    _id, nome, "slug": slug.current, secao, novidade, caracteristicas,
    "foto": foto ${foto}, "galeria": galeria[] ${foto}
  }`),
  cliente.fetch(`*[_type == "projeto"] | order(orderRank) { _id, categoria, "foto": foto ${foto} }`),
  cliente.fetch(`*[_type == "testemunho"] | order(orderRank) { _id, texto, autor, contexto }`),
]);

// ---- Validação: um documento incompleto para o build, com o nome dele na mensagem.
const erros = [];
if (!produtosS.length) erros.push('Não há produtos publicados (a migração já foi feita? scripts/migrar-para-sanity.mjs)');
const secoes = new Set(categorias.flatMap((c) => c.subcategorias.filter((s) => !s.href).map((s) => `${c.slug}/${s.slug}`)));
const slugs = new Set();
for (const p of produtosS) {
  const quem = `Produto "${p.nome ?? p._id}"`;
  if (!p.nome) erros.push(`${quem}: falta o nome`);
  if (!p.slug) erros.push(`${quem}: falta o endereço da página`);
  else if (slugs.has(p.slug)) erros.push(`${quem}: o endereço "${p.slug}" repete-se`);
  slugs.add(p.slug);
  if (!secoes.has(p.secao)) erros.push(`${quem}: categoria e subcategoria em falta ou inválida (${p.secao})`);
  if (!p.foto?.url) erros.push(`${quem}: falta a foto principal`);
}
for (const p of projetosS) if (!p.foto?.url || !p.categoria) erros.push(`Projeto ${p._id}: falta a foto ou o tipo`);
for (const t of testemunhosS) if (!t.texto || !t.autor) erros.push(`Testemunho ${t._id}: falta o texto ou o nome`);
if (erros.length) {
  console.error('[sanity] Conteúdo incompleto no Sanity:\n- ' + erros.join('\n- '));
  process.exit(1);
}

// ---- Fotos: cada asset fica com o nome do seu id (muda se a foto mudar), em JPG, até 2400 px, sem ampliar.
const nomeFoto = (f) => f.id.replace(/^image-/, '');
const todas = new Map();
for (const p of produtosS) for (const f of [p.foto, ...(p.galeria ?? [])]) if (f?.url) todas.set(nomeFoto(f), f.url);
for (const p of projetosS) todas.set(nomeFoto(p.foto), p.foto.url);

await mkdir(CACHE, { recursive: true });
await mkdir(FOTOS, { recursive: true });
const fila = [...todas];
let descarregadas = 0;
const trabalhador = async () => {
  while (fila.length) {
    const [nome, url] = fila.shift();
    const emCache = join(CACHE, `${nome}.jpg`);
    if (!existsSync(emCache)) {
      const r = await fetch(`${url}?fm=jpg&q=90&w=2400&fit=max`);
      if (!r.ok) throw new Error(`[sanity] Falhou a foto ${nome}: ${r.status}`);
      await writeFile(emCache, Buffer.from(await r.arrayBuffer()));
      descarregadas++;
    }
    await copyFile(emCache, join(FOTOS, `${nome}.jpg`));
  }
};
await Promise.all(Array.from({ length: 8 }, trabalhador));

// ---- Dados na mesma forma das listas locais (src/data/produtos.ts, projetos.ts, testemunhos.ts).
const produtos = produtosS.map((p) => {
  const [categoria, subcategoria] = p.secao.split('/');
  const galeria = (p.galeria ?? []).filter((f) => f?.url).map(nomeFoto);
  const caracteristicas = (p.caracteristicas ?? []).filter(Boolean);
  return {
    slug: p.slug,
    nome: p.nome.trim(),
    categoria,
    subcategoria,
    foto: nomeFoto(p.foto),
    ...(p.novidade ? { etiqueta: 'Novidade' } : {}),
    ...(galeria.length ? { galeria } : {}),
    ...(caracteristicas.length ? { caracteristicas } : {}),
  };
});
const projetos = projetosS.map((p) => ({ foto: nomeFoto(p.foto), categoria: p.categoria }));
const testemunhos = testemunhosS.map((t) => ({ texto: t.texto.trim(), autor: t.autor.trim(), ...(t.contexto ? { contexto: t.contexto.trim() } : {}) }));

await mkdir(DADOS, { recursive: true });
await writeFile(join(DADOS, 'produtos.json'), JSON.stringify(produtos));
await writeFile(join(DADOS, 'projetos.json'), JSON.stringify(projetos));
await writeFile(join(DADOS, 'testemunhos.json'), JSON.stringify(testemunhos));
console.log(
  `[sanity] ${produtos.length} produtos, ${projetos.length} projetos, ${testemunhos.length} testemunhos; ` +
    `${todas.size} fotos (${descarregadas} descarregadas, as outras da cache).`,
);
