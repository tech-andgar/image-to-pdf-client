import { readFileSync } from 'node:fs';
import { vite as millionLint } from '@million/lint';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import {
  APP_DESCRIPTION,
  APP_NAME,
  APP_SHORT_NAME,
} from './src/config/app.config.ts';

// Rewrite the mupdf-wasm.js asset URL at build time so the WASM is fetched
// from public/wasm/ (stable base-relative path) instead of dist/assets/
// (absolute path that breaks GitHub Pages sub-directory deployments).
// The WASM file is pre-copied to public/wasm/ by postinstall.
function mupdfWasmPublicPlugin(base: string): Plugin {
  const wasmUrl = `${base}wasm/mupdf-wasm.wasm`.replace('//', '/');
  return {
    name: 'mupdf-wasm-public',
    enforce: 'pre',
    transform(code, id) {
      if (id.includes('mupdf-wasm.js') && code.includes('mupdf-wasm.wasm')) {
        return code.replace(
          /new URL\(["']mupdf-wasm\.wasm["'],\s*import\.meta\.url\)(?:\.href)?/g,
          JSON.stringify(wasmUrl),
        );
      }
    },
  };
}

function htmlAppMetaPlugin(): Plugin {
  return {
    name: 'html-app-meta',
    transformIndexHtml(html) {
      const gaId = process.env.VITE_GA_ID ?? '';
      const gaBlock = gaId
        ? `<script defer src="https://www.googletagmanager.com/gtag/js?id=${gaId}"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      window.gtag = gtag;
      gtag('consent', 'default', {
        analytics_storage: 'denied',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
        wait_for_update: 500
      });
      gtag('js', new Date());
      gtag('config', '${gaId}', {
        anonymize_ip: true,
        allow_google_signals: false,
        allow_ad_personalization_signals: false
      });
    </script>`
        : '<!-- GA disabled (no VITE_GA_ID) -->';
      return html
        .replaceAll('__APP_NAME__', APP_NAME)
        .replaceAll('__APP_DESCRIPTION__', APP_DESCRIPTION)
        .replaceAll('__GA_BLOCK__', gaBlock);
    },
  };
}

const { version } = JSON.parse(readFileSync('./package.json', 'utf-8')) as {
  version: string;
};

export default defineConfig({
  base: process.env.GITHUB_PAGES ? '/image-to-pdf-client-public/' : '/',
  define: {
    __APP_VERSION__: JSON.stringify(version),
  },
  plugins: [
    ...(process.env.NODE_ENV !== 'production' ? [millionLint({ filter: { include: 'src/**/*.{tsx,jsx}' } })] : []),
    mupdfWasmPublicPlugin(
      process.env.GITHUB_PAGES ? '/image-to-pdf-client-public/' : '/',
    ),
    htmlAppMetaPlugin(),
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      devOptions: {
        enabled: false,
      },
      includeAssets: ['icon.svg'],
      manifest: {
        name: APP_NAME,
        short_name: APP_SHORT_NAME,
        description: APP_DESCRIPTION,
        start_url: process.env.GITHUB_PAGES
          ? '/image-to-pdf-client-public/'
          : '/',
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#4F46E5',
        lang: 'es',
        scope: process.env.GITHUB_PAGES ? '/image-to-pdf-client-public/' : '/',
        icons: [
          {
            src: process.env.GITHUB_PAGES
              ? '/image-to-pdf-client-public/icon-48.svg'
              : '/icon-48.svg',
            sizes: '48x48',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
          {
            src: process.env.GITHUB_PAGES
              ? '/image-to-pdf-client-public/icon-72.svg'
              : '/icon-72.svg',
            sizes: '72x72',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
          {
            src: process.env.GITHUB_PAGES
              ? '/image-to-pdf-client-public/icon-96.svg'
              : '/icon-96.svg',
            sizes: '96x96',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
          {
            src: process.env.GITHUB_PAGES
              ? '/image-to-pdf-client-public/icon.svg'
              : '/icon.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        globIgnores: [
          'wasm/**',
          'iccs/**',
          'cmaps/**',
          'standard_fonts/**',
          // Large lazy chunks — runtimeCaching (CacheFirst) handles these on first use,
          // so excluding them from precache cuts initial SW install by ~900 KB.
          'assets/pdf-*.js',
          'assets/mupdf-*.js',
          'assets/streams-polyfill-*.js',
        ],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024, // 3 MiB
        // Optimize cache strategies for better performance
        runtimeCaching: [
          {
            urlPattern: /\.js$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'js-assets-cache',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
              },
            },
          },
          {
            urlPattern: /\.css$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'css-assets-cache',
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
              },
            },
          },
          {
            urlPattern: /\.(png|jpg|jpeg|svg|gif|ico|webp)$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'image-assets-cache',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year for images
              },
            },
          },
          {
            urlPattern: /\.(woff2?|ttf|eot)$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'font-assets-cache',
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year for fonts
              },
            },
          },
          {
            urlPattern: /\.wasm$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'wasm-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year — wasm files are content-addressed
              },
            },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': '/src',
    },
  },
  optimizeDeps: {
    exclude: ['mupdf'],
  },
  server: {
    allowedHosts: true,
  },
  build: {
    rollupOptions: {
      checks: {
        bundlerTimings: false,
      },
      onwarn(warning, warn) {
        // mupdf imports node:fs / module for its Node.js path; it uses WASM in
        // the browser so these externalisations are harmless.
        if (
          warning.message?.includes(
            'has been externalized for browser compatibility',
          ) &&
          warning.message?.includes('mupdf')
        ) {
          return;
        }
        warn(warning);
      },
      treeshake: {
        moduleSideEffects: false,
        propertyReadSideEffects: false,
      },
      output: {
        manualChunks: (id) => {
          // Separate pdf-lib and compression libraries
          if (id.includes('pdf-lib')) {
            return 'pdf';
          }
          if (id.includes('node_modules/mupdf')) {
            return undefined; // keep as separate dynamic chunk — wasm must not load at startup
          }
          if (id.includes('pdfjs-dist')) {
            return undefined; // let rolldown split naturally — don't force into vendor-libs
          }
          if (id.includes('web-streams-polyfill')) {
            return 'streams-polyfill';
          }
          if (id.includes('@dnd-kit')) {
            return undefined; // keep as separate dynamic chunk — only loads when images uploaded
          }
          // React core
          if (id.includes('react')) {
            return 'react';
          }
          // Radix UI components (used by shadcn/ui)
          if (id.includes('@radix-ui')) {
            return 'radix';
          }
          // Lucide icons
          if (id.includes('lucide-react')) {
            return 'icons';
          }
          // Tailwind utilities
          if (
            id.includes('tailwind-merge') ||
            id.includes('class-variance-authority')
          ) {
            return 'tailwind-utils';
          }
          // Other node modules
          if (id.includes('node_modules')) {
            return 'vendor-libs';
          }
        },
      },
    },
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
        pure_funcs: ['console.log', 'console.info', 'console.debug'],
      },
      mangle: {
        safari10: true,
      },
    },
    chunkSizeWarningLimit: 1000,
    sourcemap: false, // Disable sourcemaps for better minification
  },
});
