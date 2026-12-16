// Migalhas para o Google (BreadcrumbList), esboço 39, D-067.
// As migalhas visíveis ("Início › …") estão em vários componentes; em vez de repetir os dados em cada um,
// esta integração lê o <nav class="migalhas"> de cada página já construída e junta o JSON-LD no <head>.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const entidades = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&#x27;': "'" };
const texto = (html) => html.replace(/<[^>]+>/g, '').replace(/&(amp|lt|gt|quot|#39|#x27);/g, (e) => entidades[e]).replace(/\s+/g, ' ').trim();

async function* paginas(pasta) {
  for (const e of await readdir(pasta, { withFileTypes: true })) {
    const c = join(pasta, e.name);
    if (e.isDirectory()) yield* paginas(c);
    else if (e.name.endsWith('.html')) yield c;
  }
}

export default function migalhasGoogle() {
  let site;
  return {
    name: 'migalhas-google',
    hooks: {
      'astro:config:done': ({ config }) => (site = config.site),
      'astro:build:done': async ({ dir, logger }) => {
        const raiz = fileURLToPath(dir);
        let n = 0;
        for await (const ficheiro of paginas(raiz)) {
          const html = await readFile(ficheiro, 'utf8');
          const nav = html.match(/<nav class="migalhas"[^>]*>([\s\S]*?)<\/nav>/);
          if (!nav || html.includes('"BreadcrumbList"')) continue;
          const itens = [...nav[1].matchAll(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map(([, href, t]) => ({ nome: texto(t), url: new URL(href, site).href }));
          const atual = nav[1].match(/<span [^>]*aria-current="page"[^>]*>([\s\S]*?)<\/span>/);
          let caminho = '/' + relative(raiz, ficheiro).split(sep).join('/').replace(/(^|\/)index\.html$/, '').replace(/\.html$/, '');
          if (atual) itens.push({ nome: texto(atual[1]), url: new URL(caminho, site).href });
          if (itens.length < 2) continue;
          const dados = {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: itens.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.nome, item: it.url })),
          };
          const bloco = `<script type="application/ld+json">${JSON.stringify(dados).replace(/</g, '\\u003c')}</script>`;
          await writeFile(ficheiro, html.replace('</head>', `${bloco}</head>`));
          n++;
        }
        logger.info(`Migalhas para o Google em ${n} páginas`);
      },
    },
  };
}
