// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: 'https://www.galeriasimpacto.com',
  trailingSlash: 'never',
  integrations: [sitemap()],
});
