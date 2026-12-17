// GET /api/admin/conteudo → o conteúdo tal como está no GitHub agora (inclui o que foi publicado
// e ainda está a ser construído), as fotos existentes e as categorias. D-057.
import { CAMINHOS, PASTA_ARTIGOS, PASTA_PRODUTOS, PASTA_PROJETOS, REPO, categorias, estadoAtual, lerJson, responder, sessao } from './_lib.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return responder(res, 405, { erro: 'Método não permitido' });
  try {
    const email = await sessao(req);
    if (!email) return responder(res, 401, { erro: 'Sessão terminada. Entre outra vez.' });
    const { commit, ficheiros } = await estadoAtual();
    const dados = {};
    await Promise.all(
      Object.entries(CAMINHOS).map(async ([nome, caminho]) => {
        dados[nome] = await lerJson(ficheiros.get(caminho));
      }),
    );
    const fotos = { produtos: {}, projetos: [], artigos: [] };
    for (const caminho of ficheiros.keys()) {
      if (caminho.startsWith(PASTA_PRODUTOS) && caminho.endsWith('.jpg')) {
        const [categoria, nome] = caminho.slice(PASTA_PRODUTOS.length, -4).split('/');
        (fotos.produtos[categoria] ??= []).push(nome);
      } else if (caminho.startsWith(PASTA_PROJETOS) && caminho.endsWith('.jpg')) {
        fotos.projetos.push(caminho.slice(PASTA_PROJETOS.length, -4));
      } else if (caminho.startsWith(PASTA_ARTIGOS) && caminho.endsWith('.jpg')) {
        fotos.artigos.push(caminho.slice(PASTA_ARTIGOS.length, -4));
      }
    }
    return responder(res, 200, { email, repo: REPO, versao: commit, dados, fotos, categorias: categorias() });
  } catch (e) {
    console.error(e);
    return responder(res, 502, { erro: 'Não foi possível ler o conteúdo. Tente outra vez dentro de momentos.' });
  }
}
