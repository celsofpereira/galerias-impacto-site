// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: 'https://www.galeriasimpacto.com',
  trailingSlash: 'never',
  integrations: [
    // A pesquisa (noindex) e o painel /admin (D-057) não entram no sitemap
    sitemap({ filter: (pagina) => !pagina.includes('/pesquisa') && !pagina.includes('/admin') }),
  ],
});
