import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import { SANITY_DATASET, SANITY_PROJECT_ID } from './env';
import { schemaTypes } from './schemaTypes';
import { structure } from './structure';

export const sanityConfig = defineConfig({
  name: 'indigo-studio',
  title: 'Indigo Magazine Studio',
  projectId: SANITY_PROJECT_ID,
  dataset: SANITY_DATASET,
  basePath: '/studio',
  plugins: [structureTool({ structure }), visionTool()],
  schema: {
    types: schemaTypes,
  },
});

export default sanityConfig;
