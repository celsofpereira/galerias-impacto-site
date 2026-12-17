/*
 * Catálogo. O conteúdo está em src/conteudo/produtos.json, editado no painel /admin (D-057).
 * Produtos e fotos da galeria do site atual (D-022). A subcategoria de cada produto foi
 * atribuída pelo nome e pela foto; o cliente confirma ao carregar o catálogo (P-04).
 */

import lista from '../conteudo/produtos.json';

export interface Produto {
  slug: string;
  nome: string;
  categoria: string;
  subcategoria: string;
  /** Nome do ficheiro em src/assets/produtos/<categoria>/ (sem extensão). */
  foto: string;
  etiqueta?: 'Novidade';
  /** Fotos extra para a galeria da página de produto (a `foto` é sempre a primeira). */
  galeria?: string[];
  /** Características da página do produto no site atual (AO90). */
  caracteristicas?: string[];
}

/** Fotos da página de categoria: herói e bloco "Precisa de ajuda a escolher?". */
export const fotosCategoria: Record<string, { heroi: string; ajuda: string }> = {
  sofas: { heroi: '_heroi', ajuda: '_ajuda' },
  quartos: { heroi: '_heroi', ajuda: '_ajuda' },
  'salas-de-jantar': { heroi: '_heroi', ajuda: '_ajuda' },
  'salas-de-estar': { heroi: '_heroi', ajuda: '_ajuda' },
  'entrada-e-arrumacao': { heroi: '_heroi', ajuda: '_ajuda' },
  colchoes: { heroi: '_heroi', ajuda: '_heroi' }, // a foto de ajuda era igual ao herói
};

/** Editado no painel /admin (D-057): o painel grava em src/conteudo/produtos.json. */
export const produtos: Produto[] = lista as Produto[];

export const produtosDaCategoria = (categoria: string) => produtos.filter((p) => p.categoria === categoria);

/** Até 4 produtos da mesma subcategoria; completa com a mesma categoria se faltarem. */
export const relacionados = (p: Produto, n = 4) => {
  const outros = produtosDaCategoria(p.categoria).filter((x) => x.slug !== p.slug);
  const mesmaSub = outros.filter((x) => x.subcategoria === p.subcategoria);
  return [...mesmaSub, ...outros.filter((x) => x.subcategoria !== p.subcategoria)].slice(0, n);
};

export const urlProduto = (p: Produto) => `/${p.categoria}/${p.subcategoria}/${p.slug}`;
