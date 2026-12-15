/*
 * Testemunhos reais do site atual (carrossel da homepage, 12). Copy do site (D-020, D-021),
 * só com a ortografia atualizada para o AO90 (equipe → equipa, projecto → projeto,
 * espectaculares → espetaculares, excepcionais → excecionais, efectuado → efetuado).
 */

export interface Testemunho {
  texto: string;
  autor: string;
  /** O que a pessoa comprou ou mandou fazer, quando o próprio texto o diz. */
  contexto?: string;
}

export const testemunhosLocais: Testemunho[] = [
  {
    texto:
      'Excelente trabalho. Acabamentos e materiais de ótima qualidade. Fiquei muito satisfeita com o meu roupeiro. Muito obrigada a toda a equipa, que para além de excelentes profissionais, são prestáveis e muito simpáticos.',
    autor: 'Carla Sousa',
    contexto: 'Roupeiro por medida',
  },
  {
    texto:
      'Atendimento em loja muito atencioso e simpático, excelente comunicação e disponibilidade de ajudar. Em casa muito bons profissionais e um trabalho bem feito.',
    autor: 'Pedro Duarte',
  },
  {
    texto: 'Ótimo trabalho com precisão a partir de um projeto idealizado e feito à mão. Recomendo a qualquer um.',
    autor: 'Rui Gabriel',
  },
  {
    texto: 'Excelente! Desde o atendimento, o acompanhamento, a entrega da mobília. Qualidade no serviço.',
    autor: 'Fayaz Ibraimo',
  },
  {
    texto:
      'Adorei o trabalho executado na minha casa. Vou com toda a certeza recomendar os vossos serviços aos meus amigos e conhecidos. Obrigada pelo profissionalismo.',
    autor: 'Anabela Anjos',
  },
  {
    texto:
      'Serviço 5 estrelas, na hora da compra a funcionária ajudou bastante, com soluções muito eficazes, a montagem correu bem e mais tarde tive um pequeno problema de afinação, que foi resolvido rapidamente. Recomendo vivamente, roupeiros espetaculares.',
    autor: 'Sandra Fortes',
    contexto: 'Roupeiros por medida',
  },
  {
    texto:
      'A relação qualidade e preço é muito boa. O atendimento e o aconselhamento na loja foram excecionais. Muito profissionalismo de todos os intervenientes. O trabalho está perfeito! Obrigado!',
    autor: 'Rui Maia',
  },
  {
    texto: 'Obrigada pela assistência super profissional.',
    autor: 'Beatriz Dinis',
  },
  {
    texto: 'Gostei imenso do trabalho efetuado com o cuidado de todos acabamentos. Recomendo o vosso serviço.',
    autor: 'Sara Silva',
  },
  {
    texto: 'Pessoas muito corretas e sérias, aconselho.',
    autor: 'Carlos Belchior',
  },
  {
    texto:
      'Apesar de ter chegado fora de horas ou seja no fecho para hora de almoço, fui recebido por um colaborador, que apesar de não ter solucionado o meu problema, tudo fez para conseguir e aconselhou no que poderia fazer, obrigado pela atitude e um grande profissionalismo.',
    autor: 'Sérgio Sapo',
  },
  {
    texto: 'Grandes profissionais. Os 2 roupeiros ficaram impecáveis. Boa qualidade sem nada de mal a apontar.',
    autor: 'João Lopes',
    contexto: 'Roupeiros por medida',
  },
];

/** Do Sanity quando o build o sincronizou (scripts/sincronizar-sanity.mjs, D-045); senão, a lista local acima. */
const doSanity = import.meta.glob<Testemunho[]>('./sanity/testemunhos.json', { eager: true, import: 'default' });
export const testemunhos: Testemunho[] = doSanity['./sanity/testemunhos.json'] ?? testemunhosLocais;
