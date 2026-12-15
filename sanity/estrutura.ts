// Menu do painel (esboço 27): Produtos por categoria, Projetos e Testemunhos, todos com ordem por arrastar.
import type { StructureResolver } from 'sanity/structure';
import { orderableDocumentListDeskItem } from '@sanity/orderable-document-list';
import { categoriasCatalogo } from './secoes';

export const estrutura: StructureResolver = (S, context) =>
  S.list()
    .title('Conteúdo')
    .items([
      S.listItem()
        .title('Produtos')
        .child(
          S.list()
            .title('Produtos')
            .items(
              categoriasCatalogo.map((c) =>
                orderableDocumentListDeskItem({
                  type: 'produto',
                  id: `produtos-${c.slug}`,
                  title: c.titulo,
                  filter: 'secao match $prefixo',
                  params: { prefixo: `${c.slug}/*` },
                  S,
                  context,
                }),
              ),
            ),
        ),
      orderableDocumentListDeskItem({ type: 'projeto', id: 'projetos', title: 'Projetos realizados', S, context }),
      orderableDocumentListDeskItem({ type: 'testemunho', id: 'testemunhos', title: 'Testemunhos', S, context }),
    ]);
