/*
 * Páginas "por medida" — esboço 11 aprovado (D-025). Copy do site atual.
 * As fotos estão em src/assets/<pasta>/ (heroi.jpg, bloco e projeto-*.jpg).
 * Cozinhas e Portas e chão: esboço 13 aprovado (D-029).
 * Fotos novas (esboço 19, D-035): as montagens da loja vêm de src/assets/projetos/, partilhadas com /projetos.
 */
import { projetos as montagens, type Categoria } from './projetos';

/** Montagens da loja de uma categoria, pela ordem de /projetos. */
const novas = (c: Categoria) => montagens.filter((m) => m.categoria === c).map((m) => `projetos/${m.foto}`);

/** Grupo da secção "Inspiração" com fotos inspiracao-<prefixo>-1..n. */
const grupo = (nome: string, texto: string, prefixo: string, n: number) => ({
  nome,
  texto,
  fotos: Array.from({ length: n }, (_, i) => `inspiracao-${prefixo}-${i + 1}`),
});

export interface ItemCatalogo {
  /** Nome do modelo (legenda do site, sem o "NN - Galerias Impacto -"). */
  nome: string;
  /** Ficheiro em src/assets/<pasta>/ (sem .jpg); serve também de id no orçamento. */
  foto: string;
}

export interface SolucaoMedida {
  slug: string;
  pasta: string;
  sobretitulo: string;
  titulo: string;
  texto: string;
  faixa: string;
  /** Bloco de texto do site (ex.: "Closet à Medida"). */
  bloco?: { sobretitulo: string; titulo: string; paragrafos: string[]; foto: string };
  /**
   * Fotos de fornecedor (secção "Inspiração", esboços 24 e 25, D-040/D-041): ficheiros em src/assets/<pasta>/. Nunca em `projetos`.
   * Com mais de um grupo, cada grupo é um separador com nome e frase.
   */
  inspiracao?: { nome?: string; texto?: string; fotos: string[] }[];
  /** Palavra a procurar no `contexto` dos testemunhos. */
  testemunhos: string;
  /** Índice em loja.telefones do departamento. */
  telefone: number;
  /** Fotos dos projetos, pela ordem da galeria do site (vazio = sem secção). */
  projetos: string[];
  /** Tipos dos projetos, com filtros (Roupeiros, esboço 30): números dos ficheiros projeto-NN. Cada projeto tem de ter um tipo. */
  tiposProjetos?: { nome: string; numeros: string[] }[];
  /** Catálogo de modelos com nome, por grupo, com filtros e "Adicionar ao orçamento" (Portas e chão). */
  catalogo?: { sobretitulo: string; titulo: string; grupos: { nome: string; itens: ItemCatalogo[] }[] };
  descricao: string;
}

export const solucoes: SolucaoMedida[] = [
  {
    slug: 'roupeiros-por-medida',
    pasta: 'roupeiros',
    sobretitulo: 'Roupeiros personalizados à sua medida e standardizados',
    titulo: 'Roupeiros por medida',
    texto: 'Na Galerias Impacto realizamos roupeiros por medida, à sua medida. Especialistas em fazer clientes satisfeitos... Seja o próximo!',
    faixa: 'Também fazemos roupeiros e closets por medida com ou sem portas de correr.',
    bloco: {
      sobretitulo: 'Closet à Medida',
      titulo: 'Closet aberto é uma boa opção?',
      paragrafos: [
        'Sem dúvida que sim. É versátil, prático e pode resultar num investimento menor.',
        'O closet aberto, como o nome bem sugere, não tem portas e pode ser uma extensão da decoração do seu quarto, tornando o ambiente mais integrado. Pode conjugar materiais e cores que acompanhem o estilo do quarto, para criar um ambiente unificado.',
        'É mais versátil, podendo ser adaptado a diferentes espaços, mesmo os mais pequenos. Torna-se muito mais prático na correria do dia a dia, pois permite uma rápida visualização de todos os itens. Como não tem portas, o investimento costuma ser menor.',
        'O único desafio é mantê-lo sempre arrumado e organizado.',
      ],
      foto: 'closet',
    },
    // Renders Movimar (esboço 25); nomes dos separadores e frases: propostas aprovadas.
    inspiracao: [
      // A primeira foto de correr é a do herói
      { ...grupo('Portas de correr', 'Não ocupam espaço ao abrir: a melhor escolha para quartos mais pequenos.', 'correr', 3), fotos: ['heroi', 'inspiracao-correr-2', 'inspiracao-correr-3'] },
      grupo('Portas de abrir', 'Abrem por inteiro e mostram todo o interior de uma vez.', 'abrir', 4),
      grupo('Closets', 'Abertos ou com portas de vidro, para ver tudo num relance.', 'closet', 6),
      grupo('Estrutura à vista', 'Prateleiras, gavetas e varões numa estrutura metálica sem caixa: leve e fácil de adaptar.', 'estrutura', 6),
    ],
    testemunhos: 'Roupeiro',
    telefone: 2,
    // Montagens novas primeiro; do site saem 185, 190 e 191 (repetidas em /projetos ou não são roupeiros).
    projetos: [
      ...novas('roupeiros'),
      ...['196', '194', '193', '189', '184', '183', '182', '180', '178'].map((n) => `projeto-${n}`),
    ],
    // Esboço 30: filtros por tipo, com os nomes dos separadores da Inspiração. Cada foto tem um tipo (número do ficheiro).
    // As que não eram roupeiros passaram para /projetos (186, 197, 179, 188 e a 49); a 192 (pormenor) saiu.
    tiposProjetos: [
      { nome: 'Portas de correr', numeros: '23 71 61 01 03 05 09 19 25 27 39 41 43 45 47 63 65 66 67 73 196 194 184 183 178'.split(' ') },
      { nome: 'Portas de abrir', numeros: '11 07 17 21 33 53 55 57 70 189 193 180'.split(' ') },
      { nome: 'Closets', numeros: '31 37 29 35 51 59 69 182'.split(' ') },
    ],
    descricao:
      'Roupeiros e closets por medida em Corroios, Seixal. Na Galerias Impacto realizamos roupeiros por medida, à sua medida. Orçamento gratuito.',
  },
  {
    slug: 'cozinhas-por-medida',
    pasta: 'cozinhas',
    sobretitulo: 'Cozinhas personalizadas à sua medida', // proposta aprovada (esboço 13)
    titulo: 'Cozinhas por medida',
    texto: 'Na Galerias Impacto realizamos cozinhas por medida, à sua medida. Especialistas em fazer clientes satisfeitos... Seja o próximo!',
    faixa: 'Visite-nos em Corroios, no Seixal, garantimos a melhor qualidade preço!',
    inspiracao: [{ fotos: Array.from({ length: 9 }, (_, i) => `inspiracao-${i + 1}`) }], // Movimar (esboço 24)
    testemunhos: 'Cozinha',
    telefone: 3,
    // Ordem da galeria do site (19 → 1), com as 6 fotos de estúdio (01 a 06) no fim.
    projetos: [
      ...novas('cozinhas'),
      ...['19', '18', '17', '16', '15', '14', '13', '12', '11', '10', '09', '08', '07', '01', '02'].map((n) => `projeto-${n}`),
      'heroi', // o projeto 03 é a foto do herói
      ...['04', '05', '06'].map((n) => `projeto-${n}`),
    ],
    descricao:
      'Cozinhas por medida em Corroios, Seixal. Na Galerias Impacto realizamos cozinhas por medida, à sua medida. Orçamento gratuito.',
  },
  {
    slug: 'portas-e-chao',
    pasta: 'portas-e-chao',
    sobretitulo: 'A melhor relação qualidade preço!',
    titulo: 'Portas e chão',
    texto: 'Portas, pavimento vinílico, escadas e ripados.', // proposta aprovada (esboço 13)
    faixa: 'Visite-nos em Corroios, no Seixal, garantimos a melhor qualidade preço!',
    testemunhos: 'Porta',
    telefone: 3,
    projetos: novas('portas'),
    // Filtros por tipo com os nomes dos grupos do catálogo (aprovado como o esboço 30, D-051).
    tiposProjetos: [
      { nome: 'Portas', numeros: '06 12 18 24 30 36 60'.split(' ') },
      { nome: 'Ripados', numeros: '42 48 54 88'.split(' ') },
    ],
    catalogo: {
      sobretitulo: 'Portas e chão',
      titulo: 'Os nossos produtos', // proposta aprovada (esboço 13), tal como os nomes dos grupos
      grupos: [
        {
          nome: 'Portas',
          itens: [
            ['Porta Premium', 'porta-premium'],
            ['Porta Power', 'porta-power'],
            ['Porta Newline', 'porta-newline'],
            ['Porta Luxdoor', 'porta-luxdoor'],
            ['Porta Fixo', 'porta-fixo'],
            ['Porta Exterior', 'porta-exterior'],
            ['Porta Multiusos', 'porta-multiusos'],
            ['Porta Technicdoor', 'porta-technicdoor'],
            ['Portas RC4', 'portas-rc4'],
            ['Porta Push', 'porta-push'],
            ['Porta Magma', 'porta-magma'],
            ['Porta Linedoor', 'porta-linedoor'],
            ['Porta Hi-Tech', 'porta-hi-tech'],
            ['Porta EURO', 'porta-euro'],
            ['Porta Ecodoor', 'porta-ecodoor'],
            ['Porta DSE', 'porta-dse'],
            ['Porta Double', 'porta-double'],
            ['Porta Crossplane', 'porta-crossplane'],
            ['Porta Balística', 'porta-balistica'],
            ['Porta Interior', 'porta-interior-01'],
          ].map(([nome, foto]) => ({ nome, foto })),
        },
        {
          nome: 'Pavimentos e escadas',
          itens: [
            ['Pavimento Vinílico', 'pavimento-vinilico'],
            ['Escadas Revestidas Pavimento Vinílico', 'escadas-pavimento-vinilico'],
            ['Escada e corrimão revestido a madeira', 'escada-corrimao-02'],
            ['Escadaria', 'escadaria-10'],
            ['Escadaria', 'escadaria-03'],
            ['Prumos Para Escada', 'prumos-escada'],
          ].map(([nome, foto]) => ({ nome, foto })),
        },
        {
          nome: 'Ripados',
          itens: [
            ['Ripados', 'heroi'], // a mesma foto do herói
            ['Ripado Vão de Escada', 'ripado-vao-de-escada'],
            ['Ripado', 'ripado-04'],
            ['Ripado', 'ripado-05'],
            ['Ripado', 'ripado-06'],
            ['Ripado', 'ripado-07'],
            ['Ripado', 'ripado-08'],
            ['Ripados', 'ripados-09'],
          ].map(([nome, foto]) => ({ nome, foto })),
        },
      ],
    },
    descricao:
      'Portas, pavimento vinílico, escadas e ripados em Corroios, Seixal. A melhor relação qualidade preço! Orçamento gratuito na Galerias Impacto.',
  },
];
