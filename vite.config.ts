
  import { defineConfig } from 'vite';
  import react from '@vitejs/plugin-react-swc';
  import path from 'path';

  export default defineConfig({
    plugins: [react()],
    optimizeDeps: {
      include: ['@gradio/client'],
      force: true
    },
    esbuild: {
      target: 'es2020'
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
        'figma:asset/9f1976fbdbe80c97c8cc08c6d3d8369c5f25c2c8.png': path.resolve(__dirname, './src/assets/9f1976fbdbe80c97c8cc08c6d3d8369c5f25c2c8.png'),
        'figma:asset/69a1e97092dcf6bc71c800c227142a370b11ceb1.png': path.resolve(__dirname, './src/assets/69a1e97092dcf6bc71c800c227142a370b11ceb1.png'),
      },
    },
    build: {
      target: 'es2020',
      outDir: 'build',
      assetsDir: 'assets',
      sourcemap: false,
      minify: 'esbuild',
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ['react', 'react-dom'],
            ui: ['@radix-ui/react-dialog', '@radix-ui/react-select', '@radix-ui/react-tabs'],
            charts: ['recharts'],
            utils: ['clsx', 'tailwind-merge', 'class-variance-authority']
          }
        }
      },
      chunkSizeWarningLimit: 1000
    },
    server: {
      port: 3000,
      open: true,
    },
  });