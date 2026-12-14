/*
 * Perguntas frequentes — esboço 17 aprovado (D-033). O site atual não tem FAQ (P-28):
 * perguntas e redação aprovadas pelo Celso; as respostas usam só factos do site.
 * Morada e horário vêm de loja.ts. Passa para o Sanity com o resto (P-37).
 */
import { loja } from './loja';

export interface Pergunta {
  pergunta: string;
  resposta: string;
  ligacoes?: { rotulo: string; href: string }[];
}

export interface GrupoPerguntas {
  id: string;
  titulo: string;
  perguntas: Pergunta[];
}

export const grupos: GrupoPerguntas[] = [
  {
    id: 'entrega-e-montagem',
    titulo: 'Entrega e montagem',
    perguntas: [
      {
        pergunta: 'A entrega é grátis?',
        resposta:
          'Sim, para distâncias até 30 km da loja, em Corroios. Fazemos chegar os seus móveis até à sua morada no dia e hora pretendidos.',
      },
      {
        // A confirmar com o cliente (P-46).
        pergunta: 'E se eu morar a mais de 30 km?',
        resposta: 'Também entregamos, em qualquer ponto do país, com viaturas próprias. O custo da entrega fica indicado no orçamento.',
      },
      {
        pergunta: 'A montagem tem custos?',
        resposta: 'Não. Os nossos técnicos especializados montam a sua mobília em perfeitas condições, sem custos adicionais.',
      },
      {
        pergunta: 'O que faço se um móvel tiver um problema depois da montagem?',
        resposta:
          'Contacte-nos: resolvemos o problema gratuitamente durante os primeiros 2 anos. Válido apenas para mobiliário fornecido pelas Galerias Impacto.',
        ligacoes: [{ rotulo: 'Contactos', href: '/contactos' }],
      },
    ],
  },
  {
    id: 'orcamentos',
    titulo: 'Orçamentos',
    perguntas: [
      {
        pergunta: 'Os orçamentos são gratuitos?',
        resposta:
          'Sim. Fazemos orçamentos gratuitos para todos os nossos produtos, incluindo a entrega, montagem e assistência técnica, e também para soluções por medida.',
      },
      {
        // A confirmar com o cliente (P-46).
        pergunta: 'Porque é que o site não mostra preços?',
        resposta:
          'Muitos dos nossos móveis podem ser ajustados em medidas, cores e acabamentos, por isso preparamos um orçamento para cada pedido. Junte os produtos que lhe interessam à lista de orçamento e envie-nos o pedido.',
      },
      {
        pergunta: 'Como peço um orçamento?',
        resposta:
          'Pode juntar produtos à lista de orçamento e enviar o pedido pelo site, ligar-nos, enviar uma mensagem pelo WhatsApp ou visitar a loja.',
        ligacoes: [
          { rotulo: 'Lista de orçamento', href: '/orcamento' },
          { rotulo: 'Contactos', href: '/contactos' },
        ],
      },
      {
        pergunta: 'Fazem móveis por medida?',
        resposta: 'Sim: roupeiros, cozinhas, portas e chão por medida.',
        ligacoes: [
          { rotulo: 'Roupeiros por medida', href: '/roupeiros-por-medida' },
          { rotulo: 'Cozinhas por medida', href: '/cozinhas-por-medida' },
          { rotulo: 'Portas e chão', href: '/portas-e-chao' },
        ],
      },
    ],
  },
  {
    id: 'visitar-a-loja',
    titulo: 'Visitar a loja',
    perguntas: [
      {
        pergunta: 'Onde fica a loja?',
        resposta: `${loja.situacao}. ${loja.morada[0]}, ${loja.morada[2]}.`,
        ligacoes: [{ rotulo: 'Como chegar', href: loja.comoChegar }],
      },
      {
        pergunta: 'Qual é o horário?',
        resposta: loja.horario.linhas.join(' '),
      },
      {
        pergunta: 'Preciso de marcar a visita?',
        resposta: `Não é obrigatório, mas pode marcar a sua visita com um dos nossos especialistas para um atendimento mais personalizado. ${loja.horario.notaOrcamentos.replace(/!$/, '.')}`,
        ligacoes: [{ rotulo: 'Marcar visita', href: '/contactos#visita' }],
      },
    ],
  },
];
