// Contas do painel /admin (D-057). Corre no teu computador; nada sai daqui.
//
//   npm run criar-utilizador -- loja@exemplo.pt   → cria uma palavra-passe e a entrada para ADMIN_UTILIZADORES
//   npm run criar-utilizador -- --segredo         → gera o valor de ADMIN_SEGREDO
//
// ADMIN_UTILIZADORES junta as contas separadas por ";" (ex.: "entrada1;entrada2").
// Para mudar a palavra-passe de alguém, corre outra vez e troca a entrada dessa pessoa.
import crypto from 'node:crypto';

const arg = process.argv[2];

if (arg === '--segredo') {
  console.log(`\nADMIN_SEGREDO=${crypto.randomBytes(32).toString('base64url')}\n`);
  process.exit(0);
}

if (!arg || !/^[^\s@:;]+@[^\s@:;]+\.[^\s@:;]+$/.test(arg)) {
  console.error('Uso: npm run criar-utilizador -- email@exemplo.pt   (ou -- --segredo)');
  process.exit(1);
}

// 16 caracteres sem os que se confundem (0/O, 1/l/I)
const letras = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const senha = Array.from(crypto.randomBytes(16), (b) => letras[b % letras.length]).join('');
const sal = crypto.randomBytes(16);
const hash = crypto.scryptSync(senha, sal, 32, { N: 16384, r: 8, p: 1 }).toString('base64url');

console.log(`
Conta:          ${arg.toLowerCase()}
Palavra-passe:  ${senha}      (entregar à pessoa; não fica guardada em lado nenhum)

Entrada para ADMIN_UTILIZADORES na Vercel:
${arg.toLowerCase()}:${sal.toString('base64url')}:${hash}
`);
