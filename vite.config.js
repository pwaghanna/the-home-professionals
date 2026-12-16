import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import seo from './seo.js';

const page = (name) => resolve(import.meta.dirname, `${name}.html`);

export default defineConfig({
  plugins: [seo()],
  build: {
    rollupOptions: {
      input: {
        index: page('index'),
        about: page('about'),
        services: page('services'),
        'specialist-services': page('specialist-services'),
        // Hidden until there are real photos. Also re-add the Gallery links to the menus.
        // gallery: page('gallery'),
        contact: page('contact'),
        404: page('404'),
      },
    },
  },
});
