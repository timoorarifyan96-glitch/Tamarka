import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

function pwaFilesPlugin() {
  const logoUrl = 'https://' + 'i.ibb.co/LdDtN0h/image-95361c46-resized.png';
  const siteUrl = 'https://' + 'tamarka-afghanistan-ddbb.bolt.host';

  const manifest = JSON.stringify({
    name: 'تامارکا - بازار آنلاین افغانستان',
    short_name: 'تامارکا',
    description: 'پلتفرم خرید، فروش، ملکیت، موتر و خدمات در افغانستان',
    start_url: '/',
    display: 'standalone',
    background_color: '#061a40',
    theme_color: '#061a40',
    icons: [
      {
        src: logoUrl,
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any'
      },
      {
        src: logoUrl,
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any'
      }
    ]
  }, null, 2);

  const assetlinks = JSON.stringify([
    {
      relation: ['delegate_permission/common.handle_all_urls'],
      target: {
        namespace: 'android_app',
        package_name: 'host.bolt.tamarka_afghanistan_ddbb.twa',
        sha256_cert_fingerprints: [
          '84:45:70:CA:42:65:3C:A6:20:D6:5A:61:0C:1D:D4:86:A5:02:BA:66:79:F3:89:D7:51:F6:45:B5:8C:0E:51:9C'
        ]
      }
    }
  ], null, 2);

  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://sitemaps.org">',
    '  <url>',
    `    <loc>${siteUrl}/</loc>`,
    '    <lastmod>2026-12-27</lastmod>',
    '    <changefreq>daily</changefreq>',
    '    <priority>1.0</priority>',
    '  </url>',
    '</urlset>'
  ].join('\n');

  const robots = [
    'User-agent: *',
    'Allow: /',
    `Sitemap: ${siteUrl}/sitemap.xml`
  ].join('\n');

  const sw = `
self.addEventListener('fetch', (e) => {
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});`;

  return {
    name: 'pwa-files',
    configureServer(server: any) {
      server.middlewares.use((req: any, res: any, next: any) => {
        if (req.url === '/manifest.json') {
          res.setHeader('Content-Type', 'application/json');
          res.end(manifest);
          return;
        }
        if (req.url === '/.well-known/assetlinks.json') {
          res.setHeader('Content-Type', 'application/json');
          res.end(assetlinks);
          return;
        }
        if (req.url === '/sitemap.xml') {
          res.setHeader('Content-Type', 'application/xml');
          res.end(sitemap);
          return;
        }
        if (req.url === '/robots.txt') {
          res.setHeader('Content-Type', 'text/plain');
          res.end(robots);
          return;
        }
        if (req.url === '/sw.js') {
          res.setHeader('Content-Type', 'application/javascript');
          res.end(sw);
          return;
        }
        next();
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'manifest.json', source: manifest });
      this.emitFile({ type: 'asset', fileName: '.well-known/assetlinks.json', source: assetlinks });
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap });
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots });
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: sw });
    }
  };
}

export default defineConfig({
  plugins: [react(), pwaFilesPlugin()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});

