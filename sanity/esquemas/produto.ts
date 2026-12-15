// Produto do catálogo (esboço 27, D-045). Espelha a interface Produto de src/data/produtos.ts.
import { defineField, defineType } from 'sanity';
import { orderRankField, orderRankOrdering } from '@sanity/orderable-document-list';
import { secoes } from '../secoes';

export const produto = defineType({
  name: 'produto',
  title: 'Produto',
  type: 'document',
  orderings: [orderRankOrdering],
  fields: [
    orderRankField({ type: 'produto' }),
    defineField({
      name: 'nome',
      title: 'Nome',
      type: 'string',
      description: 'Como aparece no site. Ex.: "Sofá Aura".',
      validation: (r) => r.required().max(120),
    }),
    defineField({
      name: 'slug',
      title: 'Endereço da página',
      type: 'slug',
      description: 'Cria-se a partir do nome com "Gerar". Depois de publicado, não mude: os links antigos deixam de funcionar.',
      options: { source: 'nome', maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'secao',
      title: 'Categoria e subcategoria',
      type: 'string',
      options: { list: secoes },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'foto',
      title: 'Foto principal',
      type: 'image',
      description: 'A que aparece nas listagens. De preferência com fundo branco ou ambiente, pelo menos 1200 px de largura.',
      options: { hotspot: true },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'galeria',
      title: 'Mais fotos',
      type: 'array',
      description: 'Aparecem na página do produto, depois da foto principal. Arraste para mudar a ordem.',
      of: [{ type: 'image', options: { hotspot: true } }],
      options: { layout: 'grid' },
    }),
    defineField({
      name: 'caracteristicas',
      title: 'Características',
      type: 'array',
      description: 'Uma por linha, em minúsculas. Ex.: "costas reclináveis".',
      of: [{ type: 'string' }],
    }),
    defineField({
      name: 'novidade',
      title: 'Etiqueta "Novidade"',
      type: 'boolean',
      initialValue: false,
    }),
  ],
  preview: {
    select: { title: 'nome', secao: 'secao', media: 'foto' },
    prepare: ({ title, secao, media }) => ({
      title,
      subtitle: secoes.find((s) => s.value === secao)?.title,
      media,
    }),
  },
});
