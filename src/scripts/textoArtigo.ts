/*
 * Texto dos artigos do blog (D-061, esboço 33). A cliente escreve no painel com um editor simples
 * que grava um Markdown reduzido; este ficheiro lê-o, no site (build) e na pré-visualização do painel.
 *
 * O que existe (e só isto):
 *   ## Subtítulo            linha que começa por "## "
 *   - item                  linhas seguidas que começam por "- " (lista)
 *   ![descrição](nome)      linha só com a foto (nome do ficheiro em src/assets/artigos/, sem extensão)
 *   **negrito**  [texto](endereço)   dentro de um parágrafo ou item
 * Parágrafos separados por uma linha em branco. Todo o HTML escrito é mostrado como texto.
 */

export type Bloco =
  | { tipo: 'subtitulo'; texto: string }
  | { tipo: 'paragrafo'; html: string }
  | { tipo: 'lista'; itens: string[] }
  | { tipo: 'foto'; nome: string; descricao: string };

const FOTO = /^!\[([^\]]*)\]\(([a-z0-9]+(?:-[a-z0-9]+)*)\)$/;
/** Endereços aceites nas ligações: páginas do site, http(s), email e telefone. */
const ENDERECO = /^(https?:\/\/[^\s()]+|\/[^\s()]*|mailto:[^\s()]+|tel:[+\d ]+)$/;

const escapar = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Negrito e ligações, sobre texto já escapado. */
export function emLinha(texto: string) {
  return escapar(texto)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (todo, rotulo: string, href: string) => {
      const original = href.replace(/&amp;/g, '&');
      if (!ENDERECO.test(original)) return todo;
      const externo = /^https?:/.test(original);
      return `<a href="${href}"${externo ? ' target="_blank" rel="noopener"' : ''}>${rotulo}</a>`;
    });
}

export function blocos(texto: string): Bloco[] {
  const saida: Bloco[] = [];
  for (const parte of texto.replace(/\r\n?/g, '\n').split(/\n\s*\n/)) {
    const linhas = parte.split('\n').map((l) => l.trim()).filter(Boolean);
    let paragrafo: string[] = [];
    let lista: string[] = [];
    const fechar = () => {
      if (paragrafo.length) saida.push({ tipo: 'paragrafo', html: paragrafo.map(emLinha).join('<br />') });
      if (lista.length) saida.push({ tipo: 'lista', itens: lista.map(emLinha) });
      paragrafo = [];
      lista = [];
    };
    for (const l of linhas) {
      const foto = l.match(FOTO);
      if (l.startsWith('## ')) {
        fechar();
        saida.push({ tipo: 'subtitulo', texto: l.slice(3).trim() });
      } else if (foto) {
        fechar();
        saida.push({ tipo: 'foto', nome: foto[2], descricao: foto[1].trim() });
      } else if (l.startsWith('- ')) {
        if (paragrafo.length) fechar();
        lista.push(l.slice(2).trim());
      } else {
        if (lista.length) fechar();
        paragrafo.push(l);
      }
    }
    fechar();
  }
  return saida;
}

/** Nomes das fotos usadas no texto. */
export const fotosDoTexto = (texto: string) =>
  blocos(texto).flatMap((b) => (b.tipo === 'foto' ? [b.nome] : []));
