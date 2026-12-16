// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import migalhasGoogle from './scripts/migalhas-google.mjs';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: 'https://www.galeriasimpacto.com',
  trailingSlash: 'never',
  integrations: [
    // A pesquisa (noindex) e o painel /admin (D-057) não entram no sitemap
    sitemap({ filter: (pagina) => !pagina.includes('/pesquisa') && !pagina.includes('/admin') }),
    // Migalhas para o Google (BreadcrumbList) a partir das migalhas visíveis (D-067)
    migalhasGoogle(),
  ],
});
