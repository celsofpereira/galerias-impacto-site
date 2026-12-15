/*
 * Projetos — esboço 18 aprovado (D-034). Montagens da loja (pasta Fotos/ do Celso, 2023 e 2026)
 * e trabalhos da loja guardados do site atual (marca de água cortada). Ficheiros numerados:
 * nunca usar nomes de clientes. A ordem mistura categorias, as melhores primeiro.
 */

import lista from '../conteudo/projetos.json';

export const categorias = [
  { id: 'roupeiros', nome: 'Roupeiros e closets' },
  { id: 'cozinhas', nome: 'Cozinhas' },
  { id: 'portas', nome: 'Portas e ripados' },
  { id: 'moveis', nome: 'Móveis por medida' },
] as const;

export type Categoria = (typeof categorias)[number]['id'];

export interface Projeto {
  foto: string;
  categoria: Categoria;
}

/** Editado no painel /admin (D-057): o painel grava em src/conteudo/projetos.json. */
export const projetos: Projeto[] = lista as Projeto[];
