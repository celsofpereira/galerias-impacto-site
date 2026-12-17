/*
 * Pesquisa — esboço 21 aprovado (D-037). Funções partilhadas pela página /pesquisa,
 * pelo índice /pesquisa-indice.json e pelas sugestões do cabeçalho.
 * Ignora acentos e maiúsculas, aceita singular/plural e exige todas as palavras (como prefixo).
 */

const PALAVRAS_VAZIAS = new Set(['a', 'o', 'as', 'os', 'e', 'de', 'do', 'da', 'dos', 'das', 'em', 'para', 'com', 'por']);

/** Reduz uma palavra à raiz do singular: cadeirões → cadeirao, móveis → movel, colchões → colchao. */
const raiz = (p: string) => {
  if (p.length <= 3) return p;
  if (p.endsWith('oes') || p.endsWith('aes')) return p.slice(0, -3) + 'ao';
  if (p.endsWith('ais')) return p.slice(0, -3) + 'al';
  if (p.endsWith('eis')) return p.slice(0, -3) + 'el';
  if (p.endsWith('ns')) return p.slice(0, -2) + 'm';
  if (/(r|z|s)es$/.test(p)) return p.slice(0, -2);
  if (p.endsWith('s')) return p.slice(0, -1);
  return p;
};

/** Texto → lista de raízes sem acentos, sem maiúsculas e sem palavras vazias. */
export const palavras = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((p) => p && !PALAVRAS_VAZIAS.has(p))
    .map(raiz);

/** Chave guardada em cada resultado (raízes separadas por espaço). */
export const chave = (...textos: string[]) => [...new Set(textos.flatMap(palavras))].join(' ');

/** Todas as palavras da pesquisa têm de começar alguma palavra da chave. */
export const bate = (consulta: string[], chaveResultado: string) => {
  if (!consulta.length) return false;
  const ps = chaveResultado.split(' ');
  return consulta.every((q) => ps.some((p) => p.startsWith(q)));
};

/** Basta uma palavra (usado no destaque das páginas por medida). */
export const bateAlguma = (consulta: string[], chaveResultado: string) => {
  const ps = chaveResultado.split(' ');
  return consulta.some((q) => q.length >= 3 && ps.some((p) => p.startsWith(q)));
};

/** Palavras inteiras de um texto, sem partir as palavras com hífen ("sofá-cama" fica uma só). */
const inteiras = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .split(/[^a-z0-9-]+/)
    .filter(Boolean)
    .map(raiz);

/**
 * Relevância de um produto que já bate com a pesquisa: 3 se a subcategoria é a palavra pesquisada
 * (cama → Camas), 2,5 se o nome começa por ela, 2 se o nome a tem inteira noutro sítio e 1 nos restantes
 * (ex.: sofás-cama ao pesquisar "cama").
 */
export const relevancia = (consulta: string[], nome: string, subcategoria: string) => {
  const sub = inteiras(subcategoria);
  if (sub.length === consulta.length && consulta.every((q) => sub.includes(q))) return 3;
  const doNome = inteiras(nome);
  if (consulta.every((q) => doNome.includes(q))) return doNome[0] === consulta[0] ? 2.5 : 2;
  return 1;
};

/** Ordena por relevância, mantendo a ordem do catálogo dentro de cada nível. */
export const ordenarPorRelevancia = <T>(consulta: string[], itens: T[], textos: (item: T) => string[]) =>
  itens
    .map((item, i) => {
      const [nome = '', sub = ''] = textos(item);
      return { item, i, r: relevancia(consulta, nome, sub) };
    })
    .sort((x, y) => y.r - x.r || x.i - y.i)
    .map((x) => x.item);

/** Palavras extra das páginas por medida (além do rótulo). */
export const sinonimosMedida: Record<string, string> = {
  '/roupeiros-por-medida': 'roupeiro closet',
  '/cozinhas-por-medida': 'cozinha',
  '/portas-e-chao': 'porta ripado chao pavimento',
};
