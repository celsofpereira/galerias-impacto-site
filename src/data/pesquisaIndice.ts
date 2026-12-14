/*
 * O que a pesquisa encontra (D-037): categorias e subcategorias do catálogo, páginas por medida e produtos.
 * Só no servidor; as funções de comparação estão em pesquisa.ts (também usadas no browser).
 */
import { categorias, porMedida, urlCategoria, urlSubcategoria } from './navegacao';
import { produtos, urlProduto } from './produtos';
import { chave, sinonimosMedida } from './pesquisa';

export interface ResultadoCategoria {
  rotulo: string;
  href: string;
  total: number;
  chave: string;
}

/** Categorias e subcategorias do catálogo (as que ligam para fora ficam para as páginas por medida). */
export const resultadosCategorias: ResultadoCategoria[] = categorias.flatMap((c) => {
  const daCategoria = produtos.filter((p) => p.categoria === c.slug);
  return [
    { rotulo: c.rotulo, href: urlCategoria(c), total: daCategoria.length, chave: chave(c.rotulo, c.titulo ?? '') },
    ...c.subcategorias
      .filter((s) => !s.href)
      .map((s) => ({
        rotulo: `${c.rotulo} › ${s.rotulo}`,
        href: urlSubcategoria(c, s),
        total: daCategoria.filter((p) => p.subcategoria === s.slug).length,
        chave: chave(s.rotulo),
      })),
  ];
}).filter((r) => r.total > 0);

export const resultadosMedida = porMedida.map((l) => ({ ...l, chave: chave(l.rotulo, sinonimosMedida[l.href] ?? '') }));

const rotulos = Object.fromEntries(
  categorias.flatMap((c) => c.subcategorias.map((s) => [`${c.slug}/${s.slug}`, { cat: c.rotulo, sub: s.rotulo }])),
);

/** Produtos com o rótulo da subcategoria e a chave (nome + subcategoria + categoria). */
export const resultadosProdutos = produtos.map((p) => {
  const r = rotulos[`${p.categoria}/${p.subcategoria}`] ?? { cat: '', sub: '' };
  return { produto: p, href: urlProduto(p), sub: r.sub, chave: chave(p.nome, r.sub, r.cat) };
});
