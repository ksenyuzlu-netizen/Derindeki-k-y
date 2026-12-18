// Bölümü baştan sona oynayan bot. Test için ve ?bot=1 ile tarayıcıda.
// Görevini o anki dünyadan seçer; böylece herhangi bir kayıt noktasından da devam eder.
// Düşman odasında ileriye bakar: dünyayı kopyalar, planı dener, fark edilmiyorsa uygular.

import { adim, dunyaKopyala, bosMu } from './dunya.js';
import { rastgele } from './rastgele.js';
import { ADIM } from './sabitler.js';

const KOS = 1;
const YURU = 0.55;
const SESSIZ = 0.3;

const DURAKLAR = [
  { x: 88, z: 0.9, sak: 0 },
  { x: 96, z: 0.9, sak: 1 },
  { x: 102.65, z: -0.3, kol: true },
];

export function botKur(tohum = 1) {
  const b = {
    r: rastgele(tohum),
    tepki: 0,
    sonGorev: null,
    faz: null,
    oncekiZipla: false,
    plan: null,
    planBekle: 0,
    deneme: 0,
  };
  return { b, girdi: (d) => botGirdi(b, d) };
}

function bosGirdi() {
  return { x: 0, y: 0, zipla: false, tut: false, can: false };
}

function zYonu(p, hedefZ) {
  const f = p.z - hedefZ;
  if (Math.abs(f) < 0.06) return 0;
  return Math.max(-1, Math.min(1, f * 3));
}

function zipla(b, g) {
  g.zipla = !b.oncekiZipla;
}

function gorevSec(d) {
  const p = d.oyuncu;
  const s = d.sandiklar[0];
  const { x, y } = p;
  if (p.durum === 'tutunma') return 'tirman';
  if (p.durum === 'tirmanma' || p.durum === 'sendeleme') return 'bekle';
  if (y > -0.3 && y < 0.5 && x < 23.4) return 'kos';
  if (y > -0.3 && y < 0.5 && x < 24.1) return 'blokA';
  if (y >= 1.0 && y < 2 && x >= 23.5 && x < 40.3) return 'kiris';
  if (y > -0.3 && y < 1.0 && x >= 40 && x < 50.2) return s.x1 < 49.4 ? 'sandikIt' : 'sandikCik';
  if (y >= 2.4 && x < 62.5) return 'ust';
  if (y > -0.3 && x >= 62 && x <= 82) return 'catal';
  if (y <= -1.3 && y > -4.4 && x < 79) return 'asagi';
  if (y <= -4.4 && !d.kol.cekildi) return 'gizlen';
  if (y <= -3) return 'kovala';
  return 'kos';
}

function botGirdi(b, d) {
  const g = bosGirdi();
  const p = d.oyuncu;
  if (d.olum || d.bitti) { b.plan = null; b.faz = null; b.oncekiZipla = false; return g; }
  const gorev = gorevSec(d);
  if (gorev !== b.sonGorev) {
    b.sonGorev = gorev;
    b.faz = null;
    if (p.yer && p.durum === 'serbest' && gorev !== 'kovala') b.tepki = Math.floor(b.r() * 10);
  }
  if (b.tepki > 0) { b.tepki--; b.oncekiZipla = false; return g; }
  GOREVLER[gorev](d, b, g);
  b.oncekiZipla = g.zipla;
  return g;
}

const GOREVLER = {
  bekle() {},

  kos(d, b, g) {
    g.x = KOS;
    g.y = zYonu(d.oyuncu, 0);
  },

  tirman(d, b, g) {
    g.y = 1;
  },

  blokA(d, b, g) {
    const p = d.oyuncu;
    g.x = YURU;
    if (p.yer && p.x >= 23.6) zipla(b, g);
  },

  kiris(d, b, g) {
    const p = d.oyuncu;
    g.x = KOS;
    if (p.yer && p.y > 1.5 && p.x >= 28.85 && p.x < 29.3) zipla(b, g);
  },

  sandikIt(d, b, g) {
    const p = d.oyuncu;
    const s = d.sandiklar[0];
    const sz = (s.z0 + s.z1) / 2;
    if (p.itilen >= 0) { g.tut = true; g.x = KOS; return; }
    // sandığın solundaysa iter, sağındaysa sağa çeker
    const solda = p.x < (s.x0 + s.x1) / 2;
    const hedef = solda ? s.x0 - 0.25 : s.x1 + 0.25;
    if (Math.abs(p.z - sz) > 0.3) {
      // önce sandığın yanına geç, sonra hizaya gir (sandığa takılmasın)
      const hx = solda ? s.x0 - 0.32 : s.x1 + 0.32;
      if (Math.abs(p.x - hx) > 0.05) g.x = Math.sign(hx - p.x) * (Math.abs(hx - p.x) > 0.6 ? YURU : SESSIZ);
      else g.y = zYonu(p, sz);
      return;
    }
    g.y = zYonu(p, sz);
    const fark = hedef - p.x;
    if (Math.abs(fark) > 0.06) g.x = Math.sign(fark) * (Math.abs(fark) > 0.6 ? YURU : SESSIZ);
    else { g.tut = true; g.x = SESSIZ; }
  },

  sandikCik(d, b, g) {
    const p = d.oyuncu;
    const s = d.sandiklar[0];
    const sz = (s.z0 + s.z1) / 2;
    if (p.itilen >= 0) return; // tut bırakıldı
    if (p.y > 0.6) { // sandığın üstünde
      g.x = YURU;
      g.y = 0;
      if (p.yer && p.x >= s.x1 - 0.35) zipla(b, g);
      return;
    }
    if (b.faz === null && p.x > s.x0 - 0.3) b.faz = 'dolas';
    if (b.faz === 'dolas') {
      // sandığın sağında kaldıysa önünden (derinlikte) dolaş
      if (p.x > s.x0 - 1.0) {
        g.y = zYonu(p, 1.1);
        if (Math.abs(p.z - 1.1) < 0.2) g.x = -YURU;
        return;
      }
      b.faz = 'geri';
    }
    if (b.faz !== 'atla') {
      g.y = zYonu(p, sz);
      if (p.x > s.x0 - 0.95) g.x = -YURU;
      else if (Math.abs(p.z - sz) < 0.1) b.faz = 'atla';
      return;
    }
    g.x = YURU;
    g.y = zYonu(p, sz);
    if (p.yer && p.x >= s.x0 - 0.6) zipla(b, g);
  },

  ust(d, b, g) {
    g.x = KOS;
  },

  catal(d, b, g) {
    const p = d.oyuncu;
    const c = d.can;
    if (p.y > 0.6 || p.x < 66.6) { g.x = YURU; g.y = p.y > 0.6 ? 0 : zYonu(p, 0); return; }
    const cevap = c.sonCevap && c.sonCevap.hedefX > 70 && c.sonCevap.hedefX < 80 ? c.sonCevap : null;
    if (cevap) {
      g.x = cevap.hedefX > p.x ? YURU : -YURU;
      g.y = zYonu(p, 0);
      return;
    }
    if (c.cevap) return; // cevabı bekle
    if (c.bezli) { g.can = true; return; } // 0,5 sn basılı: bezi aç
    if (!d.onceki.can && b.faz !== 'calindi') { g.can = true; b.faz = 'calindi'; return; } // dokun: çal
    if (b.faz === 'calindi' && d.onceki.can) return; // bırak
    b.faz = null;
  },

  asagi(d, b, g) {
    const p = d.oyuncu;
    if (!d.can.bezli) { g.can = true; return; }
    if (d.onceki.can) return;
    g.x = YURU;
    g.y = zYonu(p, 0);
  },

  gizlen(d, b, g) {
    const p = d.oyuncu;
    if (p.x < 79.4 && !b.plan) { g.x = YURU; g.y = zYonu(p, 0); return; }
    if (b.plan) {
      const sonuc = planGirdi(d, b.plan);
      if (sonuc.vardi) b.plan = null;
      else { Object.assign(g, sonuc.g); return; }
    }
    if (b.planBekle > 0) { b.planBekle--; return; }
    const durak = DURAKLAR.find((w) => w.x > p.x + 0.6) || DURAKLAR[DURAKLAR.length - 1];
    for (const hiz of [KOS, YURU, SESSIZ]) {
      const plan = { durak, hiz };
      b.deneme++;
      if (planDene(d, plan)) { b.plan = plan; Object.assign(g, planGirdi(d, plan).g); return; }
    }
    b.planBekle = 15 + Math.floor(b.r() * 10);
  },

  kovala(d, b, g) {
    const p = d.oyuncu;
    g.x = KOS;
    g.y = zYonu(p, 0);
    if (!p.yer || p.egik) return;
    const on = p.x + 0.25;
    let atla = false;
    for (const s of d.bolum.katilar) {
      if (s.gorunmez) continue;
      const ara = s.x0 - on;
      const yuk = s.y1 - p.y;
      if (s.tur === 'engel' && ara >= 0.42 && ara <= 0.6) atla = true; // alçak engelin üstünden
      if (yuk > 0.7 && yuk < 1.4 && ara >= 0 && ara <= 0.2) atla = true; // sete tutunmak için
    }
    // önde çukur varsa atla (alçak bir inişse yürüyerek in)
    const ileri = { x0: p.x + 0.35, x1: p.x + 0.45, y0: p.y - 2, y1: p.y - 0.02, z0: p.z - 0.1, z1: p.z + 0.1 };
    if (bosMu(d, ileri)) atla = true;
    if (atla) zipla(b, g);
  },
};

// Plan: durağa belirli hızla git; vardıysa (saklandıysa ya da kolu çektiyse) biter.
function planGirdi(d, plan) {
  const p = d.oyuncu;
  const w = plan.durak;
  const g = bosGirdi();
  if (w.kol && d.kol.cekildi) return { vardi: true, g };
  if (!w.kol && p.saklaniyor && p.saklanma === w.sak && Math.abs(p.x - w.x) < 0.35 && Math.abs(p.vx) < 0.05) return { vardi: true, g };
  const dx = w.x - p.x;
  if (Math.abs(dx) > 0.05) {
    const hiz = Math.abs(dx) < 0.6 ? Math.min(SESSIZ, plan.hiz) : plan.hiz;
    g.x = Math.sign(dx) * hiz;
  }
  g.y = zYonu(p, w.z);
  if (w.kol && Math.abs(p.x - w.x) < 0.1) g.tut = !d.onceki.tut;
  return { vardi: false, g };
}

function planDene(d, plan) {
  const k = dunyaKopyala(d);
  const sinir = Math.round(14 / ADIM);
  for (let i = 0; i < sinir; i++) {
    const s = planGirdi(k, plan);
    if (s.vardi) {
      // vardıktan sonra 1 sn daha güvenli mi?
      for (let j = 0; j < 60 && !plan.durak.kol; j++) {
        adim(k, bosGirdi());
        if (k.olum || k.dusman.durum !== 'devriye') return false;
      }
      return true;
    }
    adim(k, s.g);
    if (k.olum) return false;
    if (!plan.durak.kol && k.dusman.durum !== 'devriye') return false;
    if (plan.durak.kol && !k.kol.cekildi && k.dusman.durum !== 'devriye') return false;
  }
  return false;
}
