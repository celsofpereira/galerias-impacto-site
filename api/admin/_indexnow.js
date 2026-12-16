// IndexNow (D-068): depois de cada "Publicar", avisa o Bing (e os outros motores do IndexNow) das páginas
// que mudaram. O ChatGPT pesquisa sobretudo no índice do Bing.
// A chave não é secreta: o IndexNow confirma que o site é nosso lendo public/<chave>.txt.
// Só avisa quando esse ficheiro responde no domínio do site, ou seja, depois do lançamento (P-43);
// antes disso, ou se o aviso falhar, a publicação segue na mesma.

export const CHAVE = '4de6544335862117d1cad2d47159520e';
export const SITE = 'https://www.galeriasimpacto.com';

const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** Itens novos, mudados ou retirados de uma lista, comparados pela chave de cada um. */
function mexidos(antes = [], depois = [], chave) {
  const velhos = new Map(antes.map((x) => [chave(x), x]));
  const novos = new Map(depois.map((x) => [chave(x), x]));
  const fora = [...velhos.keys()].filter((k) => !novos.has(k)).map((k) => velhos.get(k));
  const dentro = [...novos.values()].filter((x) => !igual(x, velhos.get(chave(x))));
  return [...fora, ...dentro];
}

/** Caminhos do site que mudam com cada secção publicada. */
export function caminhosAlterados(nome, antes, depois) {
  if (igual(antes, depois)) return [];
  switch (nome) {
    case 'produtos': {
      const p = mexidos(antes, depois, (x) => `${x.categoria}/${x.subcategoria}/${x.slug}`);
      return p.flatMap((x) => [`/${x.categoria}`, `/${x.categoria}/${x.subcategoria}`, `/${x.categoria}/${x.subcategoria}/${x.slug}`]);
    }
    case 'artigos': {
      // Rascunhos não estão no site; um artigo que passa a rascunho sai, e também se avisa.
      const publicado = (l = []) => l.filter((a) => !a.rascunho);
      const a = mexidos(publicado(antes), publicado(depois), (x) => x.slug);
      return a.length ? ['/blog', ...a.map((x) => `/blog/${x.slug}`)] : [];
    }
    case 'projetos':
      return ['/projetos', '/'];
    case 'testemunhos':
      return ['/'];
    case 'perguntas':
      return ['/perguntas-frequentes'];
    case 'textos': {
      const c = [];
      if (!igual(antes?.inicio, depois?.inicio) || !igual(antes?.aviso, depois?.aviso)) c.push('/');
      if (!igual(antes?.horario, depois?.horario)) c.push('/', '/contactos', '/perguntas-frequentes');
      if (!igual(antes?.sobre, depois?.sobre)) c.push('/sobre');
      return c;
    }
    default:
      return [];
  }
}

/** Avisa o IndexNow. Nunca lança erro: devolve o que aconteceu, para o registo. */
export async function avisarIndexNow(caminhos) {
  const urlList = [...new Set(caminhos)].map((c) => new URL(c, SITE).href).slice(0, 10000);
  if (!urlList.length) return 'sem páginas';
  try {
    const ficheiro = await fetch(`${SITE}/${CHAVE}.txt`, { signal: AbortSignal.timeout(3000) });
    if (!ficheiro.ok || (await ficheiro.text()).trim() !== CHAVE) return 'domínio ainda sem o site novo';
    const r = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: new URL(SITE).host, key: CHAVE, keyLocation: `${SITE}/${CHAVE}.txt`, urlList }),
      signal: AbortSignal.timeout(4000),
    });
    return `IndexNow ${r.status} (${urlList.length} páginas)`;
  } catch (e) {
    return `IndexNow falhou: ${e.message}`;
  }
}
