// Foto de um projeto realizado (esboço 27, D-045). Espelha src/data/projetos.ts. Nunca o nome do cliente.
import { defineField, defineType } from 'sanity';
import { orderRankField, orderRankOrdering } from '@sanity/orderable-document-list';
import { categorias } from '../../src/data/projetos';

export const projeto = defineType({
  name: 'projeto',
  title: 'Projeto realizado',
  type: 'document',
  orderings: [orderRankOrdering],
  fields: [
    orderRankField({ type: 'projeto' }),
    defineField({
      name: 'foto',
      title: 'Foto',
      type: 'image',
      description: 'Trabalho feito pela loja (nunca fotos de fornecedores). Sem pessoas nem dados do cliente.',
      options: { hotspot: true },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'categoria',
      title: 'Tipo',
      type: 'string',
      options: { list: categorias.map((c) => ({ title: c.nome, value: c.id })), layout: 'radio' },
      validation: (r) => r.required(),
    }),
  ],
  preview: {
    select: { categoria: 'categoria', media: 'foto' },
    prepare: ({ categoria, media }) => ({ title: categorias.find((c) => c.id === categoria)?.nome ?? 'Projeto', media }),
  },
});
