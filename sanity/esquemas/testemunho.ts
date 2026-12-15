// Testemunho de cliente (esboço 27, D-045). Espelha src/data/testemunhos.ts.
import { defineField, defineType } from 'sanity';
import { orderRankField, orderRankOrdering } from '@sanity/orderable-document-list';

export const testemunho = defineType({
  name: 'testemunho',
  title: 'Testemunho',
  type: 'document',
  orderings: [orderRankOrdering],
  fields: [
    orderRankField({ type: 'testemunho' }),
    defineField({
      name: 'texto',
      title: 'Texto',
      type: 'text',
      rows: 4,
      description: 'Tal como o cliente escreveu, só com a ortografia corrigida. Só publicar com autorização.',
      validation: (r) => r.required(),
    }),
    defineField({ name: 'autor', title: 'Nome do cliente', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'contexto',
      title: 'O que comprou ou mandou fazer',
      type: 'string',
      description: 'Opcional. Ex.: "Roupeiro por medida". As páginas por medida mostram os testemunhos com "Roupeiro", "Cozinha" ou "Porta".',
    }),
  ],
  preview: { select: { title: 'autor', subtitle: 'texto' } },
});
