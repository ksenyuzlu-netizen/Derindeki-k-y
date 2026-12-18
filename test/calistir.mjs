// Bütün testleri çalıştırır: node test/calistir.mjs [ad-parçası]
// Önce Node testleri (simülasyon), sonra tarayıcı testi (Chromium, Playwright).
import { readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const klasor = dirname(fileURLToPath(import.meta.url));
const suzgec = process.argv[2] || '';
const dosyalar = readdirSync(klasor).filter((f) => f.endsWith('.test.mjs') && f.includes(suzgec)).sort((a, b) => (a.startsWith('tarayici') ? 1 : 0) - (b.startsWith('tarayici') ? 1 : 0) || a.localeCompare(b));

let basarisiz = 0;
for (const f of dosyalar) {
  const m = await import(pathToFileURL(join(klasor, f)).href);
  const t0 = Date.now();
  try {
    await m.calistir((s) => console.log(`  ${s}`));
    console.log(`GEÇTİ  ${m.ad} (${((Date.now() - t0) / 1000).toFixed(1)} sn)`);
  } catch (e) {
    basarisiz++;
    console.log(`KALDI  ${m.ad}: ${e.testHatasi ? e.message : e.stack}`);
  }
}
console.log(basarisiz ? `\n${basarisiz} test kaldı` : '\nBütün testler geçti');
process.exit(basarisiz ? 1 : 0);
