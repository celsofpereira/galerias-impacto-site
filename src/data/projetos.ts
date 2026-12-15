/*
 * Projetos — esboço 18 aprovado (D-034). Montagens da loja (pasta Fotos/ do Celso, 2023 e 2026)
 * e trabalhos da loja guardados do site atual (marca de água cortada). Ficheiros numerados:
 * nunca usar nomes de clientes. A ordem mistura categorias, as melhores primeiro.
 */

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

export const projetosLocais: Projeto[] = [
  { foto: 'projeto-31', categoria: 'roupeiros' },
  { foto: 'projeto-44', categoria: 'cozinhas' },
  { foto: 'projeto-23', categoria: 'roupeiros' },
  { foto: 'projeto-11', categoria: 'roupeiros' },
  { foto: 'projeto-20', categoria: 'cozinhas' },
  { foto: 'projeto-42', categoria: 'portas' },
  { foto: 'projeto-71', categoria: 'roupeiros' },
  { foto: 'projeto-16', categoria: 'moveis' },
  { foto: 'projeto-37', categoria: 'roupeiros' },
  { foto: 'projeto-54', categoria: 'portas' },
  { foto: 'projeto-61', categoria: 'roupeiros' },
  { foto: 'projeto-56', categoria: 'cozinhas' },
  { foto: 'projeto-01', categoria: 'roupeiros' },
  { foto: 'projeto-02', categoria: 'cozinhas' },
  { foto: 'projeto-03', categoria: 'roupeiros' },
  { foto: 'projeto-04', categoria: 'moveis' },
  { foto: 'projeto-05', categoria: 'roupeiros' },
  { foto: 'projeto-06', categoria: 'portas' },
  { foto: 'projeto-07', categoria: 'roupeiros' },
  { foto: 'projeto-08', categoria: 'cozinhas' },
  { foto: 'projeto-09', categoria: 'roupeiros' },
  { foto: 'projeto-10', categoria: 'moveis' },
  { foto: 'projeto-12', categoria: 'portas' },
  { foto: 'projeto-14', categoria: 'cozinhas' },
  { foto: 'projeto-15', categoria: 'moveis' }, // móvel à volta da porta da varanda; a 13 era a mesma obra fechada e saiu
  { foto: 'projeto-17', categoria: 'roupeiros' },
  { foto: 'projeto-18', categoria: 'portas' },
  { foto: 'projeto-19', categoria: 'roupeiros' },
  { foto: 'projeto-21', categoria: 'roupeiros' },
  { foto: 'projeto-22', categoria: 'moveis' },
  { foto: 'projeto-24', categoria: 'portas' },
  { foto: 'projeto-25', categoria: 'roupeiros' },
  { foto: 'projeto-26', categoria: 'cozinhas' },
  { foto: 'projeto-27', categoria: 'roupeiros' },
  { foto: 'projeto-28', categoria: 'moveis' },
  { foto: 'projeto-29', categoria: 'roupeiros' },
  { foto: 'projeto-30', categoria: 'portas' },
  { foto: 'projeto-32', categoria: 'cozinhas' },
  { foto: 'projeto-33', categoria: 'roupeiros' },
  { foto: 'projeto-34', categoria: 'moveis' },
  { foto: 'projeto-35', categoria: 'roupeiros' },
  { foto: 'projeto-36', categoria: 'portas' },
  { foto: 'projeto-38', categoria: 'cozinhas' },
  { foto: 'projeto-39', categoria: 'roupeiros' },
  { foto: 'projeto-40', categoria: 'moveis' },
  { foto: 'projeto-41', categoria: 'roupeiros' },
  { foto: 'projeto-43', categoria: 'roupeiros' },
  { foto: 'projeto-45', categoria: 'roupeiros' },
  { foto: 'projeto-46', categoria: 'moveis' },
  { foto: 'projeto-47', categoria: 'roupeiros' },
  { foto: 'projeto-48', categoria: 'portas' },
  { foto: 'projeto-49', categoria: 'moveis' }, // estante; saiu dos roupeiros (esboço 30)
  { foto: 'projeto-50', categoria: 'cozinhas' },
  { foto: 'projeto-51', categoria: 'roupeiros' },
  { foto: 'projeto-52', categoria: 'moveis' },
  { foto: 'projeto-53', categoria: 'roupeiros' },
  { foto: 'projeto-55', categoria: 'roupeiros' },
  { foto: 'projeto-57', categoria: 'roupeiros' },
  { foto: 'projeto-58', categoria: 'moveis' },
  { foto: 'projeto-59', categoria: 'roupeiros' },
  { foto: 'projeto-60', categoria: 'portas' },
  { foto: 'projeto-62', categoria: 'cozinhas' },
  { foto: 'projeto-63', categoria: 'roupeiros' },
  { foto: 'projeto-64', categoria: 'moveis' },
  { foto: 'projeto-65', categoria: 'roupeiros' },
  { foto: 'projeto-66', categoria: 'roupeiros' },
  { foto: 'projeto-67', categoria: 'roupeiros' },
  { foto: 'projeto-68', categoria: 'moveis' },
  { foto: 'projeto-69', categoria: 'roupeiros' },
  { foto: 'projeto-70', categoria: 'roupeiros' },
  { foto: 'projeto-72', categoria: 'moveis' },
  { foto: 'projeto-73', categoria: 'roupeiros' },
  { foto: 'projeto-74', categoria: 'moveis' },
  { foto: 'projeto-75', categoria: 'moveis' },
  { foto: 'projeto-76', categoria: 'moveis' },
  { foto: 'projeto-77', categoria: 'moveis' },
  { foto: 'projeto-78', categoria: 'moveis' },
  { foto: 'projeto-79', categoria: 'moveis' },
  { foto: 'projeto-80', categoria: 'moveis' },
  { foto: 'projeto-81', categoria: 'moveis' },
  { foto: 'projeto-82', categoria: 'moveis' },
  { foto: 'projeto-83', categoria: 'moveis' },
  { foto: 'projeto-84', categoria: 'moveis' },
  // Vindas da página de roupeiros do site atual (eram roupeiros/projeto-186, 197, 179 e 188; esboço 30).
  { foto: 'projeto-85', categoria: 'moveis' },
  { foto: 'projeto-86', categoria: 'moveis' },
  { foto: 'projeto-87', categoria: 'moveis' },
  { foto: 'projeto-88', categoria: 'portas' },
];

/** Do Sanity quando o build o sincronizou (scripts/sincronizar-sanity.mjs, D-045); senão, a lista local acima. */
const doSanity = import.meta.glob<Projeto[]>('./sanity/projetos.json', { eager: true, import: 'default' });
export const projetos: Projeto[] = doSanity['./sanity/projetos.json'] ?? projetosLocais;
