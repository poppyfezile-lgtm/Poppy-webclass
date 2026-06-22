import { resolve } from 'path'
import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        about: resolve(__dirname, 'about.html'),
        offer: resolve(__dirname, 'offer.html'),
        proof: resolve(__dirname, 'proof.html'),
        contact: resolve(__dirname, 'contact.html'),
      },
    },
  },
})
