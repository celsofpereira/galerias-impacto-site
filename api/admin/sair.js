// POST /api/admin/sair → fecha a sessão. D-057.
import { fecharSessao, origemValida, responder } from './_lib.js';

export default function handler(req, res) {
  if (req.method !== 'POST') return responder(res, 405, { erro: 'Método não permitido' });
  if (!origemValida(req)) return responder(res, 403, { erro: 'Origem não permitida' });
  fecharSessao(res);
  return responder(res, 200, { ok: true });
}
