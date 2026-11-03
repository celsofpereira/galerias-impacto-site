/*
 * Páginas "por medida" — esboço 11 aprovado (D-025). Copy do site atual.
 * As fotos estão em src/assets/<pasta>/ (heroi.jpg, bloco e projeto-*.jpg).
 */

export interface SolucaoMedida {
  slug: string;
  pasta: string;
  sobretitulo: string;
  titulo: string;
  texto: string;
  faixa: string;
  /** Bloco de texto do site (ex.: "Closet à Medida"). */
  bloco?: { sobretitulo: string; titulo: string; paragrafos: string[]; foto: string };
  /** Palavra a procurar no `contexto` dos testemunhos. */
  testemunhos: string;
  /** Índice em loja.telefones do departamento. */
  telefone: number;
  /** Fotos dos projetos, pela ordem da galeria do site. */
  projetos: string[];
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
    testemunhos: 'Roupeiro',
    telefone: 2,
    projetos: ['197', '196', '194', '193', '192', '191', '190', '189', '188', '186', '185', '184', '183', '182', '180', '179', '178'].map(
      (n) => `projeto-${n}`,
    ),
    descricao:
      'Roupeiros e closets por medida em Corroios, Seixal. Na Galerias Impacto realizamos roupeiros por medida, à sua medida. Orçamento gratuito.',
  },
];
