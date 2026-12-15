/*
 * Testemunhos reais do site atual (carrossel da homepage, 12). Copy do site (D-020, D-021),
 * só com a ortografia atualizada para o AO90 (equipe → equipa, projecto → projeto,
 * espectaculares → espetaculares, excepcionais → excecionais, efectuado → efetuado).
 */

import lista from '../conteudo/testemunhos.json';

export interface Testemunho {
  texto: string;
  autor: string;
  /** O que a pessoa comprou ou mandou fazer, quando o próprio texto o diz. */
  contexto?: string;
}

/** Editado no painel /admin (D-057): o painel grava em src/conteudo/testemunhos.json. */
export const testemunhos: Testemunho[] = lista as Testemunho[];
