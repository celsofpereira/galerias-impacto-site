// Verifica páginas no browser: transbordo no telemóvel (390px) e capturas de ecrã.
// Uso: npm run verificar -- inspiracao "pesquisa?q=relax" [--altura=2400] [--seccao=".pedido"] [--css="..."]
//   --seccao  captura só esse elemento (esconde o resto da página; altura por omissão 1200)
//   --css     injeta estes estilos nas cópias, para testar uma variante sem mexer no código
// Precisa do build (npm run build). Se o preview não estiver a correr, arranca-o e para-o no fim.
// As cópias de teste vão para dist/x-verificar/ (o build seguinte apaga-as).
import { execFileSync, spawn, execSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const BASE = process.env.PREVIEW ?? 'http://localhost:4400';
const EDGE = process.env.EDGE ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const args = process.argv.slice(2);
const opcao = (n) => args.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const seccao = opcao('seccao');
const css = opcao('css') ?? '';
const altura = Number(opcao('altura') ?? (seccao ? 1200 : 2400));
// Aceita "inspiracao", "/inspiracao" ou "inicio" (a página inicial) (o Git Bash converte "/x" em "C:/Program Files/Git/x")
const rotas = args
  .filter((a) => !a.startsWith('--'))
  .map((a) => '/' + a.replace(/\\/g, '/').replace(/^[A-Za-z]:\/.*?\/Git\//, '').replace(/^\//, '').replace(/^inicio(?=$|\?)/, ''));  // "inicio" = página inicial
if (!rotas.length) {
  console.error('Uso: npm run verificar -- /rota [/outra?q=x] [--altura=2400]');
  process.exit(1);
}

const aCorrer = () => fetch(BASE).then(() => true, () => false);
let preview = null;
if (!(await aCorrer())) {
  if (!existsSync('dist')) {
    console.error('Não há dist/: corre primeiro npm run build');
    process.exit(1);
  }
  preview = spawn(`npx astro preview --port ${new URL(BASE).port || '4400'}`, { shell: true, stdio: 'ignore' });
  for (let i = 0; i < 60 && !(await aCorrer()); i++) await new Promise((r) => setTimeout(r, 500));
  if (!(await aCorrer())) {
    console.error(`O preview não arrancou em ${BASE}`);
    parar(1);
  }
}
function parar(codigo) {
  if (preview) {
    try {
      execSync(process.platform === 'win32' ? `taskkill /pid ${preview.pid} /t /f` : `kill ${preview.pid}`, { stdio: 'ignore' });
    } catch {}
  }
  process.exit(codigo);
}

// Esconde tudo o que não é a secção pedida (irmãos de cada antepassado), mantendo o contexto dos estilos
const soSeccao = seccao
  ? `<script>addEventListener('DOMContentLoaded',()=>{let e=document.querySelector(${JSON.stringify(seccao)});if(!e){document.title='sem secção';return}for(;e&&e!==document.body;e=e.parentElement)for(const s of e.parentElement.children)if(s!==e&&s.tagName!=='SCRIPT'&&s.tagName!=='STYLE')s.style.display='none'})</script>`
  : '';

const saida = join(tmpdir(), 'galerias-verificar');
mkdirSync(saida, { recursive: true });
const raiz = join('dist', 'x-verificar');
const edge = (...a) => execFileSync(EDGE, ['--headless=new', '--disable-gpu', '--hide-scrollbars', ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
const nome = (r) => r.replace(/^\//, '').replace(/[^\w-]+/g, '_') || 'inicio';

// Cópia de cada página com imagens "eager" e sem animação de entrada, para as capturas mostrarem tudo
const copias = rotas.map((r) => {
  const [caminho, query] = r.split('?');
  // Páginas como a 404 saem como dist/404.html em vez de dist/404/index.html
  const html = [join('dist', caminho, 'index.html'), join('dist', `${caminho}.html`)].find(existsSync) ?? join('dist', caminho, 'index.html');
  if (!existsSync(html)) {
    console.error(`Não existe ${html}: a rota está certa e o build está feito?`);
    parar(1);
  }
  const dir = join(raiz, nome(r));
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    join(dir, 'index.html'),
    readFileSync(html, 'utf8')
      .replaceAll('loading="lazy"', 'loading="eager"')
      .replaceAll('data-entrada', 'data-x')
      .replace('</head>', `${css ? `<style>${css}</style>` : ''}${soSeccao}</head>`),
  );
  return { rota: r, url: `/x-verificar/${nome(r)}${query ? `?${query}` : ''}` };
});

// 1. Transbordo: cada página num iframe de 390px (375px úteis); scrollWidth tem de ser igual a clientWidth
const teste = join(raiz, '_movel');
mkdirSync(teste, { recursive: true });
writeFileSync(
  join(teste, 'index.html'),
  `<!doctype html><html><head><meta charset="utf-8"><title>-</title></head><body>${copias
    .map((c, i) => `<iframe id="f${i}" src="${c.url}" style="width:390px;height:800px"></iframe>`)
    .join('')}<script>setTimeout(()=>{document.title=[...document.querySelectorAll('iframe')].map(f=>{const d=f.contentDocument.documentElement;const w=d.clientWidth;const fora=[...d.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>w+1).slice(0,3).map(e=>e.tagName.toLowerCase()+'.'+[...e.classList].join('.'));return w+'/'+d.scrollWidth+'/'+fora.join(' ')}).join('|')},6000)</script></body></html>`,
);
const titulo = edge('--virtual-time-budget=12000', '--dump-dom', `${BASE}/x-verificar/_movel`).match(/<title>([^<]*)/)?.[1] ?? '';
let falhas = 0;
titulo.split('|').forEach((t, i) => {
  const [w, sw, fora] = t.split('/');
  const ok = w && w === sw;
  if (!ok) falhas++;
  console.log(`${ok ? 'OK   ' : 'FALHA'} telemóvel ${copias[i].rota}: ${w}/${sw}${ok ? '' : `  (a transbordar: ${fora || '?'})`}`);
});

// 2. Capturas: computador (1440px) e telemóvel (iframe de 390px)
for (const c of copias) {
  const n = nome(c.rota);
  const pc = join(saida, `${n}-pc.png`);
  const movel = join(saida, `${n}-movel.png`);
  edge(`--window-size=1440,${altura}`, '--virtual-time-budget=10000', `--screenshot=${pc}`, `${BASE}${c.url}`);
  const moldura = join(raiz, `_m-${n}`);
  mkdirSync(moldura, { recursive: true });
  writeFileSync(join(moldura, 'index.html'), `<!doctype html><body style="margin:0"><iframe src="${c.url}" style="width:390px;height:${altura}px;border:0"></iframe>`);
  edge(`--window-size=500,${altura}`, '--virtual-time-budget=10000', `--screenshot=${movel}`, `${BASE}/x-verificar/_m-${n}`);
  console.log(`Capturas: ${pc}\n          ${movel}`);
}

parar(falhas ? 1 : 0);
