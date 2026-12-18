// Testler için küçük statik sunucu (depo kökünü sunar).
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const kok = join(dirname(fileURLToPath(import.meta.url)), '..');
const TUR = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.css': 'text/css' };

export function sunucuAc() {
  return new Promise((coz) => {
    const s = http.createServer(async (istek, yanit) => {
      try {
        const yol = decodeURIComponent(new URL(istek.url, 'http://x').pathname);
        const dosya = normalize(join(kok, yol.endsWith('/') ? yol + 'index.html' : yol));
        if (!dosya.startsWith(kok)) throw new Error('dışarı');
        const icerik = await readFile(dosya);
        yanit.writeHead(200, { 'content-type': TUR[extname(dosya)] || 'application/octet-stream', 'cache-control': 'no-store' });
        yanit.end(icerik);
      } catch {
        yanit.writeHead(404);
        yanit.end('yok');
      }
    });
    s.listen(0, '127.0.0.1', () => coz({ adres: `http://127.0.0.1:${s.address().port}/`, kapat: () => s.close() }));
  });
}
