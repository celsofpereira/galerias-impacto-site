/*
 * Catálogo — provisório até o CMS (Sanity) estar ligado (P-24). Mesma forma que o CMS terá.
 * Produtos e fotos da galeria do site atual (D-022). A subcategoria de cada produto foi
 * atribuída pelo nome e pela foto; o cliente confirma ao carregar o catálogo (P-04).
 */

export interface Produto {
  slug: string;
  nome: string;
  categoria: string;
  subcategoria: string;
  /** Nome do ficheiro em src/assets/produtos/<categoria>/ (sem extensão). */
  foto: string;
  etiqueta?: 'Novidade';
}

/** Fotos da página de categoria: herói e bloco "Precisa de ajuda a escolher?". */
export const fotosCategoria: Record<string, { heroi: string; ajuda: string }> = {
  sofas: { heroi: '_heroi', ajuda: '_ajuda' },
};

const sofa = (slug: string, nome: string, subcategoria: string, etiqueta?: 'Novidade'): Produto => ({
  slug,
  nome,
  categoria: 'sofas',
  subcategoria,
  foto: slug,
  ...(etiqueta && { etiqueta }),
});

const CADEIROES = 'cadeiroes-poltronas-e-pufes';
const CANTO = 'chaiselongs-e-sofas-de-canto';

export const produtos: Produto[] = [
  sofa('cadeirao-trade', 'Cadeirão Trade', CADEIROES),
  sofa('cadeirao-times', 'Cadeirão Times', CADEIROES),
  sofa('cadeirao-neptuno', 'Cadeirão Neptuno', CADEIROES),
  sofa('cadeirao-home', 'Cadeirão Home', CADEIROES),
  sofa('cadeirao-vienna', 'Cadeirão Vienna', CADEIROES),
  sofa('sofa-zeller', 'Sofá Zeller', CANTO),
  sofa('sofa-trevor', 'Sofá Trevor', 'sofas-cama'),
  sofa('sofa-stuart', 'Sofá Stuart', CANTO),
  sofa('sofa-argo', 'Sofá Argo 3 lugares com 2 pufes', 'sofas-3-e-2-lugares'),
  sofa('sofa-robson', 'Sofá Robson', CANTO),
  sofa('sofa-canto-marli', 'Sofá de canto Marli com terminal', CANTO),
  sofa('cadeirao-lion', 'Cadeirão Lion', CADEIROES),
  sofa('sofa-luna', 'Sofá Luna 3+2 lugares + chaise com 2 pufes', CANTO),
  sofa('sofa-dennis', 'Sofá Dennis 3+2 + canto', CANTO),
  sofa('sofa-sirio', 'Sofá Sírio 3+2+1 lugares + canto', CANTO),
  sofa('sofa-karol', 'Sofá Karol – canto modular XXL + chaise + 3+2 lugares + terminal', CANTO, 'Novidade'),
  sofa('cadeirao-cupido', 'Cadeirão Cupido', CADEIROES),
  sofa('cadeirao-connor', 'Cadeirão Connor', CADEIROES),
];

export const produtosDaCategoria = (categoria: string) => produtos.filter((p) => p.categoria === categoria);

export const urlProduto = (p: Produto) => `/${p.categoria}/${p.subcategoria}/${p.slug}`;
