/*
 * Consentimento de cookies (D-067), partilhado pela barra de cookies e pelo mapa do "Visite-nos" (D-079).
 * A escolha fica 6 meses no navegador. Quando alguém carrega em "Aceitar", a barra lança EVENTO_ACEITE.
 */
export const CHAVE = 'consentimento-cookies';
const VALIDADE = 182 * 24 * 3600 * 1000; // 6 meses
export const EVENTO_ACEITE = 'cookies-aceites';

export function escolha(): 'aceitar' | 'recusar' | null {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE) ?? 'null');
    if (v && Date.now() - v.em < VALIDADE && (v.valor === 'aceitar' || v.valor === 'recusar')) return v.valor;
  } catch {}
  return null;
}
