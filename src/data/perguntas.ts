/*
 * Perguntas frequentes — esboço 17 aprovado (D-033); a loja muda-as no painel (D-066, esboço 38):
 * as perguntas vêm de src/conteudo/perguntas.json. Os títulos dos temas ficam aqui, e as 3 respostas
 * "automáticas" fazem-se a partir da morada e do horário (loja.ts), que se mudam noutro sítio.
 */
import { loja } from './loja';
import dados from '../conteudo/perguntas.json';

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

/** Temas fixos (a loja não os muda). */
export const temas: Record<string, string> = {
  'entrega-e-montagem': 'Entrega e montagem',
  orcamentos: 'Orçamentos',
  'visitar-a-loja': 'Visitar a loja',
};

/** Respostas feitas a partir da morada e do horário. */
const automaticas: Record<string, Omit<Pergunta, 'pergunta'>> = {
  morada: {
    resposta: `${loja.situacao}. ${loja.morada[0]}, ${loja.morada[2]}.`,
    ligacoes: [{ rotulo: 'Como chegar', href: loja.comoChegar }],
  },
  horario: { resposta: loja.horario.linhas.join(' ') },
  visita: {
    resposta: `Não é obrigatório, mas pode marcar a sua visita com um dos nossos especialistas para um atendimento mais personalizado. ${loja.horario.notaOrcamentos.replace(/!$/, '.')}`,
    ligacoes: [{ rotulo: 'Marcar visita', href: '/contactos#visita' }],
  },
};

type PerguntaGuardada = { pergunta: string; resposta?: string; ligacoes?: Pergunta['ligacoes']; auto?: string };

export const grupos: GrupoPerguntas[] = (dados as { id: string; perguntas: PerguntaGuardada[] }[]).map((g) => ({
  id: g.id,
  titulo: temas[g.id] ?? g.id,
  perguntas: g.perguntas.map((p) =>
    p.auto && automaticas[p.auto]
      ? { pergunta: p.pergunta, ...automaticas[p.auto] }
      : { pergunta: p.pergunta, resposta: p.resposta ?? '', ...(p.ligacoes?.length ? { ligacoes: p.ligacoes } : {}) },
  ),
}));
