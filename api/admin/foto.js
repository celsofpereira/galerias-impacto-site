// POST /api/admin/foto { dados: base64 de um JPEG } → guarda a foto no GitHub (ainda sem caminho)
// e devolve o identificador; só entra no site com o "Publicar". D-057.
// A foto chega já reduzida a 1600 px no browser (limite de 4,5 MB por pedido na Vercel).
import { corpo, github, origemValida, responder, sessao } from './_lib.js';

const MAXIMO = 3 * 1024 * 1024;

export default async function handler(req, res) {
  if (req.method !== 'POST') return responder(res, 405, { erro: 'Método não permitido' });
  if (!origemValida(req)) return responder(res, 403, { erro: 'Origem não permitida' });
  const { dados } = corpo(req);
  const bytes = Buffer.from(String(dados || ''), 'base64');
  const jpeg = bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (!jpeg) return responder(res, 400, { erro: 'A foto tem de ser JPEG.' });
  if (bytes.length > MAXIMO) return responder(res, 413, { erro: 'Foto demasiado grande.' });

  try {
    if (!(await sessao(req))) return responder(res, 401, { erro: 'Sessão terminada. Entre outra vez.' });
    const blob = await github('/git/blobs', { method: 'POST', body: JSON.stringify({ content: bytes.toString('base64'), encoding: 'base64' }) });
    return responder(res, 200, { blob: blob.sha });
  } catch (e) {
    console.error(e);
    return responder(res, 502, { erro: 'Não foi possível enviar a foto. Tente outra vez.' });
  }
}
