// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import node from '@astrojs/node';

// https://astro.build/config
export default defineConfig({
  output: 'server',
  adapter: node({ mode: 'standalone' }),
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
    // Pre-empaquetar dnd-kit al arrancar: si Vite lo descubre en caliente
    // recarga y puede acabar con dos copias de React ("Invalid hook call").
    optimizeDeps: {
      include: ['@dnd-kit/core'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
    },
  },
});
