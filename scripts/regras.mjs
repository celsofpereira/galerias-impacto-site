// Regras mecânicas do manual de marca e dos dados (corre com `npm run check`).
// Exceção a uma linha: comentário /* permitido: motivo */ na mesma linha.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ficheiros = (dir) =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? ficheiros(p) : /\.(astro|css|ts)$/.test(n) ? [p] : [];
  });

const regras = [
  {
    nome: 'Cor fora dos tokens (usar var(--…) de design/tokens.css)',
    teste: (l) => /(?<![&\w])#[0-9a-fA-F]{3,8}\b/.test(l) && /:\s*[^;]*#[0-9a-fA-F]/.test(l) && !/mask-image/.test(l),
  },
  {
    nome: 'Canto fora dos tokens (usar var(--raio-…))',
    teste: (l) => /border-radius\s*:/.test(l) && !/border-radius\s*:\s*(var\(--raio-[\w-]+\)|inherit|0)\s*;/.test(l),
  },
  {
    nome: 'Dados da loja escritos à mão (importar de src/data/loja.ts)',
    teste: (l, f) =>
      !f.endsWith(join('data', 'loja.ts')) &&
      /212 588 975|929 143 784|917 041 180|913 887 539|912 470 416|galeriasimpacto1@|Lourenço Marques/.test(l),
  },
];

const erros = [];
for (const f of ficheiros('src')) {
  readFileSync(f, 'utf8')
    .split('\n')
    .forEach((l, i) => {
      if (l.includes('/* permitido')) return;
      for (const r of regras) if (r.teste(l, f)) erros.push(`${f}:${i + 1}  ${r.nome}\n    ${l.trim()}`);
    });
}

// O painel /admin (D-057) valida as categorias lendo o texto de navegacao.ts e projetos.ts;
// se alguém mudar o formato desses ficheiros, a leitura tem de continuar a bater certo.
const painel = await import('../api/admin/_lib.js');
const { categorias: menu } = await import('../src/data/navegacao.ts');
const esperado = Object.fromEntries(menu.map((c) => [c.slug, c.subcategorias.filter((s) => !s.href).map((s) => s.slug)]));
if (JSON.stringify(painel.categorias().catalogo) !== JSON.stringify(esperado)) {
  erros.push('api/admin/_lib.js  O painel não lê bem as categorias de src/data/navegacao.ts (ajustar lerCategoriasCatalogo)');
}
const textoProjetos = readFileSync('src/data/projetos.ts', 'utf8');
if (!painel.categorias().projetos.length || painel.categorias().projetos.some((id) => !textoProjetos.includes(`id: '${id}'`))) {
  erros.push('api/admin/_lib.js  O painel não lê bem os tipos de projeto de src/data/projetos.ts');
}

// IndexNow (D-068): a chave do painel tem de estar em public/<chave>.txt, que é onde o Bing a vai ler.
const { CHAVE } = await import('../api/admin/_indexnow.js');
let ficheiroChave = '';
try { ficheiroChave = readFileSync(`public/${CHAVE}.txt`, 'utf8').trim(); } catch {}
if (ficheiroChave !== CHAVE) erros.push(`public/${CHAVE}.txt  Falta o ficheiro da chave do IndexNow, ou não tem a chave de api/admin/_indexnow.js`);

if (erros.length) {
  console.error(`Regras do projeto: ${erros.length} problema(s)\n\n${erros.join('\n')}`);
  process.exit(1);
}
console.log('Regras do projeto: OK');
