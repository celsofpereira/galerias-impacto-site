/*
 * Opções de "Categoria e subcategoria" no backoffice (esboço 27, D-045), feitas a partir do menu
 * (src/data/navegacao.ts). Valor guardado: "categoria/subcategoria" (ex.: "sofas/sofas-3-e-2-lugares").
 * Ficam de fora as subcategorias que ligam para fora do catálogo (ex.: Roupeiros → página por medida).
 */
import { categorias } from '../src/data/navegacao';

export const secoes = categorias.flatMap((c) =>
  c.subcategorias.filter((s) => !s.href).map((s) => ({ title: `${c.rotulo} › ${s.rotulo}`, value: `${c.slug}/${s.slug}` })),
);

export const categoriasCatalogo = categorias.map((c) => ({ titulo: c.rotulo, slug: c.slug }));
