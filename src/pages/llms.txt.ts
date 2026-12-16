// llms.txt (esboço 39, D-067): resumo do site para assistentes de IA (ChatGPT, Claude, Perplexity…).
// Feito na construção a partir dos mesmos dados do site, para nunca ficar desatualizado.
import type { APIRoute } from 'astro';
import { loja } from '../data/loja';
import { categorias, porMedida, marcarVisita, blog } from '../data/navegacao';
import { haBlog } from '../data/artigos';
import textos from '../conteudo/textos.json';

export const GET: APIRoute = ({ site }) => {
  const url = (href: string) => new URL(href, site).href;
  const lig = (rotulo: string, href: string) => `- [${rotulo}](${url(href)})`;
  const [fixo, , geral, cozinhas] = loja.telefones;
  const linhas = [
    `# ${loja.nome}`,
    '',
    '> Loja de mobiliário em Corroios, Seixal, desde 1990. Móveis para quarto e sala, sofás, colchões, roupeiros e cozinhas por medida, portas e chão. Orçamentos gratuitos, transporte em viaturas próprias e assistência técnica ao cliente. O site não vende: os preços são sob consulta e as vendas são feitas na loja, com orçamento.',
    '',
    ...textos.sobre.paragrafos.flatMap((p) => [p, '']),
    '## Loja',
    `- Morada: ${loja.morada.join(', ').replace(/\u00a0/g, ' ')} (${loja.referencia})`,
    `- Horário: ${loja.horario.linhas.join(' ')}`,
    `- ${loja.horario.notaOrcamentos}`,
    `- Telefones: ${fixo.numero} (${fixo.departamentos.join(', ').toLowerCase()}) · ${geral.numero} (${geral.departamentos.join(', ').toLowerCase()}) · ${cozinhas.numero} (${cozinhas.departamentos.join(', ').toLowerCase()}) · WhatsApp ${loja.whatsapp.numero}`,
    `- Email: ${loja.email}`,
    `- Como chegar: ${loja.comoChegar}`,
    '',
    '## Produtos',
    ...categorias.map((c) => lig(c.titulo ?? c.rotulo, `/${c.slug}`)),
    '',
    '## Por medida',
    ...porMedida.map((l) => lig(l.rotulo, l.href)),
    '',
    '## Mais',
    lig('Pedir orçamento', '/orcamento'),
    lig(marcarVisita.rotulo, marcarVisita.href),
    lig('Projetos realizados', '/projetos'),
    lig('Inspiração', '/inspiracao'),
    lig('Serviços', '/servicos'),
    lig('Perguntas frequentes', '/perguntas-frequentes'),
    lig('Sobre nós', '/sobre'),
    lig('Contactos e horário', '/contactos'),
    ...(haBlog ? [lig(blog.rotulo, blog.href)] : []),
    '',
  ];
  return new Response(linhas.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
