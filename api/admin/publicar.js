// POST /api/admin/publicar → grava as alterações num só commit no GitHub; a Vercel reconstrói o site. D-057.
// Corpo: { versao, alteracoes: { produtos?, projetos?, testemunhos?, textos?, artigos? }, fotos: [{ caminho, blob }] }
// `versao` é o commit que o painel leu: se alguém publicou entretanto os mesmos ficheiros, recusa (409).
import { CAMINHOS, RAMO, caminhoFotoValido, corpo, estadoAtual, ficheirosDe, github, lerJson, origemValida, responder, sessao, validar } from './_lib.js';
import { avisarIndexNow, caminhosAlterados } from './_indexnow.js';

const SHA = /^[0-9a-f]{40}$/;
const NOMES = { produtos: 'produtos', projetos: 'projetos', testemunhos: 'testemunhos', textos: 'textos', artigos: 'artigos do blog', perguntas: 'perguntas frequentes' };

export default async function handler(req, res) {
  if (req.method !== 'POST') return responder(res, 405, { erro: 'Método não permitido' });
  if (!origemValida(req)) return responder(res, 403, { erro: 'Origem não permitida' });
  const { versao, alteracoes = {}, fotos = [] } = corpo(req);
  const nomes = Object.keys(alteracoes);
  if (!SHA.test(String(versao)) || !nomes.length || nomes.some((n) => !CAMINHOS[n])) {
    return responder(res, 400, { erro: 'Pedido inválido.' });
  }
  if (!Array.isArray(fotos) || fotos.length > 80) return responder(res, 400, { erro: 'Demasiadas fotos num só envio.' });

  try {
    if (!(await sessao(req))) return responder(res, 401, { erro: 'Sessão terminada. Entre outra vez.' });
    const atual = await estadoAtual();

    // Alguém publicou entretanto? Só é problema se mexeu nos mesmos ficheiros.
    if (atual.commit !== versao) {
      const base = await ficheirosDe(versao);
      if (nomes.some((n) => base.get(CAMINHOS[n]) !== atual.ficheiros.get(CAMINHOS[n]))) {
        return responder(res, 409, { erro: 'Outra pessoa publicou alterações entretanto. Recarregue o painel e repita.' });
      }
    }

    const novas = new Map();
    for (const f of fotos) {
      if (!f || !caminhoFotoValido(f.caminho) || !SHA.test(String(f.blob))) return responder(res, 400, { erro: 'Foto inválida.' });
      if (atual.ficheiros.has(f.caminho) || novas.has(f.caminho)) return responder(res, 400, { erro: `A foto ${f.caminho} já existe.` });
      novas.set(f.caminho, f.blob);
    }
    const existe = (c) => atual.ficheiros.has(c) || novas.has(c);

    const erros = [];
    const ficheiros = {};
    const validados = {};
    for (const n of nomes) {
      const r = validar[n](alteracoes[n], existe);
      erros.push(...r.erros);
      validados[n] = r.dados;
      ficheiros[CAMINHOS[n]] = JSON.stringify(r.dados, null, 2) + '\n';
    }
    if (erros.length) return responder(res, 400, { erro: 'Há campos por corrigir.', detalhes: erros.slice(0, 20) });

    // Só entram as fotos novas que algum conteúdo usa.
    const usadas = Object.values(ficheiros).join('\n');
    const entradas = [
      ...Object.entries(ficheiros).map(([path, content]) => ({ path, mode: '100644', type: 'blob', content })),
      ...[...novas]
        .filter(([caminho]) => {
          const nome = caminho.split('/').pop().slice(0, -4);
          // nos produtos e projetos o nome vem entre aspas; no texto dos artigos, como ](nome)
          return usadas.includes(`"${nome}"`) || usadas.includes(`](${nome})`);
        })
        .map(([path, sha]) => ({ path, mode: '100644', type: 'blob', sha })),
    ];

    const commitAtual = await github(`/git/commits/${atual.commit}`);
    const arvore = await github('/git/trees', { method: 'POST', body: JSON.stringify({ base_tree: commitAtual.tree.sha, tree: entradas }) });
    if (arvore.sha === commitAtual.tree.sha) return responder(res, 200, { versao: atual.commit, semAlteracoes: true });

    const resumo = nomes.map((n) => NOMES[n]).join(', ');
    const commit = await github('/git/commits', {
      method: 'POST',
      body: JSON.stringify({ message: `Painel: ${resumo}`, tree: arvore.sha, parents: [atual.commit] }),
    });
    try {
      await github(`/git/refs/heads/${RAMO}`, { method: 'PATCH', body: JSON.stringify({ sha: commit.sha, force: false }) });
    } catch (e) {
      if (e.estado === 422) return responder(res, 409, { erro: 'Outra pessoa publicou alterações entretanto. Recarregue o painel e repita.' });
      throw e;
    }

    // IndexNow (D-068): avisa o Bing das páginas que mudaram. Se falhar, a publicação já está feita.
    try {
      const caminhos = [];
      for (const n of nomes) {
        const sha = atual.ficheiros.get(CAMINHOS[n]);
        const antes = sha ? await lerJson(sha) : undefined;
        caminhos.push(...caminhosAlterados(n, antes, validados[n]));
      }
      console.log(await avisarIndexNow(caminhos));
    } catch (e) {
      console.error('IndexNow:', e);
    }
    return responder(res, 200, { versao: commit.sha });
  } catch (e) {
    console.error(e);
    return responder(res, 502, { erro: 'Não foi possível publicar. Tente outra vez dentro de momentos.' });
  }
}
