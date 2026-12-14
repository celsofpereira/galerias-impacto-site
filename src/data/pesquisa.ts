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

/** Palavras extra das páginas por medida (além do rótulo). */
export const sinonimosMedida: Record<string, string> = {
  '/roupeiros-por-medida': 'roupeiro closet',
  '/cozinhas-por-medida': 'cozinha',
  '/portas-e-chao': 'porta ripado chao pavimento',
};
