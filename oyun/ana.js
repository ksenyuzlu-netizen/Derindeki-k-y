// Giriş noktası: döngü, ekranlar, ses, kayıt, kare hızı göstergesi.
// Adres seçenekleri: ?bot=1 (bot oynar), ?hiz=4 (test için hızlı), ?fps=1, ?sifirla=1 (kaydı sil)

import { DENEME } from '../bolumler/deneme.js';
import { dunyaKur, adim } from './dunya.js';
import { ADIM } from './sabitler.js';
import { Cizim } from './cizim.js';
import { Girdi } from './girdi.js';
import { SesYoneticisi, WebSesArka } from './ses.js';
import { kayitOku, kayitYaz, kayitSil } from './kayit.js';
import { botKur } from './bot.js';

const ara = new URLSearchParams(location.search);
const botMu = ara.has('bot');
const hiz = Math.max(1, Math.min(8, Number(ara.get('hiz')) || 1));
const $ = (id) => document.getElementById(id);

let depo = null;
try { depo = globalThis.localStorage; depo.getItem('x'); } catch { depo = null; }
if (ara.has('sifirla') && depo) kayitSil(depo);

let d = dunyaKur(DENEME, depo ? kayitOku(depo, DENEME) : null);
let bot = botMu ? botKur(Number(ara.get('tohum')) || 1) : null;
const cizim = new Cizim($('tuval'), DENEME);
let ses = null;
let calisiyor = false;
let son = 0;
let birikim = 0;
const onceki = { px: d.oyuncu.x, py: d.oyuncu.y, pz: d.oyuncu.z, ex: d.dusman.x, ez: d.dusman.z };
const oncekiAl = () => { onceki.px = d.oyuncu.x; onceki.py = d.oyuncu.y; onceki.pz = d.oyuncu.z; onceki.ex = d.dusman.x; onceki.ez = d.dusman.z; };

// kare hızı göstergesi
const fpsEl = $('fps');
let fpsAcik = ara.has('fps');
const fps = { kare: 0, bas: performance.now(), deger: 0, enDusuk: Infinity, enUzunKare: 0, sonKare: 0 };
function fpsDegistir() { fpsAcik = !fpsAcik; fpsEl.style.display = fpsAcik ? 'block' : 'none'; }
fpsEl.style.display = fpsAcik ? 'block' : 'none';

const girdi = new Girdi({
  kok: $('dokunma'),
  cubukTaban: $('cubuk-taban'),
  cubukTopuz: $('cubuk-topuz'),
  tuslar: { zipla: $('tus-zipla'), tut: $('tus-tut'), can: $('tus-can') },
  fpsDegistir,
});

function boyut() {
  cizim.boyut(innerWidth, innerHeight);
  if (!calisiyor) cizim.ciz(d, 1, null);
}
addEventListener('resize', boyut);
addEventListener('orientationchange', () => setTimeout(boyut, 300));
boyut();

function dikMi() { return innerHeight > innerWidth; }

function sesHazirla() {
  if (ses) { ses.arka.ctx.resume?.(); return; }
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'playback'; // sessiz anahtarda da ses (Ö102)
    ses = new SesYoneticisi(new WebSesArka());
    ses.arka.ctx.resume?.();
    ses.cal('SES-ARY-01', null, null);
  } catch (e) {
    ses = null; // ses yoksa oyun sessiz sürer; her sesin görsel eşi var (Ö82)
  }
}

function basla() {
  if (dikMi() || calisiyor) return;
  sesHazirla();
  $('baslangic').hidden = true;
  girdi.sifirla();
  calisiyor = true;
  son = performance.now();
  birikim = 0;
  requestAnimationFrame(kare);
}

function duraklat() {
  if (!calisiyor) return;
  calisiyor = false;
  girdi.sifirla();
  if (ses) { ses.hepsiniSustur(); ses.arka.ctx.suspend?.(); }
  kayitDugmesi();
  $('baslangic').hidden = false;
}

function yenidenBasla() {
  if (depo) kayitSil(depo);
  d = dunyaKur(DENEME, null);
  bot = botMu ? botKur(Number(ara.get('tohum')) || 1) : null;
  delete fps.bitisGercek;
  cizim.kam.ilk = true;
  $('son').hidden = true;
  $('karartma').style.opacity = 0;
}

const dokun = (el, f) => {
  el.addEventListener('touchend', (e) => { e.preventDefault(); e.stopPropagation(); f(e); }, { passive: false });
  el.addEventListener('click', (e) => { e.stopPropagation(); f(e); });
};
dokun($('baslangic'), () => basla());
dokun($('yeniden'), () => { yenidenBasla(); basla(); });
dokun($('son'), () => { yenidenBasla(); basla(); });
function kayitDugmesi() {
  const k = depo ? kayitOku(depo, DENEME) : null;
  $('yeniden').hidden = !(k && k.kayitNo > 0);
}
kayitDugmesi();

document.addEventListener('visibilitychange', () => { if (document.hidden) duraklat(); });
addEventListener('pagehide', duraklat);
const yonKontrol = () => { if (dikMi()) duraklat(); };
addEventListener('resize', yonKontrol);

function kare(simdi) {
  if (!calisiyor) return;
  if (dikMi()) { duraklat(); return; }
  const dt = Math.min(0.25, (simdi - son) / 1000);
  son = simdi;
  birikim += dt * hiz;
  let n = 0;
  const enCok = 8 * hiz;
  while (birikim >= ADIM && n < enCok) {
    oncekiAl();
    const g = bot ? bot.girdi(d) : girdi.oku();
    adim(d, g);
    if (ses) ses.isle(d);
    if (d.kayitYaz && depo) kayitYaz(depo, d.anlik);
    if (d.olaylar.some((o) => o.tur === 'dogus')) oncekiAl();
    birikim -= ADIM;
    n++;
  }
  if (n === enCok) birikim = 0;
  cizim.ciz(d, Math.min(1, birikim / ADIM), onceki);

  // kararma: ölümde 0,6 sn kararır, 0,3 sn'de açılır; bitişte 1,5 sn'de kararır
  let k = 0;
  if (d.olum) k = d.olum.kuruldu ? Math.max(0, 1 - (d.olum.t - 0.6) / 0.3) : Math.min(1, d.olum.t / 0.6);
  if (d.bitti) {
    k = Math.min(1, (simdi / 1000 - (fps.bitisGercek ??= simdi / 1000)) / 1.5);
    if (k >= 1 && $('son').hidden) { $('son').hidden = false; if (depo) kayitSil(depo); }
  }
  $('karartma').style.opacity = k;

  // kare hızı
  fps.kare++;
  const fark = simdi - fps.sonKare;
  if (fps.sonKare && fark > fps.enUzunKare) fps.enUzunKare = fark;
  fps.sonKare = simdi;
  if (simdi - fps.bas >= 500) {
    fps.deger = Math.round((fps.kare * 1000) / (simdi - fps.bas));
    fps.enDusuk = Math.min(fps.enDusuk, fps.deger);
    fps.kare = 0;
    fps.bas = simdi;
    if (fpsAcik) fpsEl.textContent = `${fps.deger} fps · en uzun ${Math.round(fps.enUzunKare)} ms`;
    fps.enUzunKare = 0;
  }
  requestAnimationFrame(kare);
}

// testler için
globalThis.__oyun = {
  get d() { return d; },
  get ses() { return ses; },
  get calisiyor() { return calisiyor; },
  get fpsAcik() { return fpsAcik; },
  cinarDurumu: () => cizim.cinarDurumu(d),
  fps,
  basla,
  sesKaydi: () => (ses ? ses.ozet() : []),
  sesDenetle: () => (ses ? ses.denetle() : ['ses yok']),
};
