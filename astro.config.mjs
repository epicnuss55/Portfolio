// @ts-check
import { defineConfig } from 'astro/config';

import svelte from '@astrojs/svelte';

// https://astro.build/config
export default defineConfig({
  site: 'https://github.io',
  base: "epicnuss55.dev/",
  build: {
    "inlineStylesheets": "always",
  },
  integrations: [svelte()]
});