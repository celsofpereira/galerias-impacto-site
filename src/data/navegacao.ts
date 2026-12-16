/*
 * Navegação do site — fonte única para cabeçalho, mega-menu, menu mobile e rodapé.
 * Espelha navegacao.md (v1.0, D-011). Alterar os dois em conjunto.
 */

export interface Link {
  rotulo: string;
  href: string;
}

export interface Subcategoria {
  rotulo: string;
  slug: string;
  /** Liga para fora do catálogo (ex.: Roupeiros → landing por medida). */
  href?: string;
}

export interface Categoria {
  rotulo: string;
  slug: string;
  /** Título da página quando difere do rótulo do menu. */
  titulo?: string;
  subcategorias: Subcategoria[];
}

export const categorias: Categoria[] = [
  {
    rotulo: 'Quartos',
    slug: 'quartos',
    subcategorias: [
      { rotulo: 'Quartos completos', slug: 'quartos-completos' }, // D-030
      { rotulo: 'Camas', slug: 'camas' },
      { rotulo: 'Mesas de cabeceira', slug: 'mesas-de-cabeceira' },
      { rotulo: 'Cómodas', slug: 'comodas' },
      { rotulo: 'Roupeiros', slug: 'roupeiros', href: '/roupeiros-por-medida' },
    ],
  },
  {
    rotulo: 'Colchões',
    slug: 'colchoes',
    // "Universo do sono" é outra loja: retirado do site (D-026).
    subcategorias: [
      { rotulo: 'Colchões', slug: 'colchoes' },
      { rotulo: 'Bases e estrados', slug: 'bases-e-estrados' },
      { rotulo: 'Almofadas, protetores e toppers', slug: 'almofadas-protetores-e-toppers' }, // D-031
    ],
  },
  {
    rotulo: 'Salas de estar',
    slug: 'salas-de-estar',
    subcategorias: [
      { rotulo: 'Salas de estar completas', slug: 'salas-de-estar-completas' }, // D-031
      { rotulo: 'Bases de TV', slug: 'bases-de-tv' },
      { rotulo: 'Mesas de centro', slug: 'mesas-de-centro' },
      { rotulo: 'Estantes', slug: 'estantes' },
    ],
  },
  {
    rotulo: 'Salas de jantar',
    slug: 'salas-de-jantar',
    subcategorias: [
      { rotulo: 'Salas de jantar completas', slug: 'salas-de-jantar-completas' }, // D-030
      { rotulo: 'Aparadores', slug: 'aparadores' },
      { rotulo: 'Mesas de refeição', slug: 'mesas-de-refeicao' },
      { rotulo: 'Cadeiras', slug: 'cadeiras' },
      { rotulo: 'Vitrines', slug: 'vitrines' },
    ],
  },
  {
    rotulo: 'Sofás',
    slug: 'sofas',
    subcategorias: [
      { rotulo: 'Sofás de 3 e 2 lugares', slug: 'sofas-3-e-2-lugares' },
      { rotulo: 'Sofás-cama', slug: 'sofas-cama' },
      { rotulo: 'Chaiselongs e sofás de canto', slug: 'chaiselongs-e-sofas-de-canto' },
      { rotulo: 'Cadeirões, poltronas e pufes', slug: 'cadeiroes-poltronas-e-pufes' },
      { rotulo: 'Cadeirões relax e elevatórios', slug: 'cadeiroes-relax-e-elevatorios' }, // D-036
    ],
  },
  {
    rotulo: 'Entrada e arrumação',
    slug: 'entrada-e-arrumacao',
    subcategorias: [
      { rotulo: 'Consolas', slug: 'consolas' },
      { rotulo: 'Sapateiras', slug: 'sapateiras' },
      { rotulo: 'Móveis de entrada', slug: 'moveis-de-entrada' }, // D-031
      { rotulo: 'Bengaleiros e cabides', slug: 'bengaleiros-e-cabides' },
      // Camiseiros e Espelhos: voltam quando houver produtos (no site atual estão vazias, D-031).
    ],
  },
];

export const porMedida: Link[] = [
  { rotulo: 'Roupeiros por medida', href: '/roupeiros-por-medida' },
  { rotulo: 'Cozinhas por medida', href: '/cozinhas-por-medida' },
  { rotulo: 'Portas e chão', href: '/portas-e-chao' },
];

export const aLoja: Link[] = [
  { rotulo: 'Sobre nós', href: '/sobre' },
  { rotulo: 'Serviços', href: '/servicos' },
  { rotulo: 'Perguntas frequentes', href: '/perguntas-frequentes' },
  { rotulo: 'Contactos e horário', href: '/contactos' },
];

/** Itens de topo do cabeçalho, pela ordem em que aparecem. */
export const menuPrincipal = [
  { rotulo: 'Produtos', tipo: 'mega' },
  { rotulo: 'Por medida', tipo: 'mega-medida' },
  { rotulo: 'Inspiração', tipo: 'link', href: '/inspiracao' },
  { rotulo: 'Projetos', tipo: 'link', href: '/projetos' },
  { rotulo: 'Blog', tipo: 'link', href: '/blog' }, // D-061: só aparece com artigos publicados
  { rotulo: 'A loja', tipo: 'dropdown' },
] as const;

/** Só aparece no menu quando há campanha ativa (ligado no CMS). */
export const promocoes: Link = { rotulo: 'Promoções', href: '/promocoes' };

/** Blog (D-060, D-061): no menu entre Projetos e A loja e no rodapé a seguir a Inspiração, só com artigos publicados. */
export const blog: Link = { rotulo: 'Blog', href: '/blog' };

export const comoFunciona: Link = { rotulo: 'Como funciona', href: '/roupeiros-por-medida#como-funciona' };

export const orcamento: Link = { rotulo: 'Orçamento', href: '/orcamento' };
export const marcarVisita: Link = { rotulo: 'Marcar visita', href: '/contactos#visita' };

export const rodape = {
  ajuda: [
    { rotulo: 'Pedir orçamento', href: '/orcamento' },
    { rotulo: 'Entrega e montagem', href: '/servicos#entrega-e-montagem' },
    { rotulo: 'Assistência técnica', href: '/servicos#assistencia-tecnica' },
    { rotulo: 'Perguntas frequentes', href: '/perguntas-frequentes' },
  ],
  aLoja: [
    { rotulo: 'Sobre nós', href: '/sobre' },
    { rotulo: 'Projetos', href: '/projetos' },
    { rotulo: 'Inspiração', href: '/inspiracao' },
    { rotulo: 'Contactos', href: '/contactos' },
  ],
  legal: [
    { rotulo: 'Termos e Condições', href: '/termos' },
    { rotulo: 'Política de Privacidade', href: '/privacidade' },
    { rotulo: 'Política de Cookies', href: '/cookies' },
  ],
  livroReclamacoes: { rotulo: 'Livro de Reclamações', href: 'https://www.livroreclamacoes.pt/' },
} satisfies Record<string, Link[] | Link>;

export const urlCategoria = (c: Categoria) => `/${c.slug}`;

export const urlSubcategoria = (c: Categoria, s: Subcategoria) => s.href ?? `/${c.slug}/${s.slug}`;
