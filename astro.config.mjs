// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: 'https://www.galeriasimpacto.com',
  trailingSlash: 'never',
  // A página de pesquisa não entra no sitemap (é noindex)
  integrations: [sitemap({ filter: (pagina) => !pagina.includes('/pesquisa') })],
});
