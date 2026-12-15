// POST /api/admin/senha { atual, nova } → muda a palavra-passe de quem tem a sessão aberta (D-059).
// Grava em painel/contas.enc (cifrado). As outras sessões dessa conta terminam; esta continua.
import { abrirSessao, corpo, mudarSenha, origemValida, responder, sessao, verificarConta } from './_lib.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return responder(res, 405, { erro: 'Método não permitido' });
  if (!origemValida(req)) return responder(res, 403, { erro: 'Origem não permitida' });

  const { atual, nova } = corpo(req);
  const n = String(nova || '');
  if (n.length < 12) return responder(res, 400, { erro: 'A nova palavra-passe tem de ter pelo menos 12 caracteres.' });
  if (n.length > 200) return responder(res, 400, { erro: 'A nova palavra-passe é demasiado longa.' });

  try {
    const email = await sessao(req);
    if (!email) return responder(res, 401, { erro: 'Sessão terminada. Entre outra vez.' });
    if (!(await verificarConta(email, atual))) return responder(res, 400, { erro: 'A palavra-passe atual está errada.' });
    if (n === atual) return responder(res, 400, { erro: 'A nova palavra-passe tem de ser diferente da atual.' });
    const hash = await mudarSenha(email, n);
    await abrirSessao(res, email, hash);
    return responder(res, 200, { ok: true });
  } catch (e) {
    console.error(e);
    return responder(res, 502, { erro: 'Não foi possível mudar a palavra-passe. Tente outra vez dentro de momentos.' });
  }
}
