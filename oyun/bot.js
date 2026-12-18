// Bölümü baştan sona oynayan bot. Test için ve ?bot=1 ile tarayıcıda.
// Görevini o anki dünyadan (oda, yükseklik, sandık/kol/kapak durumu) seçer; böylece herhangi bir
// kayıt noktasından ve rastgele oyundan sonra da devam eder.
// Taş odasında ileriye bakar: dünyayı kopyalar, planı dener, dev sakin kalıyorsa uygular.

import { adim, dunyaKopyala, bosMu } from './dunya.js';
import { rastgele } from './rastgele.js';
import { ADIM } from './sabitler.js';

const KOS = 1;
const YURU = 0.55;
const SESSIZ = 0.3;

const SAKIN = new Set(['bekle', 'devriye', 'nobet', 'nobeteGit']);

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
    caldi: false,
    canFaz: null,
    havaYon: 0,
  };
  return { b, girdi: (d) => botGirdi(b, d) };
}

function bosGirdi() {
  return { x: 0, y: 0, zipla: false, tut: false, can: false };
}

function zipla(b, g) {
  g.zipla = !b.oncekiZipla;
}

// Serbest zeminde bir noktaya yürü. Çubuk: x sağa, y yukarı = derine (−z). Varınca true.
function git(g, p, hx, hz, hiz, pay = 0.06) {
  const dx = hx - p.x;
  const dz = hz - p.z;
  const uz = Math.hypot(dx, dz);
  if (uz < pay) return true;
  const h = uz < 0.5 ? Math.min(hiz, SESSIZ) : hiz;
  g.x = (dx / uz) * h;
  g.y = (-dz / uz) * h;
  return false;
}

const SANDIK1 = 0;
const SANDIK2 = 1;

function gorevSec(d) {
  const p = d.oyuncu;
  const oda = p.oda;
  if (p.durum === 'tutunma') return 'tirman';
  if (p.durum === 'tirmanma' || p.durum === 'sendeleme') return 'bekle';
  if (!p.yer) return 'hava';
  if (oda === 'O1') return 'o1';
  if (oda === 'O2') return 'o2';
  if (oda === 'O4') return p.y > 3 ? 'o4ust' : 'o4alt';
  if (oda === 'O3') return d.kovalamaca ? 'kovala' : 'gizlen'; // kovalamacada O3'e dönen savaktan yine çıkar
  if (oda === 'O5') return d.kollar.SAVAK ? 'gizlen' : 'o5';
  if (oda === 'O6') return 'kovala';
  return 'bekle';
}

function botGirdi(b, d) {
  const g = bosGirdi();
  const p = d.oyuncu;
  if (d.olum || d.bitti) { b.plan = null; b.faz = null; b.canFaz = null; b.oncekiZipla = false; return g; }
  const gorev = gorevSec(d);
  if (gorev !== b.sonGorev) {
    b.sonGorev = gorev;
    b.faz = null;
    if (gorev !== 'hava') b.plan = null;
    if (p.yer && p.durum === 'serbest' && gorev !== 'kovala' && gorev !== 'gizlen') b.tepki = Math.floor(b.r() * 10);
  }
  if (b.tepki > 0) { b.tepki--; b.oncekiZipla = false; return g; }
  GOREVLER[gorev](d, b, g);
  if (p.yer) b.havaYon = Math.abs(g.x) > 0.2 ? Math.sign(g.x) : 0;
  b.oncekiZipla = g.zipla;
  return g;
}

const GOREVLER = {
  bekle() {},

  tirman(d, b, g) { g.y = 1; },

  // havada: x yönünü koru (tutunmak için kenara doğru it)
  hava(d, b, g) {
    const p = d.oyuncu;
    if (b.havaYon) g.x = b.havaYon * (Math.abs(p.vx) > 2 ? KOS : YURU);
  },

  // Arkın kıyısı: set A'ya tutun, setten in, D1'in önündeki sandığı it, D1'den derine gir
  o1(d, b, g) {
    const p = d.oyuncu;
    const s = d.sandiklar[SANDIK1];
    if (p.x < 12.2 && p.y < 0.3) {
      // set A: yüzüne yürü, dayanınca zıpla (tutunma)
      // çamurda taşlara (z 1,05–1,35) çarpmamak için kuru izde (z ≤ 0,84) yürü
      if (p.x < 10.4 && Math.abs(p.z - 0.8) > 0.04) {
        // taşların arkasındaysa (z > 1,05) önce taşın yanından geç
        const tas = p.z > 1.05 && d.bolum.katilar.find((k) => k.tur === 'basamak' && k.z0 >= 1 && p.x > k.x0 - 0.3 && p.x < k.x1 + 0.3);
        if (tas) { git(g, p, p.x - tas.x0 < tas.x1 - p.x ? tas.x0 - 0.35 : tas.x1 + 0.35, p.z, YURU, 0.03); return; }
        git(g, p, p.x, 0.8, YURU, 0.02);
        return;
      }
      if (p.x < 11.6) { git(g, p, 11.74, p.x < 10.4 ? 0.8 : Math.max(-2.5, Math.min(3.5, p.z)), KOS, 0.02); return; }
      g.x = YURU;
      if (p.x >= 11.7) zipla(b, g);
      return;
    }
    if (p.y > 0.3 && p.x < 16.3) { g.x = YURU; return; } // setin üstü: sağa yürü, in
    if (p.zemin && p.zemin.agir !== undefined) { g.x = YURU; g.y = -0.6; return; } // sandık üstündeyse in
    // D1 açık mı?
    const gecis = d1Gecis(s);
    if (gecis !== null) {
      if (Math.abs(p.x - gecis) > 0.04) {
        if (p.z < -1.95) { git(g, p, p.x, -1.8, YURU, 0.05); return; } // önce sandığın önüne çık
        git(g, p, gecis, -1.8, YURU, 0.03);
        return;
      }
      g.y = YURU; // derine
      g.x = (gecis - p.x) * 3;
      return;
    }
    // sandığı it: arkasında (solunda) duruyorsa sağa, yoksa sağından sola
    const sz = (s.z0 + s.z1) / 2;
    if (p.itilen === SANDIK1) { g.tut = true; g.x = p.itmeYon * YURU; return; } // geçiş açılınca d1Gecis bırakır
    if (p.x < s.x0 && Math.abs(p.z - sz) < (s.z1 - s.z0) / 2 - 0.05) {
      const sx = s.x0 - 0.3;
      if (Math.abs(p.x - sx) > 0.03) { git(g, p, sx, p.z, SESSIZ, 0.02); return; }
      g.tut = true;
      g.x = SESSIZ;
      return;
    }
    const hx = s.x1 + 0.3;
    if (Math.abs(p.z - sz) > 0.1 || Math.abs(p.x - hx) > 0.03) {
      if (p.x < s.x1 + 0.24 && p.z < s.z1 + 0.25) { git(g, p, p.x, s.z1 + 0.45, YURU, 0.05); return; } // önce öne çık
      if (Math.abs(p.x - hx) > 0.03) { git(g, p, hx, Math.max(p.z, s.z1 + 0.45), YURU, 0.02); return; }
      git(g, p, hx, sz, SESSIZ, 0.03);
      return;
    }
    g.tut = true;
    g.x = -SESSIZ;
  },

  // Un ambarı
  o2(d, b, g) {
    const p = d.oyuncu;
    const s = d.sandiklar[SANDIK2];
    const d2 = d.kapilar.find((k) => k.id === 'D2');
    if (p.y < 0.3 && d2.acilma >= 1) {
      // açılan ark kapağına, eğilerek O3'e (rafın arkasındaysa önce sandığın sağından dolaş: raf-sandık köşesine sıkışmasın)
      if (p.z < -9.4 && p.x < s.x1 + 0.3) { git(g, p, s.x1 + 0.4, -10.1, YURU, 0.08); return; }
      if (Math.abs(p.z + 5.4) > 0.1 || p.x < 20.4) { git(g, p, 20.6, -5.4, YURU, 0.08); return; }
      g.x = YURU;
      g.y = Math.max(-1, Math.min(1, (p.z + 5.4) * 3));
      return;
    }
    if (p.y > 3.5) {
      // asma kat: yüksek arka kapıya (DA), derine
      if (p.x > 6.0 || p.z > -10.4) { git(g, p, 5.7, -10.6, YURU); return; }
      g.y = YURU;
      g.x = (5.7 - p.x) * 2;
      return;
    }
    if (p.y > 2.3) {
      // RAF-A üstü: sola, asma kat kenarına dayanınca zıpla
      g.x = -YURU;
      if (p.x <= 13.3 && !p.egik) zipla(b, g);
      return;
    }
    if (p.zemin && p.zemin === s) {
      // sandık üstü: sola yürü, rafa zıpla
      if (s.x0 > 17.06) { g.x = YURU; return; } // yanlış yerdeyse in
      g.x = -YURU;
      if (p.x <= 17.45) zipla(b, g);
      return;
    }
    if (p.itilen === SANDIK2) {
      // sandığı sola çek; yerine gelince bırak
      if (s.x0 > 17.05) { g.tut = true; g.x = -YURU; }
      return;
    }
    if (s.x0 > 17.05) {
      // sandığın soluna geç (ön şeritten), derinliğine hizalan, tut
      const hx = s.x0 - 0.3;
      if (p.z > -8.3 && Math.abs(p.x - hx) > 0.03) { git(g, p, hx, -6.5, YURU, 0.02); return; }
      if (Math.abs(p.x - hx) > 0.03 || Math.abs(p.z + 9) > 0.06) { git(g, p, hx, -9, SESSIZ, 0.02); return; }
      g.tut = true;
      g.x = -SESSIZ;
      return;
    }
    // sandık yerinde: sağına dolaş, üstüne zıpla
    const hx = s.x1 + 0.3;
    const sagda = p.x >= s.x1 + 0.24;
    if (!sagda || Math.abs(p.z + 9) > 0.06) {
      if (!sagda && p.z < -9.4) { git(g, p, hx, -10.2, YURU, 0.05); return; } // rafın arkasındaysa arkadan dolaş
      if (!sagda && p.z < s.z1 + 0.25) { git(g, p, p.x, s.z1 + 0.45, YURU, 0.05); return; } // önce öne çık
      if (Math.abs(p.x - hx) > 0.03) { git(g, p, hx, Math.max(p.z, s.z1 + 0.45), YURU, 0.02); return; }
      git(g, p, hx, -9, SESSIZ, 0.04);
      return;
    }
    g.x = -YURU;
    if (p.x <= s.x1 + 0.28) zipla(b, g);
  },

  // Çark kuyusu, üst kat: sahanlıkta hatta hizalan, oluk ve kirişten sağa
  o4ust(d, b, g) {
    const p = d.oyuncu;
    if (p.x < 6.5 && Math.abs(p.z + 11.9) > 0.06) { git(g, p, Math.max(p.x, 5.2), -11.9, YURU, 0.05); return; }
    g.x = YURU;
  },

  // Çark kuyusu, alt sahanlık: su kolu, sonra D3'ten O2'ye
  o4alt(d, b, g) {
    const p = d.oyuncu;
    if (!d.kollar.SU) {
      if (!git(g, p, 20.8, -16.3, YURU, 0.1)) return;
      g.tut = !d.onceki.tut;
      return;
    }
    if (Math.abs(p.x - 20.2) > 0.1 || p.z < -12.2) { git(g, p, 20.2, -12.0, YURU, 0.08); return; }
    g.y = -YURU; // kameraya doğru: D3'ten düş
  },

  // Çark odası: sekiye tutun, savak kolunu çek
  o5(d, b, g) {
    const p = d.oyuncu;
    if (p.y > 1.3) {
      if (!git(g, p, 40.6, 0, YURU, 0.1)) return;
      g.tut = !d.onceki.tut;
      return;
    }
    if (p.x < 37.6 || Math.abs(p.z) > 0.15) { git(g, p, 37.75, 0, YURU, 0.08); return; }
    g.x = YURU;
    if (p.x >= 37.9) zipla(b, g);
  },

  // Taş odası (ve kol çekildikten sonra O5'ten dönüş): planlı geçiş
  gizlen(d, b, g) {
    const p = d.oyuncu;
    // seki üstündeyse önce in
    if (p.oda === 'O5' && p.y > 0.3) { g.x = -YURU; return; }
    // çan: taş dönerken ark ağzında bir kez çal (cevap D5'i gösterir)
    if (!d.kollar.SAVAK && !b.caldi && !b.plan && p.saklaniyor && d.bolum.saklanmalar[p.saklanma].id === 'H0') {
      if (canDers(d, b, g)) return;
    }
    if (b.canFaz) { canDers(d, b, g); return; }
    if (b.plan) {
      const plan = b.plan;
      const s = planGirdi(d, plan);
      s.plan = plan;
      b.plan = null;
      if (!s.vardi) { b.plan = s.plan; Object.assign(g, s.g); return; }
      return; // durakta bir kare dur (çan dersi burada başlar)
    }
    if (b.planBekle > 0) { b.planBekle--; return; }
    const durak = siradakiDurak(d);
    for (const hiz of [KOS, YURU, SESSIZ]) {
      const plan = { durak, hiz, sira: 0 };
      b.deneme++;
      if (planDene(d, plan)) { b.plan = plan; Object.assign(g, planGirdi(d, plan).g); return; }
    }
    b.planBekle = 15 + Math.floor(b.r() * 10);
    // saklı değilse ve dev sakin değilse en yakın saklanma yerine kaç
    if (!p.saklaniyor && !SAKIN.has(d.dusman.durum) && p.oda === 'O3') {
      const h = enYakinSaklanma(d);
      b.plan = { durak: { tur: 'sakla', ...h, noktalar: saklanmaYolu(d, h.id) }, hiz: KOS, sira: 0 };
      b.planBekle = 0;
    }
  },

  // Kovalamaca: koş, kütük ve kalasın üstünden zıpla, çukuru aş, sete tutun, köşelerden dön
  kovala(d, b, g) {
    const p = d.oyuncu;
    if (p.oda === 'O3') { // geri dönmüş: önce savak hizasına, sonra savaktan derine
      if (p.x < 39.7) git(g, p, 40, -7.2, KOS, 0.1);
      else git(g, p, 40, -11.9, KOS, 0.05);
      return;
    }
    if (p.z < -11 && p.x < 61.7) { // K1: sağa
      g.x = KOS;
      g.y = Math.max(-1, Math.min(1, (p.z + 12.6) * 3));
    } else if (p.z < -1.1) { // K2: kameraya doğru
      git(g, p, 62, -0.8, KOS, 0.02);
      if (p.z > -1.6) { g.x = KOS; g.y = 0; }
    } else { // K3: sağa
      g.x = KOS;
      g.y = Math.max(-1, Math.min(1, (p.z + 0.8) * 3));
    }
    if (!p.yer || p.egik) return;
    if (Math.abs(g.x) < 0.5) return;
    const on = p.x + 0.25;
    let atla = false;
    for (const s of d.bolum.katilar) {
      if (s.gorunmez || p.z < s.z0 || p.z > s.z1) continue;
      const ara = s.x0 - on;
      const yuk = s.y1 - p.y;
      if (s.tur === 'engel' && ara >= 0.42 && ara <= 0.6) atla = true; // alçak engelin üstünden
      if (yuk > 0.7 && yuk < 1.4 && ara >= 0 && ara <= 0.02) atla = true; // sete dayanınca tutunmak için
    }
    // önde çukur varsa atla
    const ileri = { x0: p.x + 0.35, x1: p.x + 0.45, y0: p.y - 2, y1: p.y - 0.02, z0: p.z - 0.1, z1: p.z + 0.1 };
    if (bosMu(d, ileri)) atla = true;
    if (atla) zipla(b, g);
  },
};

// D1 geçilebilir mi: sandığın yanında 0,5 m'lik açıklık. Geçiş x'i ya da null.
function d1Gecis(s) {
  const sol = 17.85;
  const sag = 18.95;
  if (s.x1 + 0.3 <= sag) return Math.max(sol, s.x1 + 0.3);
  if (s.x0 - 0.3 >= sol) return Math.min(sag, s.x0 - 0.3);
  return null;
}

// Çan dersi: bezi aç (0,5 sn basılı), dokun (çal), cevabı bekle, bezi sar. Taş dönerken.
function canDers(d, b, g) {
  const c = d.can;
  const t = d.tas;
  if (!b.canFaz) {
    if (!(t.calisiyor && !t.durdu) || t.gicirdi) return false;
    b.canFaz = 'ac';
  }
  switch (b.canFaz) {
    case 'ac':
      // basılı kalmış tuş (bu basışta bez zaten değişti) önce bırakılır, yoksa yeni basış sayılmaz
      if (c.bezli) { g.can = !(d.onceki.can && c.degisti); return true; }
      if (d.onceki.can) return true; // bırak
      b.canFaz = 'cal';
      return true;
    case 'cal':
      if (!d.onceki.can) { g.can = true; b.canFaz = 'birak'; }
      return true;
    case 'birak':
      b.canFaz = 'bekle';
      return true;
    case 'bekle':
      if (c.cevap) return true;
      b.canFaz = 'sar';
      return true;
    case 'sar':
      if (!c.bezli) { g.can = !(d.onceki.can && c.degisti); return true; }
      if (d.onceki.can) return true;
      b.canFaz = null;
      b.caldi = true;
      return true;
    default:
      b.canFaz = null;
      return false;
  }
}

// ---------------------------------------------------------------- taş odası planları

function saklanmaYeri(d, id) {
  const s = d.bolum.saklanmalar.find((h) => h.id === id);
  const z = id === 'H2' ? -3.68 : id === 'H3' ? -3.9 : id === 'H1' ? -3.8 : (s.z0 + s.z1) / 2;
  return { id, i: d.bolum.saklanmalar.indexOf(s), x: (s.x0 + s.x1) / 2, z };
}

// Saklanma yerine giden yol: kemer (H0) yalnız O3 tarafındaki ağzından (x 24,4) girilir;
// ön şerit yerlerine (H1–H3) önce ön şeride (z ≥ −4,4) çıkılır.
// Kemerden (H0) çıkış: önce kemerin ortasına (z −5,4), sonra ağzına; köşegen gidince kemer duvarına takılır.
function arktanCik(p) {
  const n = [];
  if (Math.abs(p.z + 5.4) > 0.1) n.push({ x: p.x, z: -5.4 });
  n.push({ x: 24.85, z: -5.4 });
  return n;
}

function saklanmaYolu(d, id) {
  const p = d.oyuncu;
  const h = saklanmaYeri(d, id);
  const n = [];
  const arkta = p.x < 24.6 && p.z > -6.2 && p.z < -4.6;
  if (id === 'H0') {
    if (!arkta) {
      if (p.x < 24.85) n.push({ x: 24.85, z: p.z });
      n.push({ x: 24.85, z: -5.4 });
    }
    n.push({ x: 23.2, z: -5.4 });
    return n;
  }
  if (arkta) n.push(...arktanCik(p));
  if (arkta || p.z < -4.4) n.push({ x: Math.max(p.x, 24.85), z: h.z });
  n.push({ x: h.x, z: h.z });
  return n;
}

function enYakinSaklanma(d) {
  const p = d.oyuncu;
  let en = null;
  let enUz = Infinity;
  for (const id of ['H0', 'H1', 'H2', 'H3']) {
    const h = saklanmaYeri(d, id);
    const u = Math.hypot(h.x - p.x, h.z - p.z);
    if (u < enUz) { enUz = u; en = h; }
  }
  return en;
}

// Sıradaki durak ve oraya giden yol noktaları
function siradakiDurak(d) {
  const p = d.oyuncu;
  const noktalar = [];
  const arkta = p.x < 24.6 && p.z > -6.2 && p.z < -4.6;
  const burada = p.saklaniyor ? d.bolum.saklanmalar[p.saklanma].id : null; // saklandığı yer: tekrar hedef olmaz
  if (!d.kollar.SAVAK) {
    // ilk geçiş: H0 → H1 → D5 (O5)
    if (p.x < 22.9 && burada !== 'H0') return { tur: 'sakla', ...saklanmaYeri(d, 'H0'), noktalar: saklanmaYolu(d, 'H0') };
    if (p.x < 29.1 && burada !== 'H1') {
      if (arkta) noktalar.push(...arktanCik(p));
      noktalar.push({ x: Math.max(p.x, 24.85), z: -3.8 }, { x: 29.4, z: -3.8 });
      return { tur: 'sakla', ...saklanmaYeri(d, 'H1'), noktalar };
    }
    noktalar.push({ x: Math.max(29.4, Math.min(p.x, 31.6)), z: -3.8 }, { x: 31.6, z: -3.8 }, { x: 31.6, z: -1.6 });
    return { tur: 'oda', oda: 'O5', noktalar };
  }
  // dönüş: (O5'ten) H2 → H3 → savak (K7)
  if (p.oda === 'O5') {
    noktalar.push({ x: 31.6, z: -2.4 }, { x: 31.6, z: -3.68 }, { x: 33.2, z: -3.68 });
    return { tur: 'sakla', ...saklanmaYeri(d, 'H2'), noktalar };
  }
  if (p.x < 32.9 && burada !== 'H2') {
    if (arkta) noktalar.push(...arktanCik(p));
    if (p.z < -4.0) noktalar.push({ x: Math.max(p.x, 24.85), z: -3.68 });
    noktalar.push({ x: 33.2, z: -3.68 });
    return { tur: 'sakla', ...saklanmaYeri(d, 'H2'), noktalar };
  }
  if (p.x < 37.1 && burada !== 'H3') {
    if (p.z < -4.2) noktalar.push({ x: p.x, z: -3.68 });
    noktalar.push({ x: 37.4, z: -3.68 }, { x: 37.4, z: -3.9 });
    return { tur: 'sakla', ...saklanmaYeri(d, 'H3'), noktalar };
  }
  noktalar.push({ x: 40, z: Math.min(-3.9, p.z) }, { x: 40, z: -11.0 }, { x: 40, z: -11.9 });
  return { tur: 'savak', noktalar };
}

function vardiMi(d, durak) {
  const p = d.oyuncu;
  if (durak.tur === 'savak') return d.kovalamaca || p.oda === 'O6';
  if (durak.tur === 'oda') return p.oda === durak.oda;
  return p.saklaniyor && p.saklanma === durak.i && Math.abs(p.vx) < 0.05 && Math.abs(p.vz) < 0.05;
}

// Plan: noktaları sırayla belirli hızla izle; vardıysa biter.
function planGirdi(d, plan) {
  const p = d.oyuncu;
  const w = plan.durak;
  const g = bosGirdi();
  if (vardiMi(d, w)) return { vardi: true, g };
  while (plan.sira < w.noktalar.length) {
    const n = w.noktalar[plan.sira];
    const son = plan.sira === w.noktalar.length - 1;
    if (git(g, p, n.x, n.z, plan.hiz, son ? 0.05 : 0.12)) {
      g.x = 0; g.y = 0;
      if (son) break;
      plan.sira++;
      continue;
    }
    break;
  }
  // son noktaya varıldı ama durak bitmedi (kapı eşiği): gidiş yönünde biraz daha it
  if (plan.sira >= w.noktalar.length - 1 && g.x === 0 && g.y === 0 && w.tur !== 'sakla') {
    const n = w.noktalar[w.noktalar.length - 1];
    const o = w.noktalar[w.noktalar.length - 2] || { x: p.x, z: p.z };
    const dx = n.x - o.x;
    const dz = n.z - o.z;
    const l = Math.hypot(dx, dz) || 1;
    g.x = (dx / l) * plan.hiz;
    g.y = (-dz / l) * plan.hiz;
  }
  return { vardi: false, g };
}

function planDene(d, plan0) {
  const k = dunyaKopyala(d);
  const plan = { ...plan0, sira: 0 };
  const sinir = Math.round(16 / ADIM);
  for (let i = 0; i < sinir; i++) {
    const s = planGirdi(k, plan);
    if (s.vardi) {
      if (plan.durak.tur !== 'sakla') return true;
      // vardıktan sonra 1 sn daha güvenli mi?
      for (let j = 0; j < 60; j++) {
        adim(k, bosGirdi());
        if (k.olum || !SAKIN.has(k.dusman.durum)) return false;
      }
      return true;
    }
    adim(k, s.g);
    if (k.olum) return false;
    if (plan.durak.tur === 'savak' && (k.kovalamaca || k.oyuncu.oda === 'O6')) return true;
    if (!SAKIN.has(k.dusman.durum)) return false;
  }
  return false;
}
