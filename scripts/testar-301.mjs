// Testa todos os redirecionamentos do vercel.json num site publicado (D-084, lancamento.md).
// Uso: npm run testar-301 -- https://www.galeriasimpacto.com   (sem endereço: o site em testes)
// Cada um tem de responder 301 para o destino certo, e o destino tem de abrir (200).
import fs from 'node:fs';

const base = (process.argv[2] || 'https://galerias-impacto-site-rosy.vercel.app').replace(/\/$/, '');
const { redirects } = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
const estado = new Map(); // destino → código, para não pedir o mesmo duas vezes
const falhas = [];

async function testar(r) {
  const resposta = await fetch(base + r.source, { redirect: 'manual' });
  const para = new URL(resposta.headers.get('location') || '/', base);
  const esperado = new URL(r.destination, base);
  if (!estado.has(para.pathname)) estado.set(para.pathname, (await fetch(para)).status);
  const igual =
    para.pathname === esperado.pathname &&
    new URLSearchParams(para.search).toString() === new URLSearchParams(esperado.search).toString();
  if (resposta.status !== 301 || !igual || estado.get(para.pathname) !== 200) {
    falhas.push(`${r.source} → ${resposta.status} ${para.pathname}${para.search} [${estado.get(para.pathname)}]`);
  }
}

for (let i = 0; i < redirects.length; i += 20) await Promise.all(redirects.slice(i, i + 20).map(testar));
console.log(`${base}: ${redirects.length - falhas.length}/${redirects.length} redirecionamentos certos.`);
for (const f of falhas) console.log('FALHA', f);
process.exitCode = falhas.length ? 1 : 0;
