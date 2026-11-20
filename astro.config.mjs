import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://gogularamanaa.is-a.dev',
  trailingSlash: 'never',
  build: { format: 'file' },
  devToolbar: { enabled: false },
});
