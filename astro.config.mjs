// @ts-check
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';
import sitemap from '@astrojs/sitemap';
import sanity from '@sanity/astro';
import react from '@astrojs/react';

const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');
const projectId = env.PUBLIC_SANITY_PROJECT_ID;

// Backoffice Sanity em /admin (D-045). Só entra quando o projeto Sanity existir (PUBLIC_SANITY_PROJECT_ID),
// para o build continuar a funcionar antes disso.
const backoffice = projectId
  ? [
      sanity({ projectId, dataset: env.PUBLIC_SANITY_DATASET || 'production', useCdn: false, studioBasePath: '/admin' }),
      react(),
    ]
  : [];

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: 'https://www.galeriasimpacto.com',
  trailingSlash: 'never',
  integrations: [
    // A pesquisa (noindex) e o backoffice não entram no sitemap
    sitemap({ filter: (pagina) => !pagina.includes('/pesquisa') && !pagina.includes('/admin') }),
    ...backoffice,
  ],
});
