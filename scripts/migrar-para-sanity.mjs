/*
 * Copia o conteúdo atual para o Sanity (D-045): produtos, projetos e testemunhos, com as fotos.
 * Uso: npm run migrar-sanity -- --simular   (só verifica, sem rede)
 *      npm run migrar-sanity                (envia; precisa de PUBLIC_SANITY_PROJECT_ID e SANITY_TOKEN_ESCRITA no .env)
 * Pode correr-se mais de uma vez: os documentos têm ids fixos (produto-<slug>, projeto-<foto>, testemunho-N)
 * e são substituídos; o Sanity não duplica fotos iguais. Atenção: substitui o que o cliente tiver mudado
 * nesses documentos, por isso só se corre antes de o cliente começar a usar o painel.
 */
import { createClient } from '@sanity/client';
import { createServer, loadEnv } from 'vite';
import { LexoRank } from 'lexorank';
import { createReadStream, existsSync } from 'node:fs';

const simular = process.argv.includes('--simular');
const env = loadEnv('production', process.cwd(), '');

// As listas locais carregam-se pelo Vite (usam import.meta.glob), forçando a versão local.
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { produtosLocais } = await vite.ssrLoadModule('/src/data/produtos.ts');
const { projetosLocais } = await vite.ssrLoadModule('/src/data/projetos.ts');
const { testemunhosLocais } = await vite.ssrLoadModule('/src/data/testemunhos.ts');
const { categorias } = await vite.ssrLoadModule('/src/data/navegacao.ts');
await vite.close();

const secoes = new Set(categorias.flatMap((c) => c.subcategorias.filter((s) => !s.href).map((s) => `${c.slug}/${s.slug}`)));
const caminhoProduto = (p, nome) => `src/assets/produtos/${p.categoria}/${nome}.jpg`;
const caminhoProjeto = (nome) => `src/assets/projetos/${nome}.jpg`;

// ---- Verificação (também no modo --simular)
const erros = [];
const ficheiros = new Set();
for (const p of produtosLocais) {
  if (!secoes.has(`${p.categoria}/${p.subcategoria}`)) erros.push(`${p.slug}: secção ${p.categoria}/${p.subcategoria} não existe no menu`);
  for (const nome of [p.foto, ...(p.galeria ?? [])]) {
    const c = caminhoProduto(p, nome);
    if (!existsSync(c)) erros.push(`${p.slug}: falta ${c}`);
    ficheiros.add(c);
  }
}
for (const p of projetosLocais) {
  const c = caminhoProjeto(p.foto);
  if (!existsSync(c)) erros.push(`projeto ${p.foto}: falta ${c}`);
  ficheiros.add(c);
}
if (erros.length) {
  console.error('Erros:\n- ' + erros.join('\n- '));
  process.exit(1);
}
console.log(`${produtosLocais.length} produtos, ${projetosLocais.length} projetos, ${testemunhosLocais.length} testemunhos, ${ficheiros.size} fotos.`);
if (simular) {
  console.log('Simulação: tudo pronto para migrar.');
  process.exit(0);
}

if (!env.PUBLIC_SANITY_PROJECT_ID || !env.SANITY_TOKEN_ESCRITA) {
  console.error('Falta PUBLIC_SANITY_PROJECT_ID ou SANITY_TOKEN_ESCRITA no .env');
  process.exit(1);
}
const cliente = createClient({
  projectId: env.PUBLIC_SANITY_PROJECT_ID,
  dataset: env.PUBLIC_SANITY_DATASET || 'production',
  apiVersion: '2025-02-19',
  token: env.SANITY_TOKEN_ESCRITA,
  useCdn: false,
});

// ---- Fotos: envia cada ficheiro uma vez (4 de cada vez)
const assets = new Map();
const fila = [...ficheiros];
let feitas = 0;
const trabalhador = async () => {
  while (fila.length) {
    const c = fila.shift();
    const asset = await cliente.assets.upload('image', createReadStream(c), { filename: c.split('/').pop() });
    assets.set(c, asset._id);
    if (++feitas % 25 === 0) console.log(`  fotos: ${feitas}/${ficheiros.size}`);
  }
};
await Promise.all(Array.from({ length: 4 }, trabalhador));

const imagem = (c) => ({ _type: 'image', asset: { _type: 'reference', _ref: assets.get(c) } });
const comChave = (lista) => lista.map((item, i) => ({ _key: `k${i}`, ...item }));
let rank = LexoRank.min();
const proximo = () => (rank = rank.genNext().genNext()).toString();

const documentos = [
  ...produtosLocais.map((p) => ({
    _id: `produto-${p.slug}`,
    _type: 'produto',
    orderRank: proximo(),
    nome: p.nome,
    slug: { _type: 'slug', current: p.slug },
    secao: `${p.categoria}/${p.subcategoria}`,
    foto: imagem(caminhoProduto(p, p.foto)),
    ...(p.galeria?.length ? { galeria: comChave(p.galeria.map((g) => imagem(caminhoProduto(p, g)))) } : {}),
    ...(p.caracteristicas?.length ? { caracteristicas: p.caracteristicas } : {}),
    novidade: p.etiqueta === 'Novidade',
  })),
  ...projetosLocais.map((p) => ({
    _id: `projeto-${p.foto}`,
    _type: 'projeto',
    orderRank: proximo(),
    foto: imagem(caminhoProjeto(p.foto)),
    categoria: p.categoria,
  })),
  ...testemunhosLocais.map((t, i) => ({
    _id: `testemunho-${i + 1}`,
    _type: 'testemunho',
    orderRank: proximo(),
    texto: t.texto,
    autor: t.autor,
    ...(t.contexto ? { contexto: t.contexto } : {}),
  })),
];

for (let i = 0; i < documentos.length; i += 50) {
  const tx = cliente.transaction();
  for (const d of documentos.slice(i, i + 50)) tx.createOrReplace(d);
  await tx.commit();
  console.log(`  documentos: ${Math.min(i + 50, documentos.length)}/${documentos.length}`);
}
console.log('Migração feita.');
