// POST /api/admin/entrar { email, senha } → abre a sessão (cookie de 7 dias). D-057.
import { abrirSessao, configurado, corpo, variaveisEmFalta, ip, origemValida, responder, verificarConta } from './_lib.js';

const LIMITE = 5; // tentativas erradas...
const JANELA = 15 * 60 * 1000; // ...em 15 minutos, por IP e por email
const falhas = new Map(); // na memória de cada instância: travão extra ao scrypt, que já é lento

function bloqueado(chave) {
  const agora = Date.now();
  const lista = (falhas.get(chave) || []).filter((t) => agora - t < JANELA);
  falhas.set(chave, lista);
  return lista.length >= LIMITE;
}
const registarFalha = (chave) => falhas.set(chave, [...(falhas.get(chave) || []), Date.now()]);

export default async function handler(req, res) {
  if (req.method !== 'POST') return responder(res, 405, { erro: 'Método não permitido' });
  if (!origemValida(req)) return responder(res, 403, { erro: 'Origem não permitida' });
  if (!configurado()) return responder(res, 503, { erro: `O painel ainda não está configurado (falta na Vercel: ${variaveisEmFalta().join(', ')}).` });

  const { email, senha } = corpo(req);
  const chaves = [`ip:${ip(req)}`, `email:${String(email || '').trim().toLowerCase()}`];
  if (chaves.some(bloqueado)) {
    return responder(res, 429, { erro: 'Demasiadas tentativas. Tente outra vez daqui a 15 minutos.' });
  }
  try {
    if (!(await verificarConta(email, senha))) {
      chaves.forEach(registarFalha);
      return responder(res, 401, { erro: 'Email ou palavra-passe errados.' });
    }
    await abrirSessao(res, String(email).trim());
    return responder(res, 200, { ok: true });
  } catch (e) {
    console.error(e);
    return responder(res, 502, { erro: 'Não foi possível entrar agora. Tente outra vez dentro de momentos.' });
  }
}
