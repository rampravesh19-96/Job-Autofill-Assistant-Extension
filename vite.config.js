import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteStaticCopy } from 'vite-plugin-static-copy';
var rootDir = dirname(fileURLToPath(import.meta.url));
export default defineConfig({
    plugins: [
        react(),
        viteStaticCopy({
            targets: [{ src: 'manifest.json', dest: '.' }],
        }),
    ],
    build: {
        outDir: 'dist',
        emptyOutDir: true,
        rollupOptions: {
            input: {
                app: resolve(rootDir, 'index.html'),
                serviceWorker: resolve(rootDir, 'src/background/serviceWorker.ts'),
                autofill: resolve(rootDir, 'src/content/autofill.ts'),
            },
            output: {
                entryFileNames: function (chunkInfo) {
                    if (chunkInfo.name === 'serviceWorker') {
                        return 'background/serviceWorker.js';
                    }
                    if (chunkInfo.name === 'autofill') {
                        return 'content/autofill.js';
                    }
                    return 'assets/[name].js';
                },
                chunkFileNames: 'assets/[name]-[hash].js',
                assetFileNames: 'assets/[name]-[hash][extname]',
            },
        },
    },
});
