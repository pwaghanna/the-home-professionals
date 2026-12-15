import { defineConfig } from 'vite';
import { resolve } from 'node:path';

const page = (name) => resolve(import.meta.dirname, `${name}.html`);

export default defineConfig({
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
      },
    },
  },
});
