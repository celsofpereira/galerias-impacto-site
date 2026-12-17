/*
 * Blog (D-060, D-061, esboço 33). Os artigos estão em src/conteudo/artigos.json, escritos pela
 * cliente no painel /admin; as fotos em src/assets/artigos/. Os rascunhos não entram no site.
 * Sem artigos publicados não há /blog nem item "Blog" no menu e no rodapé.
 * Dois tipos (esboço 35, D-063): "Ideias" (o de sempre) e "Casa de cliente", com ficha do projeto,
 * galeria de fotos de projetos e testemunho do cliente.
 */

import lista from '../conteudo/artigos.json';
import { produtos, type Produto } from './produtos';

export interface Artigo {
  /** Endereço: /blog/<slug>. Criado a partir do título e fixo depois de publicado. */
  slug: string;
  titulo: string;
  /** AAAA-MM-DD */
  data: string;
  /** Foto de capa: nome do ficheiro em src/assets/artigos/ (sem extensão). */
  foto: string;
  /** Lista de artigos e descrição para o Google (até 160 carateres). */
  resumo: string;
  /** Texto no Markdown reduzido de src/scripts/textoArtigo.ts. */
  texto: string;
  /** "Produtos deste artigo": até 4 slugs de produto. */
  produtos?: string[];
  /** Sem tipo: "Ideias". */
  tipo?: 'cliente';
  /** Casa de cliente: os dados vazios não aparecem. */
  ficha?: { feito?: string; onde?: string; prazo?: string };
  /** Casa de cliente: até 3 fotos de src/assets/projetos/ (nome sem extensão). */
  galeria?: string[];
  /** Casa de cliente: o testemunho do mesmo cliente (copiado dos testemunhos ou escrito no painel). */
  testemunho?: { texto: string; autor: string; contexto?: string };
  rascunho?: boolean;
}

/** Publicados, do mais recente para o mais antigo. */
export const artigos: Artigo[] = (lista as Artigo[])
  .filter((a) => !a.rascunho)
  .sort((a, b) => b.data.localeCompare(a.data));

export const haBlog = artigos.length > 0;

export const eCasaDeCliente = (a: Artigo) => a.tipo === 'cliente';

/** Etiqueta do artigo; também é o tema dos filtros da lista (esboço 47, D-080, altera a D-061). */
export const etiqueta = (a: Artigo) => (eCasaDeCliente(a) ? 'Casa de cliente' : 'Ideias');

/** Tema para os filtros da lista (atributo data-tema). */
export const tema = (a: Artigo) => (eCasaDeCliente(a) ? 'cliente' : 'ideias');

/** "4 min de leitura": palavras do texto (sem marcas do editor) a 200 por minuto, no mínimo 1 (D-080). */
export const tempoLeitura = (a: Artigo) => {
  const palavras = a.texto
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#*\-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return `${Math.max(1, Math.round(palavras / 200))} min de leitura`;
};

/** "Carla Sousa · Roupeiro por medida · Seixal" (o que houver). */
export const quemCliente = (a: Artigo) =>
  [a.testemunho?.autor, a.ficha?.feito, a.ficha?.onde].filter((x) => x && x.trim()).join(' · ');

/** O início do testemunho (frases inteiras até ~60 carateres), para o cartão da faixa "Casas dos nossos clientes". */
export const fraseCurta = (texto: string) => {
  const frases = texto.trim().match(/[^.!?]+[.!?]+(?=\s|$)|[^.!?]+$/g) ?? [texto];
  let curta = '';
  for (const f of frases) {
    curta = `${curta} ${f.trim()}`.trim();
    if (curta.length >= 60) break;
  }
  return curta.length > 140 ? `${curta.slice(0, 137).trimEnd()}…` : curta;
};

export const urlArtigo = (a: Artigo) => `/blog/${a.slug}`;

const formato = new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
/** "12 de dezembro de 2026" */
export const dataLegivel = (data: string) => formato.format(new Date(`${data}T00:00:00Z`));

/** Produtos escolhidos que ainda existem no catálogo (um produto retirado deixa de aparecer). */
export const produtosDoArtigo = (a: Artigo): Produto[] =>
  (a.produtos ?? []).flatMap((slug) => produtos.find((p) => p.slug === slug) ?? []);

/** Os 3 mais recentes, sem o próprio. */
export const outrosArtigos = (a: Artigo, n = 3) => artigos.filter((x) => x.slug !== a.slug).slice(0, n);
