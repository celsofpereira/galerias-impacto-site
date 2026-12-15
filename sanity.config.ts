// Backoffice da Galerias Impacto (Sanity Studio em /admin) — esboço 27, D-045.
import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { ptPTLocale } from '@sanity/locale-pt-pt';
import { tipos } from './sanity/esquemas';
import { estrutura } from './sanity/estrutura';

export default defineConfig({
  name: 'galerias-impacto',
  title: 'Galerias Impacto',
  projectId: import.meta.env.PUBLIC_SANITY_PROJECT_ID,
  dataset: import.meta.env.PUBLIC_SANITY_DATASET ?? 'production',
  plugins: [structureTool({ structure: estrutura }), ptPTLocale()],
  schema: { types: tipos },
});
