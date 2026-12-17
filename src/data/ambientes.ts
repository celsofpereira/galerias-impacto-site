/*
 * Ambientes da Inspiração — esboço 06 (D-019), esboço 12 (D-028) e esboço 23 (D-039).
 * Usados no bloco da página inicial (os 3 primeiros, em separadores) e em /inspiracao (todos).
 * Fotos em src/assets/inspiracao/. x/y = posição do ponto na foto (%).
 */
import { categorias, urlCategoria, urlSubcategoria } from './navegacao';
import { produtos, urlProduto } from './produtos';

export interface Peca {
  nome: string;
  /** Linha por cima do nome: categoria (peça com página) ou ambiente (peça sem página própria). */
  rotulo: string;
  /** Foto em src/assets/inspiracao/, ou "produtos/<categoria>/<nome>" / "projetos/<nome>" quando é a mesma foto. */
  img: string;
  href: string;
  x: number;
  y: number;
  /** Slug do produto quando a peça tem página própria: pode ir para o orçamento. */
  produto?: string;
  /** Texto da ligação quando não é produto (por omissão "Ver peças"). */
  acao?: string;
}

export interface Ambiente {
  id: string;
  nome: string;
  foto: string;
  pecas: Peca[];
  /** Conjunto completo à venda como produto (D-039). */
  conjunto?: { rotulo: string; href: string };
}

const url = (cat: string, sub?: string) => {
  const c = categorias.find((x) => x.slug === cat)!;
  if (!sub) return urlCategoria(c);
  return urlSubcategoria(c, c.subcategorias.find((s) => s.slug === sub)!);
};

const produto = (slug: string) => {
  const p = produtos.find((x) => x.slug === slug);
  if (!p) throw new Error(`Inspiração: produto "${slug}" não existe`);
  const c = categorias.find((x) => x.slug === p.categoria)!;
  const s = c.subcategorias.find((x) => x.slug === p.subcategoria)!;
  return { href: urlProduto(p), rotulo: `${c.rotulo} · ${s.rotulo}` };
};

/** Peça com página de produto: liga à página e pode ir para o orçamento. */
const peca = (nome: string, img: string, slug: string, x: number, y: number): Peca => ({
  nome,
  img,
  produto: slug,
  x,
  y,
  ...produto(slug),
});

const conjunto = (rotulo: string, slug: string) => ({ rotulo, href: produto(slug).href });

export const ambientes: Ambiente[] = [
  {
    id: 'roupeiros',
    nome: 'Roupeiros por medida',
    foto: 'roupeiros',
    pecas: [
      { nome: 'Roupeiros por medida', rotulo: 'Por medida', img: 'projetos/projeto-86', href: '/roupeiros-por-medida#projetos', x: 70, y: 45, acao: 'Ver projetos' },
      { nome: 'Closet à Medida', rotulo: 'Por medida', img: 'closet', href: '/roupeiros-por-medida', x: 32, y: 42, acao: 'Ver projetos' },
    ],
  },
  {
    id: 'sala-jantar-toronto',
    nome: 'Sala de jantar Toronto',
    foto: 'produtos/salas-de-jantar/_heroi',
    conjunto: conjunto('Ver a Sala de Jantar Toronto completa', 'sala-de-jantar-toronto'),
    pecas: [
      peca('Mesa extensível Toronto', 'mesa-extensivel-toronto', 'mesa-extensivel-toronto', 40, 64),
      peca('Aparador Toronto', 'produtos/salas-de-jantar/_ajuda', 'aparador-toronto', 64, 62),
    ],
  },
  {
    id: 'quarto-toronto',
    nome: 'Quarto Toronto',
    foto: 'produtos/quartos/_heroi',
    conjunto: conjunto('Ver o Quarto Toronto completo', 'quarto-toronto'),
    pecas: [
      peca('Cama Toronto', 'produtos/quartos/_ajuda', 'cama-toronto', 44, 73),
      peca('Mesa de cabeceira Toronto', 'mesa-cabeceira-toronto', 'mesa-de-cabeceira-toronto', 26, 71),
      peca('Cómoda Toronto', 'comoda-toronto', 'comoda-toronto', 13, 76),
      { nome: 'Camiseiros', rotulo: 'Quarto Toronto', img: 'camiseiro-toronto', href: url('entrada-e-arrumacao'), x: 89, y: 69 },
      { nome: 'Cadeirões, poltronas e pufes', rotulo: 'Quarto Toronto', img: 'cadeirao-toronto', href: url('sofas', 'cadeiroes-poltronas-e-pufes'), x: 70, y: 70 },
    ],
  },
  {
    id: 'sala-estar-toronto',
    nome: 'Sala de estar Toronto',
    foto: 'sala-estar-toronto',
    conjunto: conjunto('Ver a Sala de Estar Toronto completa', 'sala-de-estar-toronto'),
    pecas: [
      peca('Base TV Toronto', 'base-tv-toronto', 'base-tv-toronto', 44, 60),
      peca('Estante Toronto', 'produtos/salas-de-estar/_ajuda', 'estante-toronto', 59, 39),
      peca('Mesa de centro Toronto', 'mesa-centro-toronto', 'mesa-de-centro-toronto', 57, 69),
      peca('Móvel bar Toronto', 'movel-bar-toronto', 'movel-bar-toronto', 82, 44),
    ],
  },
  {
    id: 'sala-estar-milao',
    nome: 'Sala de estar Milão',
    foto: 'sala-estar-milao',
    conjunto: conjunto('Ver a Sala de Estar Milão completa', 'sala-de-estar-milao'),
    pecas: [
      { nome: 'Bases de TV', rotulo: 'Sala de estar Milão', img: 'base-tv-milao', href: url('salas-de-estar', 'bases-de-tv'), x: 57, y: 62 },
      { nome: 'Mesas de centro', rotulo: 'Sala de estar Milão', img: 'mesa-centro-milao', href: url('salas-de-estar', 'mesas-de-centro'), x: 31, y: 75 },
      { nome: 'Consolas', rotulo: 'Sala de estar Milão', img: 'produtos/entrada-e-arrumacao/_ajuda', href: url('entrada-e-arrumacao', 'consolas'), x: 93, y: 52 },
      { nome: 'Cadeirões, poltronas e pufes', rotulo: 'Sala de estar Milão', img: 'cadeirao-milao', href: url('sofas', 'cadeiroes-poltronas-e-pufes'), x: 14, y: 56 },
    ],
  },
];

/** Os 3 da página inicial (foco da cliente, D-028). */
export const ambientesInicio = ambientes.slice(0, 3);
