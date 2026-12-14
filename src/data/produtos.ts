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
};

const sofa = (slug: string, nome: string, subcategoria: string, extra: Partial<Produto> = {}): Produto => ({
  slug,
  nome,
  categoria: 'sofas',
  subcategoria,
  foto: slug,
  ...extra,
});

const daCategoria =
  (categoria: string) =>
  (slug: string, nome: string, subcategoria: string, extra: Partial<Produto> = {}): Produto => ({
    slug,
    nome,
    categoria,
    subcategoria,
    foto: slug,
    ...extra,
  });
const quarto = daCategoria('quartos');
const jantar = daCategoria('salas-de-jantar');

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
  sofa('sofa-luna', 'Sofá Luna 3+2 lugares + chaise com 2 pufes', CANTO, {
    galeria: ['luna-2', 'luna-3'],
    caracteristicas: [
      'Costas reclináveis',
      'Assento deslizante',
      'Baú integrado no modelo chaise',
      '2 almofadas decorativas incluídas no mod. chaise',
      'Várias cores, tecidos e sintéticos',
    ],
  }),
  sofa('sofa-dennis', 'Sofá Dennis 3+2 + canto', CANTO),
  sofa('sofa-sirio', 'Sofá Sírio 3+2+1 lugares + canto', CANTO),
  sofa('sofa-karol', 'Sofá Karol – canto modular XXL + chaise + 3+2 lugares + terminal', CANTO, {
    etiqueta: 'Novidade',
    caracteristicas: ['Almofadas decorativas incluídas', 'Várias cores, tecidos e sintéticos'],
  }),
  sofa('cadeirao-cupido', 'Cadeirão Cupido', CADEIROES),
  sofa('cadeirao-connor', 'Cadeirão Connor', CADEIROES),

  // Quartos e Salas de jantar (esboço 14, D-030): conjuntos primeiro, depois as peças pela ordem do site,
  // sem repetidos; os que só têm referência do fornecedor ficam no fim.
  // Os conjuntos ficam em "Quartos completos" / "Salas de jantar completas".
  quarto('quarto-venus', 'Quarto Venus', 'quartos-completos'),
  quarto('quarto-de-casal-viena-faia', 'Quarto de Casal Viena Faia', 'quartos-completos'),
  quarto('quarto-de-casal-viena-cinza-branco', 'Quarto de Casal Viena Cinza Branco', 'quartos-completos'),
  quarto('quarto-de-casal-madrid-nogal-branco', 'Quarto de Casal Madrid - Nogal/Branco', 'quartos-completos'),
  quarto('quarto-casal-florenca-branco', 'Quarto Casal Florença Branco', 'quartos-completos'),
  quarto('quarto-de-casal-premium-02-cama-02', 'Quarto de Casal Premium 02 - Cama 02', 'quartos-completos'),
  quarto('quarto-de-casal-premium-01-cama-01', 'Quarto de Casal Premium 01 - Cama 01', 'quartos-completos'),
  quarto('quarto-de-casal-osiris-1-cama-2', 'Quarto de Casal Osiris 1 Cama 2', 'quartos-completos'),
  quarto('quarto-de-casal-osiris-1-cama-3', 'Quarto de casal Osiris 1 - Cama 3', 'quartos-completos'),
  quarto('quarto-de-casal-faro-2', 'Quarto de Casal Faro 2', 'quartos-completos'),
  quarto('quarto-de-casal-avantgard-av01lm', 'Quarto de Casal Avantgard AV01LM', 'quartos-completos'),
  quarto('quarto-casal-skyline-3', 'Quarto Casal Skyline 3', 'quartos-completos'),
  quarto('quarto-casal-paris', 'Quarto Casal Paris', 'quartos-completos', { galeria: ['quarto-casal-paris-2'] }),
  quarto('quarto-casal-kiko-01-c-gavetoes', 'Quarto casal KIKO 01 c/ gavetões', 'quartos-completos'),
  quarto('quarto-casal-kelly-cama-01-com-camiseiros', 'Quarto casal Kelly Cama 01 com Camiseiros', 'quartos-completos'),
  quarto('quarto-casal-dubai', 'Quarto Casal Dubai', 'quartos-completos', { galeria: ['quarto-casal-dubai-2'] }),
  quarto('casal-fly-01-cama-estofada', 'Casal Fly 01 Cama Estofada', 'quartos-completos'),
  quarto('quarto-casal-chiado', 'Quarto Casal Chiado', 'quartos-completos'),
  quarto('quarto-casal-genova-ii', 'Quarto casal Genova II', 'quartos-completos', { galeria: ['quarto-casal-genova-ii-2'] }),
  quarto('quarto-de-casal-duarte', 'Quarto de Casal Duarte', 'quartos-completos'),
  quarto('quarto-de-casal-toronto', 'Quarto de Casal Toronto', 'quartos-completos'),
  quarto('quarto-casal-milao', 'Quarto Casal Milão', 'quartos-completos'),
  quarto('quarto-casal-boston', 'Quarto Casal Boston', 'quartos-completos'),
  quarto('quarto-casal-noruega', 'Quarto Casal Noruega', 'quartos-completos'),
  quarto('quarto-casal-kiko-01-s-gv', 'Quarto Casal Kiko 01 S GV', 'quartos-completos'),
  quarto('quarto-de-casal-veneza', 'Quarto de Casal Veneza', 'quartos-completos', { galeria: ['quarto-de-casal-veneza-2'] }),
  quarto('quarto-de-casal-rubi', 'Quarto de Casal Rubi', 'quartos-completos'),
  quarto('quarto-de-casal-premium-02-1-cama-03', 'Quarto de Casal Premium 02.1 - Cama 03', 'quartos-completos'),
  quarto('quarto-de-casal-osiris-5', 'Quarto de casal Osiris 5', 'quartos-completos'),
  quarto('quarto-de-casal-omera', 'Quarto de Casal Omera', 'quartos-completos'),
  quarto('quarto-de-casal-martina-02', 'Quarto de Casal Martina 02', 'quartos-completos'),
  quarto('quarto-de-casal-monaco', 'Quarto de Casal Monaco', 'quartos-completos'),
  quarto('quarto-de-casal-life-02', 'Quarto de Casal Life 02', 'quartos-completos'),
  quarto('quarto-casal-viana', 'Quarto casal Viana', 'quartos-completos'),
  quarto('quarto-casal-viena', 'Quarto Casal Viena', 'quartos-completos'),
  quarto('quarto-casal-abu-dhabi', 'Quarto Casal Abu Dhabi', 'quartos-completos'),
  quarto('quarto-nobre', 'Quarto Nobre', 'quartos-completos'),
  quarto('quarto-r-n-faixa-vertical', 'Quarto R. N. Faixa Vertical', 'quartos-completos'),
  quarto('quarto-casal-verona', 'Quarto Casal Verona', 'quartos-completos'),
  quarto('quarto-casal-2031-r-3717', 'Quarto Casal 2031 -R.3717', 'quartos-completos'),
  quarto('quarto-swatch', 'Quarto Swatch', 'quartos-completos'),
  quarto('quarto-guess-com-estofo', 'Quarto Guess com Estofo', 'quartos-completos'),
  quarto('quarto-invicto', 'Quarto Invicto', 'quartos-completos'),
  quarto('quarto-invicto-ii', 'Quarto Invicto II', 'quartos-completos'),
  quarto('quarto-saturno', 'Quarto Saturno', 'quartos-completos'),
  quarto('quarto-toronto', 'Quarto Toronto', 'quartos-completos'),
  quarto('quarto-de-casal-premium-01-cama-02-c-leds', 'Quarto de Casal Premium 01 - Cama 02 c Leds', 'quartos-completos'),
  quarto('quarto-de-casal-kiko-02-s-gv', 'Quarto de Casal KIKO 02 S GV', 'quartos-completos'),
  quarto('quarto-de-casal-madrid-branco-stone', 'Quarto de Casal Madrid Branco Stone', 'quartos-completos'),
  quarto('quarto-de-casal-fly-cama-02-branco', 'Quarto de Casal Fly Cama 02 Branco', 'quartos-completos'),
  quarto('quarto-de-casal-faro-1', 'Quarto de Casal Faro 1', 'quartos-completos'),
  quarto('quarto-casal-lure-02-pe-em-x', 'Quarto Casal Lure 02 pé em X', 'quartos-completos'),
  quarto('quarto-de-casal-boleado', 'Quarto de Casal Boleado', 'quartos-completos'),
  quarto('quarto-de-casal-avantgarde-av01st', 'Quarto de Casal Avantgarde AV01ST', 'quartos-completos'),
  quarto('quarto-de-casal-avantgard-av01sm', 'Quarto de Casal Avantgard AV01SM', 'quartos-completos'),
  quarto('quarto-casal-stratum-2-decape', 'Quarto Casal Stratum 2 decapé', 'quartos-completos'),
  quarto('quarto-de-casal-avantgarde-av01lt', 'Quarto de Casal Avantgarde AV01LT', 'quartos-completos'),
  quarto('quarto-casal-prisma', 'Quarto Casal Prisma', 'quartos-completos'),
  quarto('quarto-casal-safira-pe-x-cama-fly-01', 'Quarto casal Safira pé x cama Fly 01', 'quartos-completos'),
  quarto('quarto-casal-safira-pe-x-cama-4', 'Quarto Casal Safira pé X cama 4', 'quartos-completos'),
  quarto('quarto-casal-onda', 'Quarto Casal Onda', 'quartos-completos'),
  quarto('quarto-casal-kiko-02-c-gavetoes', 'Quarto Casal KIKO 02 c/ gavetões', 'quartos-completos'),
  quarto('cama-taylor', 'Cama Taylor', 'camas'),
  quarto('cama-toronto', 'Cama Toronto', 'camas'),
  quarto('cama-sophie', 'Cama Sophie', 'camas'),
  quarto('cama-melissa', 'Cama Melissa', 'camas'),
  quarto('cama-majestic', 'Cama Majestic', 'camas'),
  quarto('cabeceira-estofada-myra', 'Cabeceira estofada Myra', 'camas'),
  quarto('mesa-de-cabeceira-toronto', 'Mesa de Cabeceira Toronto', 'mesas-de-cabeceira'),
  quarto('comoda-toronto', 'Cómoda Toronto', 'comodas'),
  quarto('comoda-e-moldura-veneza', 'Cómoda e Moldura Veneza', 'comodas'),
  jantar('sala-de-jantar-faro-2', 'Sala de Jantar Faro 2', 'salas-de-jantar-completas'),
  jantar('sala-de-jantar-odessa', 'Sala de Jantar Odessa', 'salas-de-jantar-completas'),
  jantar('sala-de-jantar-pe-de-metal', 'Sala de Jantar Pé de Metal', 'salas-de-jantar-completas'),
  jantar('sala-de-jantar-milao-pe-madeira', 'Sala de Jantar Milão Pé Madeira', 'salas-de-jantar-completas'),
  jantar('sala-de-jantar-toronto', 'Sala de Jantar Toronto', 'salas-de-jantar-completas', { galeria: ['sala-de-jantar-toronto-2'] }),
  jantar('sala-de-jantar-oceano', 'Sala de Jantar Oceano', 'salas-de-jantar-completas'),
  jantar('sala-de-jantar-invicto', 'Sala de Jantar Invicto', 'salas-de-jantar-completas'),
  jantar('sala-de-jantar-94', 'Sala de Jantar 94', 'salas-de-jantar-completas'),
  jantar('sala-de-jantar-boleada', 'Sala de Jantar Boleada', 'salas-de-jantar-completas'),
  jantar('sala-de-jantar-mango', 'Sala de Jantar Mango', 'salas-de-jantar-completas'),
  jantar('sala-de-jantar', 'Sala de Jantar', 'salas-de-jantar-completas'),
  jantar('sala-de-jantar-88', 'Sala de Jantar 88', 'salas-de-jantar-completas'),
  jantar('sala-de-jantar-elipse-jupiter', 'Sala de Jantar Elipse (Jupiter)', 'salas-de-jantar-completas'),
  jantar('sala-de-jantar-elipse-urano', 'Sala de Jantar Elipse (Urano)', 'salas-de-jantar-completas'),
  jantar('sala-de-jantar-viena-cinza-branco', 'Sala de Jantar Viena Cinza Branco', 'salas-de-jantar-completas', { galeria: ['sala-de-jantar-viena-cinza-branco-2'] }),
  jantar('sala-de-jantar-madrid-nogueira', 'Sala de Jantar Madrid Nogueira', 'salas-de-jantar-completas'),
  jantar('sala-de-jantar-madrid-carvalho', 'Sala de Jantar Madrid Carvalho', 'salas-de-jantar-completas'),
  jantar('sala-de-jantar-florenca-branco', 'Sala de Jantar Florença Branco', 'salas-de-jantar-completas'),
  jantar('sala-de-jantar-avantgard-av104-d', 'Sala de jantar Avantgard AV104 D', 'salas-de-jantar-completas'),
  jantar('sala-de-jantar-prisma', 'Sala de Jantar Prisma', 'salas-de-jantar-completas'),
  jantar('sala-de-jantar-omera', 'Sala de Jantar Omera', 'salas-de-jantar-completas'),
  jantar('sala-de-jantar-viana', 'Sala de Jantar Viana', 'salas-de-jantar-completas'),
  jantar('sala-de-jantar-jordania', 'Sala de Jantar Jordânia', 'salas-de-jantar-completas'),
  jantar('aparador-melbourne', 'Aparador Melbourne', 'aparadores'),
  jantar('sala-de-jantar-aparador-leds', 'Sala de Jantar Aparador Leds', 'aparadores'),
  jantar('aparador-odessa', 'Aparador Odessa', 'aparadores'),
  jantar('aparador-brise', 'Aparador Brise', 'aparadores'),
  jantar('aparador-toronto', 'Aparador Toronto', 'aparadores'),
  jantar('aparador-102', 'Aparador 102', 'aparadores'),
  jantar('aparador-101', 'Aparador 101', 'aparadores'),
  jantar('aparador-100', 'Aparador 100', 'aparadores'),
  jantar('aparador-led-4-portas', 'Aparador Led 4 portas', 'aparadores'),
  jantar('aparador-elipse-star', 'Aparador Elipse Star', 'aparadores'),
  jantar('mesa-extensivel-toronto', 'Mesa Extensível Toronto', 'mesas-de-refeicao'),
  jantar('mesa-de-refeicao-89', 'Mesa de Refeição 89', 'mesas-de-refeicao'),
  jantar('mesa-de-jantar-r-541891r-e', 'Mesa de Jantar - R_541891R_E', 'mesas-de-refeicao'),
  jantar('mesa-chiado-aberta-branco', 'Mesa Chiado Aberta Branco', 'mesas-de-refeicao'),
  jantar('cadeira-vintage', 'Cadeira Vintage', 'cadeiras'),
  jantar('cadeira-bona', 'Cadeira Bona', 'cadeiras'),
  jantar('cadeira-ancora', 'Cadeira Ancora', 'cadeiras'),
  jantar('cadeira-perola', 'Cadeira Pérola', 'cadeiras'),
  jantar('cadeira-paris', 'Cadeira Paris', 'cadeiras'),
  jantar('cadeira-rio', 'Cadeira Rio', 'cadeiras'),
  jantar('cadeira-roma', 'Cadeira Roma', 'cadeiras'),
  jantar('cadeira-florenca', 'Cadeira Florença', 'cadeiras'),
  jantar('cadeira-moon', 'Cadeira Moon', 'cadeiras'),
  jantar('cadeira-elena', 'Cadeira Elena', 'cadeiras'),
  jantar('cadeira-madrid', 'Cadeira Madrid', 'cadeiras'),
  jantar('cadeira-serpa', 'Cadeira Serpa', 'cadeiras'),
  jantar('cadeira-utopia', 'Cadeira Utopia', 'cadeiras'),
  jantar('cadeira-saturno', 'Cadeira Saturno', 'cadeiras'),
  jantar('cadeira-sagres', 'Cadeira Sagres', 'cadeiras'),
  jantar('cadeira-stella', 'Cadeira Stella', 'cadeiras'),
  jantar('cadeirao-milao', 'Cadeirão Milão', 'cadeiras'),
  jantar('movel-bar-toronto', 'Móvel Bar Toronto', 'vitrines'),
  jantar('vitrine-toronto', 'Vitrine Toronto', 'vitrines'),
  jantar('licoreiro-elipse', 'Licoreiro Elipse', 'vitrines'),
  jantar('vitrine-oval-elipse', 'Vitrine Oval Elipse', 'vitrines'),
  jantar('aparador-ref-r-580688r-e', 'Aparador (ref. R_580688R_E)', 'aparadores'),
  jantar('aparador-ref-r-571385-e', 'Aparador (ref. R_571385_E)', 'aparadores'),
  jantar('aparador-ref-r-570927m-e', 'Aparador (ref. R_570927M_E)', 'aparadores'),
  jantar('aparador-ref-r-541884m-v2-e', 'Aparador (ref. R_541884M_V2_E)', 'aparadores'),
  jantar('aparador-ref-r-541824m-e', 'Aparador (ref. R_541824M_E)', 'aparadores'),
  jantar('aparador-ref-r-541814r-e', 'Aparador (ref. R_541814R_E)', 'aparadores'),
  jantar('aparador-ref-r-541810z-e', 'Aparador (ref. R_541810Z_E)', 'aparadores'),
  jantar('aparador-ref-r-541383m-e', 'Aparador (ref. R_541383M_E)', 'aparadores'),
  jantar('vitrine-ref-r-570996-e', 'Vitrine (ref. R_570996_E)', 'vitrines'),
  jantar('vitrine-ref-r-570692r-e', 'Vitrine (ref. R_570692R_E)', 'vitrines'),
  jantar('vitrine-ref-r-570690m-v2-e', 'Vitrine (ref. R_570690M_V2_E)', 'vitrines'),
];

export const produtosDaCategoria = (categoria: string) => produtos.filter((p) => p.categoria === categoria);

/** Até 4 produtos da mesma subcategoria; completa com a mesma categoria se faltarem. */
export const relacionados = (p: Produto, n = 4) => {
  const outros = produtosDaCategoria(p.categoria).filter((x) => x.slug !== p.slug);
  const mesmaSub = outros.filter((x) => x.subcategoria === p.subcategoria);
  return [...mesmaSub, ...outros.filter((x) => x.subcategoria !== p.subcategoria)].slice(0, n);
};

export const urlProduto = (p: Produto) => `/${p.categoria}/${p.subcategoria}/${p.slug}`;
