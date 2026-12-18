// Gri kutu çizimi (three.js), oda düzeni. Simülasyonun durumunu okur, hiçbir şeyi değiştirmez.
// Her oda (O6'da her alan) kendi kamera kuralıyla çekilir; odalar arası geçiş yaklaşık 1 sn yumuşak kayar.
// Bebek evi kesimi: renderer.clippingPlanes ile z kesimi (kesimin önündeki her şey çizilmez).
// Başka odaların kutuları görünüm tablosuyla gizlenir; tavan ve görünmez kutular hiç çizilmez.
import * as THREE from 'three';
import { odaBul } from './dunya.js';
import { ADIM } from './sabitler.js';

const RENK = {
  arka: 0x14171b,
  duvar: 0x585d64,
  zemin: { tas: 0x666a6e, un: 0x8a8579, tahta: 0x6b5842, su: 0x3d4a52 },
  blok: 0x6a7078,
  basamak: 0x7b7f85,
  kemer: 0x71685d,
  cukur: 0x2a2d32,
  korkuluk: 0x5a4632,
  raf: 0x654f36,
  susAhsap: 0x5c4a36, // süs ahşap (askı, tekne, oluk): tutunma renginde değil
  kiris: 0x9c978d, // aydınlık yüzeyli kiriş (ahşap renginden ayrı)
  kasnak: 0x584634,
  tas: 0x9b968b,
  tasKoyu: 0x46423b,
  engel: 0x76644a,
  kerevet: 0x6e553b,
  cuval: 0xa39a7f,
  ahsap: 0xdcc69a, // kuru açık ahşap: yalnız tutunulan kenarlar ve etkileşimli nesneler
  parmaklik: 0x4b3b2a,
  cerceve: 0x463829,
  cark: 0x4f4232,
  demir: 0x34363a,
  camur: 0x3a2e23,
  kuruIz: 0x9a8a6c,
  birikinti: 0x222c34,
  su: 0x8fb0c6,
  ark: 0x2b3b46,
  yuva: 0x101214,
  yelek: 0x2f5a3c, // MODELLER: çam yeşili yelek
  ten: 0xd8b89a,
  sac: 0x3b2a1d,
  pantolon: 0x3b3934,
  bez: 0x8a7f6a,
  pirinc: 0xc9a23a,
  goz: 0x1a1714,
  dev: { koyu: 0x3b4048, kusku: 0x8c7533, av: 0x7c3a2f },
  devBas: 0x9d927f,
  devYuz: 0x2a2622,
  devAvuc: 0x8e897e,
  isik: 0xffdfae,
  ay: 0xb8cde8,
  cevap: 0xeadcbf,
};

// Değirmenci'nin durum rengi (gri kutuda okunur: devriye koyu, kuşku sarımsı, av kırmızımsı; kan yok)
const DEV_RENK = {
  bekle: 'koyu', devriye: 'koyu', nobet: 'koyu', nobeteGit: 'koyu',
  kusku: 'kusku', yuru: 'kusku', arama: 'kusku', dur: 'kusku',
  av: 'av', yakaladi: 'av',
};

// Tutunulan kenarlar: üst bandı kuru açık ahşap (null: bütün üst kenar; kutu: yalnız o parça).
const TUTUNMA = {
  'O1-set-A': null,
  'RAF-A': null,
  'O5-seki': null,
  'K3-set': null,
  'O4-basamak': null,
  'AK-blok': { x0: 12.74, x1: 13, z0: -9.5, z1: -8.5 }, // asma katın RAF-A'ya açılan kenarı
};
// Süs ahşabı (tutunma renginde değil)
const SUS_AHSAP = new Set(['UN-TEKNESI', 'RAF-SAPKA', 'O4-oluk-tabani']);

// Duvardaki kapıların çerçeveleri. Duvar kesildiğinde (bebek evi) kapının yeri okunsun diye
// duvarın arka yüzüne konur; duvar dururken onun arkasında kalır, görünmez.
// esik: yerdeki kapılarda yalnız eşik şeridi ve kısa söve dipleri (önden bakışı kapatmaz).
const CERCEVELER = [
  { x0: 17.6, x1: 19.2, y0: 0, y1: 1.45, z: -3.2, esik: true }, // D1
  { x0: 5, x1: 6.4, y0: 4, y1: 5.4, z: -11.2 }, // DA
  { x0: 19.4, x1: 21, y0: 1.4, y1: 2.8, z: -11.2 }, // D3
  { x0: 30.9, x1: 32.3, y0: 0, y1: 1.6, z: -3.2, esik: true }, // D5
];

// Her görünümde hangi odaların kutuları çizilir (kesimin önündekileri ayrıca kesim siler).
// O1: D1'den ambar, pencereden taş odası. O5: pencereden ve D5'ten taş odası, kapaktan kanal.
const GORUNUR = {
  O1: ['O1', 'O2', 'O3'],
  O2: ['O2'],
  O4: ['O4'],
  O3: ['O3', 'O6'],
  O5: ['O5', 'O3', 'O6'],
  O6: ['O6'],
};

const TAU_ODA = 0.12; // kamera süzgeci (iki kademe) oda içinde
const TAU_GECIS = 0.2; // odalar arası: ~1 sn'de oturur, ani başlamaz
const GECIS_SURE = 1.2;
let KES_ANI = true; // derine geçerken de kesim hemen (false: süpürür, ara duvar hemen gizlenir)
export function kesAniAyarla(v) { KES_ANI = v; } // karşılaştırma için
const DERECE = Math.PI / 180;
// Çınar'ı kameradan örten eşya yarı saydamlaşır (raf arkası, basamak arkası, kemer, çuval; duvar ve zemin değil)
const SOLAN = new Set(['raf', 'blok', 'basamak', 'kerevet', 'cuval', 'engel', 'kemer', 'korkuluk', 'tas', 'cark', 'kiris', 'sert']);
const SOLUK = 0.28;
const TAU_SOLMA = 0.12;
const YARI_FOV = 15 * DERECE; // dikey FOV 30°

// ---------------------------------------------------------------- yardımcılar

// a noktasından b noktasına giden doğru parçası kutuyu (b'ye varmadan) kesiyor mu
function parcaKutu(ax, ay, az, bx, by, bz, x0, x1, y0, y1, z0, z1) {
  let t0 = 0;
  let t1 = 0.999;
  const eks = [[ax, bx - ax, x0, x1], [ay, by - ay, y0, y1], [az, bz - az, z0, z1]];
  for (const [a, dd, lo, hi] of eks) {
    if (Math.abs(dd) < 1e-9) { if (a < lo || a > hi) return false; continue; }
    let ta = (lo - a) / dd;
    let tb = (hi - a) / dd;
    if (ta > tb) [ta, tb] = [tb, ta];
    t0 = Math.max(t0, ta);
    t1 = Math.min(t1, tb);
    if (t0 > t1) return false;
  }
  return true;
}

const kutuG = (x0, x1, y0, y1, z0, z1) =>
  new THREE.BoxGeometry(Math.max(0.01, x1 - x0), Math.max(0.01, y1 - y0), Math.max(0.01, z1 - z0))
    .translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);

// Aynı malzemeli parçaları tek geometride birleştirir (çizim çağrısı az olsun).
function birlestir(gler) {
  let nv = 0;
  let ni = 0;
  for (const g of gler) {
    nv += g.attributes.position.count;
    ni += g.index ? g.index.count : g.attributes.position.count;
  }
  const pos = new Float32Array(nv * 3);
  const nor = new Float32Array(nv * 3);
  const uv = new Float32Array(nv * 2);
  const idx = new Uint32Array(ni);
  let v = 0;
  let i = 0;
  for (const g of gler) {
    const n = g.attributes.position.count;
    pos.set(g.attributes.position.array, v * 3);
    nor.set(g.attributes.normal.array, v * 3);
    if (g.attributes.uv) uv.set(g.attributes.uv.array, v * 2);
    if (g.index) for (let k = 0; k < g.index.count; k++) idx[i++] = g.index.array[k] + v;
    else for (let k = 0; k < n; k++) idx[i++] = k + v;
    v += n;
    g.dispose();
  }
  const s = new THREE.BufferGeometry();
  s.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  s.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  s.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  s.setIndex(new THREE.BufferAttribute(idx, 1));
  s.computeBoundingSphere();
  s.computeBoundingBox();
  return s;
}

function tuvalDokusu(en, boy, ciz) {
  const c = document.createElement('canvas');
  c.width = en;
  c.height = boy;
  ciz(c.getContext('2d'), en, boy);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// yumuşak ışık lekesi (ortası parlak, kenarı saydam)
const parilti = () => tuvalDokusu(64, 64, (g) => {
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.3, 'rgba(255,255,255,0.5)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
});

// dikey ışık sütunu (altı ve üstü söner, kenarları yumuşak)
const sutunDokusu = () => tuvalDokusu(32, 128, (g) => {
  for (let y = 0; y < 128; y++) {
    const f = y / 127;
    const a = Math.min(1, f / 0.25) * Math.min(1, (1 - f) / 0.15);
    const r = g.createLinearGradient(0, 0, 32, 0);
    r.addColorStop(0, 'rgba(255,255,255,0)');
    r.addColorStop(0.5, `rgba(255,255,255,${a.toFixed(3)})`);
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r;
    g.fillRect(0, y, 32, 1);
  }
});

// akan su: açık zemin üstünde dalgalı çizgiler
const suDokusu = () => {
  const t = tuvalDokusu(64, 64, (g) => {
    g.fillStyle = '#8a9aa6';
    g.fillRect(0, 0, 64, 64);
    g.strokeStyle = 'rgba(235,245,255,0.75)';
    g.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const x = 6 + i * 13;
      g.beginPath();
      for (let y = 0; y <= 64; y += 4) g.lineTo(x + Math.sin((y / 64) * Math.PI * 2 + i) * 3, y);
      g.stroke();
    }
    g.fillStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < 14; i++) g.fillRect((i * 37) % 64, (i * 23) % 64, 2, 5);
  });
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  return t;
};

// Dünya ölçüsünde doku tekrarı olan yatay düzlem (su şeritleri): akış yerel +v yönüne.
function yatayDuzlem(x0, x1, z0, z1, y, akisX = false) {
  const g = new THREE.PlaneGeometry(1, 1);
  const uv = g.attributes.uv;
  const en = akisX ? z1 - z0 : x1 - x0;
  const boy = akisX ? x1 - x0 : z1 - z0;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * en, uv.getY(i) * boy);
  if (akisX) g.rotateZ(Math.PI / 2);
  g.rotateX(-Math.PI / 2);
  g.scale(x1 - x0, 1, z1 - z0);
  g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
  return g;
}

const sinirla = (v, a, b) => Math.max(a, Math.min(b, v));
const yaklas = (a, b, k) => a + (b - a) * k;
function aciYaklas(a, b, k) {
  let f = b - a;
  while (f > Math.PI) f -= Math.PI * 2;
  while (f < -Math.PI) f += Math.PI * 2;
  return a + f * k;
}

// ---------------------------------------------------------------- Değirmenci pozları
// egil: öne eğilme, bas: başın öne eğimi, yan: başın yana yatışı, cok: çökme (m),
// sag / sol: kol [öne (−), yana (+ dışa), uzunluk, avuç z (0: kola dik, π/2: yana bakar), avuç x (π/2: yere bakar)]
const P2 = Math.PI / 2;
const POZ = {
  dik: { egil: 0.08, bas: 0.25, yan: 0, cok: 0, sag: [-0.1, 0.32, 0.8, P2, 0], sol: [-0.1, 0.32, 0.8, P2, 0] },
  devriye: { egil: 0.14, bas: 0.65, yan: 0, cok: 0.05, sag: [-0.35, 0.3, 0.8, P2, 0], sol: [-0.35, 0.3, 0.8, P2, 0] },
  kulak: { egil: 0.04, bas: 0.1, yan: -0.3, cok: 0, sag: [-0.25, -2.55, 0.85, P2, 0], sol: [-0.08, 0.32, 0.8, P2, 0] },
  nobet: { egil: 0.3, bas: 0.55, yan: 0.15, cok: 0.1, sag: [-1.2, 0.05, 0.85, 0, 0], sol: [-0.45, 0.3, 0.8, P2, 0] },
  // kameraya dönük dinler: başı yana eğik, iri avuçları yere doğru bastırır gibi önde (pencereden baş ve avuçlar)
  bekle: { egil: 0.1, bas: 0.5, yan: 0.35, cok: 0.05, sag: [-2.25, -0.25, 0.8, 0, 1.7], sol: [-2.25, -0.25, 0.8, 0, 1.7] },
  av: { egil: 0.36, bas: 0.1, yan: 0, cok: 0.1, sag: [-0.5, 0.4, 0.8, P2, 0], sol: [-0.5, 0.4, 0.8, P2, 0] },
  yakaladi: { egil: 0.3, bas: 0.25, yan: 0, cok: 0.1, sag: [-1.45, -0.42, 0.9, P2, 0], sol: [-1.45, -0.42, 0.9, P2, 0] },
};
const DURUM_POZ = {
  bekle: 'bekle', devriye: 'devriye', kusku: 'kulak', dur: 'kulak', nobet: 'nobet',
  av: 'av', yakaladi: 'yakaladi', yuru: 'dik', arama: 'dik', nobeteGit: 'dik',
};

export class Cizim {
  constructor(tuval, bolum) {
    this.bolum = bolum;
    this.r = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: 'high-performance' });
    this.r.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, 2));
    this.r.setClearColor(RENK.arka);
    this.r.localClippingEnabled = true; // kalkan kapakların açıklığın üstünde kalan kısmı
    this.kesDuz = new THREE.Plane(new THREE.Vector3(0, 0, -1), 99); // z > kes çizilmez
    // yan kesimler: tek kameralı odalarda oda dışında kalan yanlar çizilmez (geçişte kayar)
    this.solDuz = new THREE.Plane(new THREE.Vector3(1, 0, 0), 999); // x < sol çizilmez
    this.sagDuz = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 999); // x > sag çizilmez
    this.kesListe = [this.kesDuz, this.solDuz, this.sagDuz];
    this.bosListe = [];
    this.r.clippingPlanes = this.kesListe;

    this.sahne = new THREE.Scene();
    this.sahne.fog = new THREE.Fog(RENK.arka, 20, 37);
    this.onSahne = new THREE.Scene(); // kesimin önünde kalan ark suyu (kesimsiz ikinci geçiş)
    this.onSahne.fog = this.sahne.fog;
    this.kamera = new THREE.PerspectiveCamera(30, 16 / 9, 0.5, 90);
    this.kam = { ilk: true };

    this.sahne.add(new THREE.HemisphereLight(0xd4dbe2, 0x3a3530, 1.45));
    const gunes = new THREE.DirectionalLight(0xfff2e0, 1.25);
    gunes.position.set(-6, 12, 10);
    this.sahne.add(gunes);
    // Tek gerçek nokta ışığı: kadrajdaki odak ışığına taşınır (iPhone: ışık sayısı sabit, gölge yok).
    this.odakIsik = new THREE.PointLight(RENK.isik, 9, 7, 1.6);
    this.sahne.add(this.odakIsik);

    this.mz = {};
    this.nesneler = []; // { o, maske, z1 }
    this.solanlar = []; // Çınar'ın önüne geçince yarı saydam olan eşyalar
    this.gorunumleriKur(bolum);

    this.dokular = { parilti: parilti(), sutun: sutunDokusu(), su: suDokusu() };
    this.suMz = new THREE.MeshLambertMaterial({ color: RENK.su, map: this.dokular.su, transparent: true, opacity: 0.6, depthWrite: false });
    this.dikeySu = this.dokular.su.clone();
    this.dikeySuMz = new THREE.MeshLambertMaterial({ color: RENK.su, map: this.dikeySu, transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide });

    this.katilariKur(bolum);
    this.cerceveleriKur();
    this.zeminSusleri(bolum);
    this.saklanmalariKur(bolum);
    this.hareketlileriKur(bolum);
    this.suIzleriKur(bolum);
    this.isiklariKur(bolum);
    this.cevapKur(bolum);
    this.cinarKur();
    this.devKur();

    this.sonT = null;
    this.tasAci = 0;
    this.carkAci = 0;
    this.disCarkAci = 0;
    this.gorunumAnahtar = null;
    this.gecis = null;
    this.devOda = null;
    this.cevapBas = -99;
    this.sonCevapT = null;
    this.isindi = false;
  }

  // İlk karede bütün malzemelerin gölgelendiricileri derlensin (oyunda oda değişirken takılma olmasın).
  isit() {
    const eski = [];
    for (const sahne of [this.sahne, this.onSahne]) {
      sahne.traverse((o) => { eski.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; });
    }
    this.r.render(this.sahne, this.kamera);
    this.r.autoClear = false;
    this.r.clippingPlanes = this.bosListe;
    this.r.render(this.onSahne, this.kamera);
    this.r.autoClear = true;
    this.r.clippingPlanes = this.kesListe;
    for (const [o, v, f] of eski) { o.visible = v; o.frustumCulled = f; }
    this.isindi = true;
  }

  // ------------------------------------------------------------ görünümler ve üyelik

  gorunumleriKur(bolum) {
    this.gorunumler = [];
    this.odaKutulari = [];
    this.kanalAlanlari = [];
    for (const o of bolum.odalar) {
      o.alanlar.forEach((a) => this.odaKutulari.push({ oda: o.id, x0: a.x0 - 0.25, x1: a.x1 + 0.25, z0: a.z0 - 0.25, z1: a.z1 + 0.25 }));
      if (o.kamera) {
        const sol = Math.min(...o.alanlar.map((a) => a.x0)) - 0.2;
        const sag = Math.max(...o.alanlar.map((a) => a.x1)) + 0.2;
        this.gorunumler.push({ oda: o.id, alan: null, kam: o.kamera, kes: o.kes, kesTakip: o.kesTakip, onZ: null, sol, sag });
      } else {
        o.alanlar.forEach((a, i) => {
          if (a.kamera) this.gorunumler.push({ oda: o.id, alan: i, kam: a.kamera, kes: a.kes, kesTakip: a.kesTakip, onZ: a.z1 });
          if (a.kamera) this.kanalAlanlari.push(a);
        });
      }
    }
    this.gorunumler.forEach((g, i) => {
      g.bit = 1 << i;
      g.gruplar = GORUNUR[g.oda] || [g.oda];
      // kanal görünümleri: dev taş odasındayken de görünür (K1: "O3 zemini ve dev çizilir")
      g.devGruplar = g.onZ !== null ? [...g.gruplar, 'O3'] : g.gruplar;
    });
    this.hepsi = (1 << this.gorunumler.length) - 1;
  }

  gorunumBul(oda, alan) {
    let ilk = null;
    for (const g of this.gorunumler) {
      if (g.oda !== oda) continue;
      if (g.alan === null || g.alan === alan) return g;
      ilk ??= g;
    }
    return ilk || this.gorunumler[0];
  }

  // Kutunun hangi odalara ait olduğu: genişletilmiş oda kutusuyla gerçekten örtüşüyorsa
  // (her eksende en az 0,3 m ya da kutunun kendi kalınlığı kadar).
  odalari(k) {
    const s = new Set();
    for (const o of this.odaKutulari) {
      const ox = Math.min(k.x1, o.x1) - Math.max(k.x0, o.x0);
      const oz = Math.min(k.z1, o.z1) - Math.max(k.z0, o.z0);
      if (ox >= Math.min(0.3, (k.x1 - k.x0) * 0.9) && oz >= Math.min(0.3, (k.z1 - k.z0) * 0.9)) s.add(o.oda);
    }
    return s;
  }

  maskeHesapla(k, zeminMi = false) {
    const odalar = this.odalari(k);
    if (!odalar.size) return this.hepsi;
    let m = 0;
    for (const g of this.gorunumler) {
      let var_ = g.gruplar.some((o) => odalar.has(o));
      // kesimin hemen önündeki duvar (ince dilimi kalmasın): bu görünümde hiç çizilmez
      if (var_ && !zeminMi && g.kes !== undefined && k.z0 > g.kes - 0.05) var_ = false;
      if (g.onZ !== null) {
        if (!var_ && zeminMi && odalar.has('O3')) var_ = true; // kanalda taş odasının zemini
        // kanalların ön duvarları (ve bu kolda taş odasının arka duvarı) gizlenir
        if (var_ && !zeminMi && ((k.z0 + k.z1) / 2 > g.onZ - 0.35 || this.kanalOnu(k))) var_ = false;
      }
      if (var_) m |= g.bit;
    }
    return m;
  }

  // kutu bir kanal kolunun ön duvarı mı (kanal görünümlerinin hepsinde gizlenir)
  kanalOnu(k) {
    const cz = (k.z0 + k.z1) / 2;
    return this.kanalAlanlari.some((a) => Math.abs(cz - a.z1) < 0.35 && Math.min(k.x1, a.x1) - Math.max(k.x0, a.x0) > 0.3);
  }

  maskeOdalar(odalar) {
    let m = 0;
    for (const g of this.gorunumler) if (g.gruplar.some((o) => odalar.includes(o))) m |= g.bit;
    return m;
  }

  ekle(o, k, secenek = {}) {
    const maske = secenek.maske ?? this.maskeHesapla(k, secenek.zemin);
    (secenek.sahne || this.sahne).add(o);
    const n = { o, maske, z0: k.z0, z1: k.z1, duvar: k.tur === 'duvar', kemer: k.tur === 'kemer' ? k : null, ozel: secenek.ozel };
    this.nesneler.push(n);
    if (k.y1 !== undefined && !secenek.sahne) n.kutu = k;
    if (SOLAN.has(k.tur) && k.y1 !== undefined && !secenek.sahne) { n.k = k; n.opak = 1; this.solanlar.push(n); }
    return n;
  }

  malzeme(renk, ek) {
    const ad = ek ? `${renk}-${ek}` : renk;
    if (!this.mz[ad]) {
      const m = new THREE.MeshLambertMaterial({ color: renk });
      if (ek === 'parlak') m.emissive.setHex(0x221a0e);
      this.mz[ad] = m;
    }
    return this.mz[ad];
  }

  kutuEkle(k, renk, secenek) {
    const m = new THREE.Mesh(kutuG(k.x0, k.x1, k.y0, k.y1, k.z0, k.z1), this.malzeme(renk, secenek?.ek));
    return this.ekle(m, k, secenek);
  }

  parcaEkle(gler, renk, k, secenek) {
    const m = new THREE.Mesh(birlestir(gler), secenek?.mz || this.malzeme(renk, secenek?.ek));
    return this.ekle(m, k, secenek);
  }

  // ------------------------------------------------------------ durağan kutular

  katilariKur(bolum) {
    for (const k of bolum.katilar) {
      if (k.gorunmez || k.tur === 'tavan') continue;
      switch (k.tur) {
        case 'cark': break; // çarklar ayrı çizilir
        case 'tas': this.kasnakKur(k); break;
        case 'kerevet': this.kerevetKur(k); break;
        case 'cuval': this.cuvalKur(k); break;
        case 'korkuluk': this.korkulukKur(k); break;
        case 'raf': this.rafKur(k); break;
        case 'engel': this.engelKur(k); break;
        case 'zemin': this.kutuEkle(k, RENK.zemin[k.yuzey] ?? RENK.zemin.tas, { zemin: true }); break;
        case 'cukur': this.kutuEkle(k, RENK.cukur, { zemin: true }); break;
        case 'kiris': this.kutuEkle(k, RENK.kiris, { ek: 'parlak' }); break;
        case 'blok': this.kutuEkle(k, SUS_AHSAP.has(k.id) ? RENK.susAhsap : RENK.blok); break;
        default: this.kutuEkle(k, RENK[k.tur] ?? RENK.blok);
      }
      if (k.id in TUTUNMA) {
        const b = TUTUNMA[k.id] || k;
        const p = 0.012;
        this.kutuEkle({ x0: b.x0 - p, x1: b.x1 + p, y0: k.y1 - 0.13, y1: k.y1 + p, z0: b.z0 - p, z1: b.z1 + p }, RENK.ahsap);
      }
    }
  }

  kasnakKur(k) {
    // ahşap kasnak (sekizgen), üstünde döner taş
    const cx = (k.x0 + k.x1) / 2;
    const cz = (k.z0 + k.z1) / 2;
    const rx = (k.x1 - k.x0) / 2;
    const rz = (k.z1 - k.z0) / 2;
    const g = new THREE.CylinderGeometry(1, 1.06, k.y1 - k.y0, 8).rotateY(Math.PI / 8).scale(rx / 0.98, 1, rz / 0.98).translate(cx, (k.y0 + k.y1) / 2, cz);
    this.ekle(new THREE.Mesh(g, this.malzeme(RENK.kasnak)), k);
  }

  kerevetKur(k) {
    // tabla (katı) ve dört ayak (yalnız çizim)
    const a = 0.1;
    const gler = [kutuG(k.x0, k.x1, k.y0, k.y1, k.z0, k.z1)];
    for (const [x, z] of [[k.x0, k.z0], [k.x1 - a, k.z0], [k.x0, k.z1 - a], [k.x1 - a, k.z1 - a]]) gler.push(kutuG(x, x + a, 0, k.y0, z, z + a));
    this.parcaEkle(gler, RENK.kerevet, k);
  }

  cuvalKur(k) {
    // çuval yığını: yassı küreler (alt sıra 3, üst sıra 2)
    const gler = [];
    const en = k.x1 - k.x0;
    const h = k.y1 - k.y0;
    const dz = (k.z1 - k.z0) / 2;
    const cz = (k.z0 + k.z1) / 2;
    for (let i = 0; i < 3; i++) gler.push(new THREE.SphereGeometry(1, 10, 7).scale(en / 6 + 0.04, h * 0.3, dz + 0.02).translate(k.x0 + en * (i + 0.5) / 3, k.y0 + h * 0.28, cz));
    for (let i = 0; i < 2; i++) gler.push(new THREE.SphereGeometry(1, 10, 7).scale(en / 5, h * 0.24, dz * 0.9).translate(k.x0 + en * (i + 1) / 3, k.y0 + h * 0.72, cz));
    this.parcaEkle(gler, RENK.cuval, k);
  }

  korkulukKur(k) {
    const xBoyu = k.x1 - k.x0 >= k.z1 - k.z0;
    const uzun = xBoyu ? k.x1 - k.x0 : k.z1 - k.z0;
    const n = Math.max(2, Math.round(uzun / 0.8) + 1);
    const a = 0.08;
    const gler = [];
    const cx = (k.x0 + k.x1) / 2;
    const cz = (k.z0 + k.z1) / 2;
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1);
      if (xBoyu) { const x = k.x0 + a / 2 + f * (uzun - a); gler.push(kutuG(x - a / 2, x + a / 2, k.y0, k.y1, cz - a / 2, cz + a / 2)); }
      else { const z = k.z0 + a / 2 + f * (uzun - a); gler.push(kutuG(cx - a / 2, cx + a / 2, k.y0, k.y1, z - a / 2, z + a / 2)); }
    }
    for (const y of [k.y1 - 0.07, (k.y0 + k.y1) / 2]) {
      if (xBoyu) gler.push(kutuG(k.x0, k.x1, y - 0.035, y + 0.035, cz - 0.05, cz + 0.05));
      else gler.push(kutuG(cx - 0.05, cx + 0.05, y - 0.035, y + 0.035, k.z0, k.z1));
    }
    this.parcaEkle(gler, RENK.korkuluk, k);
  }

  rafKur(k) {
    // açık raf: arka pano, iki yan, üç raf tahtası ve üst tahta; alt raflarda un çuvalları
    const a = 0.07;
    const ahsap = [
      kutuG(k.x0, k.x1, k.y0, k.y1, k.z0, k.z0 + 0.05),
      kutuG(k.x0, k.x0 + a, k.y0, k.y1, k.z0, k.z1),
      kutuG(k.x1 - a, k.x1, k.y0, k.y1, k.z0, k.z1),
      kutuG(k.x0, k.x1, k.y1 - 0.08, k.y1, k.z0, k.z1),
    ];
    const katlar = [0.06, 0.36, 0.66];
    for (const f of katlar) { const y = k.y0 + f * (k.y1 - k.y0); ahsap.push(kutuG(k.x0, k.x1, y - 0.03, y + 0.03, k.z0, k.z1)); }
    this.parcaEkle(ahsap, RENK.raf, k);
    const cuval = [];
    const en = k.x1 - k.x0;
    const dz = (k.z1 - k.z0) / 2;
    const cz = (k.z0 + k.z1) / 2;
    const xBoyu = en >= k.z1 - k.z0;
    for (const f of katlar.slice(0, 2)) {
      const y = k.y0 + f * (k.y1 - k.y0) + 0.03;
      for (let i = 0; i < 2; i++) {
        const g = new THREE.SphereGeometry(1, 8, 6);
        if (xBoyu) g.scale(Math.min(0.32, en / 7), 0.2, dz * 0.75).translate(k.x0 + en * (0.25 + i * 0.42), y + 0.2, cz);
        else g.scale(dz * 0.75, 0.2, Math.min(0.32, (k.z1 - k.z0) / 7)).translate((k.x0 + k.x1) / 2, y + 0.2, k.z0 + (k.z1 - k.z0) * (0.25 + i * 0.42));
        cuval.push(g);
      }
    }
    this.parcaEkle(cuval, RENK.cuval, k);
  }

  engelKur(k) {
    const en = k.x1 - k.x0;
    const h = k.y1 - k.y0;
    if (/kutuk/i.test(k.id)) {
      // devrik kütük: z boyunca yatan silindir
      const g = new THREE.CylinderGeometry(h / 2, h / 2, k.z1 - k.z0, 10).rotateX(Math.PI / 2).translate((k.x0 + k.x1) / 2, k.y0 + h / 2, (k.z0 + k.z1) / 2);
      this.ekle(new THREE.Mesh(g, this.malzeme(RENK.engel)), k);
    } else {
      this.kutuEkle(k, RENK.engel);
    }
  }

  cerceveleriKur() {
    const a = 0.1;
    for (const c of CERCEVELER) {
      const z0 = c.z - 0.07;
      const z1 = c.z - 0.004;
      if (c.esik) {
        const e0 = c.z - 0.08;
        this.parcaEkle([
          kutuG(c.x0 - a, c.x1 + a, c.y0, c.y0 + 0.035, e0, z1),
          kutuG(c.x0 - a, c.x0, c.y0, c.y0 + 0.3, e0, z1),
          kutuG(c.x1, c.x1 + a, c.y0, c.y0 + 0.3, e0, z1),
        ], RENK.kuruIz, { tur: 'cerceve', x0: c.x0, x1: c.x1, y0: c.y0, y1: c.y1, z0: e0, z1 });
        continue;
      }
      const gler = [
        kutuG(c.x0 - a, c.x0, c.y0, c.y1 + a, z0, z1),
        kutuG(c.x1, c.x1 + a, c.y0, c.y1 + a, z0, z1),
        kutuG(c.x0 - a, c.x1 + a, c.y1, c.y1 + a, z0, z1),
      ];
      if (c.y0 > 0.05) gler.push(kutuG(c.x0 - a, c.x1 + a, c.y0 - a, c.y0, z0, z1));
      this.parcaEkle(gler, RENK.cerceve, { tur: 'cerceve', x0: c.x0, x1: c.x1, y0: c.y0, y1: c.y1, z0, z1 });
    }
  }

  // ------------------------------------------------------------ zemin süsleri: çamur, iz, ark, birikinti

  zeminSusleri(bolum) {
    for (const c of bolum.camurlar) {
      this.kutuEkle({ x0: c.x0, x1: c.x1, y0: c.y, y1: c.y + 0.03, z0: c.z0, z1: c.z1 }, RENK.camur, { zemin: true });
    }
    // O1: çamurdaki kuru iz (x 3,0–5,2, z 0,84)
    this.kutuEkle({ x0: 3.0, x1: 5.2, y0: 0, y1: 0.04, z0: 0.66, z1: 1.02 }, RENK.kuruIz, { zemin: true });
    // ark ağzında bilek boyu su (H0)
    this.ekle(new THREE.Mesh(yatayDuzlem(21.2, 24.4, -6.2, -4.6, 0.1, true), this.suMz), { x0: 21.2, x1: 24.4, z0: -6.2, z1: -4.6 }, { zemin: true });
    // O1'in ve O5'in önünde ark suyu: kesimin önünde kaldığı için kesimsiz ikinci geçişte çizilir
    const ark = this.dokular.su.clone();
    ark.repeat.set(0.25, 0.25);
    this.arkDoku = ark;
    const arkMz = new THREE.MeshBasicMaterial({ color: RENK.ark, map: ark });
    this.ekle(new THREE.Mesh(yatayDuzlem(-12, 54, 3.0, 26, -0.32, true), arkMz), { z1: 26 }, { maske: this.maskeOdalar(['O1', 'O5']), sahne: this.onSahne });

    // birikintiler
    this.birikintiler = bolum.birikintiler.map((b) => {
      const g = new THREE.CircleGeometry(0.55, 18).rotateX(-Math.PI / 2).translate(b.x, b.y + 0.045, b.z);
      const n = this.ekle(new THREE.Mesh(g, this.malzeme(RENK.birikinti)), { x0: b.x - 0.3, x1: b.x + 0.3, z0: b.z - 0.3, z1: b.z + 0.3 }, { zemin: true });
      const yer = odaBul(bolum, b.x, b.z);
      return { ...b, oda: yer ? yer.oda : null, n };
    });
  }

  // ------------------------------------------------------------ saklanma yerleri

  saklanmalariKur(bolum) {
    for (const s of bolum.saklanmalar) {
      if (s.id !== 'H3') continue; // H0 ark ağzı, H1 kerevet, H2 çuval: katılarla çizilir
      // açık tahıl sandığı: arka ve yanlar tam boy, ön alçak, üstü açık (katı değil)
      const a = 0.07;
      const gler = [
        kutuG(s.x0, s.x1, 0, 0.06, s.z0, s.z1),
        kutuG(s.x0, s.x1, 0, s.y1, s.z0, s.z0 + a),
        kutuG(s.x0, s.x0 + a, 0, s.y1, s.z0, s.z1),
        kutuG(s.x1 - a, s.x1, 0, s.y1, s.z0, s.z1),
        kutuG(s.x0, s.x1, 0, s.y1 * 0.72, s.z1 - a, s.z1),
      ];
      this.parcaEkle(gler, RENK.kerevet, s);
      // içinde tahıl
      this.kutuEkle({ x0: s.x0 + a, x1: s.x1 - a, y0: 0, y1: 0.32, z0: s.z0 + a, z1: s.z1 - a }, RENK.cuval);
    }
  }

  // ------------------------------------------------------------ sandık, kapak, kol, taş, çarklar

  hareketlileriKur(bolum) {
    this.sandiklar = bolum.sandiklar.map((s, i) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(s.x1 - s.x0, s.y1 - s.y0, s.z1 - s.z0), this.malzeme(RENK.ahsap));
      this.ekle(m, s);
      // sandık da önüne geçince solar; kutusu oyundaki anlık yerinden okunur
      const n = this.nesneler[this.nesneler.length - 1];
      n.sandikNo = i;
      if (!this.solanlar.includes(n)) { n.k = s; n.opak = 1; this.solanlar.push(n); }
      return m;
    });

    // kapaklar: parmaklıklı ahşap; kalkınca duvardaki yuvasına girer (açıklığın üstü kırpılır)
    this.kapaklar = bolum.kapilar.map((k) => {
      const ince = k.x1 - k.x0 < k.z1 - k.z0; // x'te ince: yan duvardaki kapak (D2)
      const mz = new THREE.MeshLambertMaterial({ color: RENK.parmaklik, clippingPlanes: [new THREE.Plane(new THREE.Vector3(0, -1, 0), k.y1)] });
      const gler = [];
      const h = k.y1 - k.y0;
      const cx = (k.x0 + k.x1) / 2;
      const cz = (k.z0 + k.z1) / 2;
      const kal = 0.05;
      const uz = ince ? k.z1 - k.z0 : k.x1 - k.x0;
      const n = Math.max(3, Math.round(uz / 0.22));
      for (let i = 0; i <= n; i++) {
        const f = (i / n) * (uz - 0.07) + 0.035;
        if (ince) gler.push(kutuG(cx - kal, cx + kal, 0, h, k.z0 + f - 0.035, k.z0 + f + 0.035));
        else gler.push(kutuG(k.x0 + f - 0.035, k.x0 + f + 0.035, 0, h, cz - kal, cz + kal));
      }
      for (const y of [0.04, h * 0.5, h - 0.06]) {
        if (ince) gler.push(kutuG(cx - kal, cx + kal, y - 0.05, y + 0.05, k.z0, k.z1));
        else gler.push(kutuG(k.x0, k.x1, y - 0.05, y + 0.05, cz - kal, cz + kal));
      }
      const m = new THREE.Mesh(birlestir(gler), mz);
      m.position.y = k.y0;
      this.ekle(m, k);
      return m;
    });

    // kollar: ahşap sap (etkileşimli), koyu taban
    this.kollar = bolum.kollar.map((k) => {
      const taban = new THREE.Mesh(kutuG(-0.16, 0.16, 0, 0.3, -0.16, 0.16), this.malzeme(RENK.demir));
      taban.position.set(k.x, k.y, k.z);
      this.ekle(taban, { x0: k.x - 0.2, x1: k.x + 0.2, z0: k.z - 0.2, z1: k.z + 0.2 });
      const sap = new THREE.Mesh(birlestir([kutuG(-0.045, 0.045, 0, 0.72, -0.045, 0.045), kutuG(-0.09, 0.09, 0.66, 0.84, -0.09, 0.09)]), this.malzeme(RENK.ahsap));
      sap.position.set(k.x, k.y + 0.22, k.z);
      sap.rotation.z = 0.6;
      this.ekle(sap, { x0: k.x - 0.2, x1: k.x + 0.2, z0: k.z - 0.2, z1: k.z + 0.2 });
      return { id: k.id, sap, aci: 0.6 };
    });

    // değirmen taşı: kasnağın üstünde (y veriden), oyuklu yüzü dönüşü gösterir
    const t = bolum.tas;
    const tas = new THREE.Group();
    tas.position.set(t.x, t.y, t.z);
    const tasG = new THREE.CylinderGeometry(1.25, 1.25, 0.42, 24).translate(0, 0.21, 0);
    tas.add(new THREE.Mesh(tasG, this.malzeme(RENK.tas)));
    const oyuk = [new THREE.CylinderGeometry(0.2, 0.2, 0.05, 12).translate(0, 0.43, 0)];
    for (let i = 0; i < 4; i++) oyuk.push(kutuG(0.28, 1.2, 0.42, 0.445, -0.05, 0.05).rotateY((i * Math.PI) / 2 + 0.3));
    oyuk.push(kutuG(1.22, 1.27, 0.02, 0.4, -0.12, 0.12)); // kenarda çentik
    tas.add(new THREE.Mesh(birlestir(oyuk), this.malzeme(RENK.tasKoyu)));
    this.tas = tas;
    this.ekle(tas, { x0: t.x - 1.3, x1: t.x + 1.3, z0: t.z - 1.3, z1: t.z + 1.3 });

    // iç çark (O5) ve dış çark (O6)
    const ic = bolum.katilar.find((k) => k.tur === 'cark' && odaBul(bolum, (k.x0 + k.x1) / 2, (k.z0 + k.z1) / 2)?.oda === 'O5');
    const dis = bolum.katilar.find((k) => k.tur === 'cark' && k !== ic);
    this.icCark = ic ? this.carkKur(ic, bolum.icCark) : null;
    this.disCark = dis ? this.carkKur(dis, bolum.disCark) : null;
    if (dis) {
      // çarkın duvardaki yuvası (arkası karanlık)
      this.kutuEkle({ x0: dis.x0, x1: dis.x1, y0: -0.5, y1: dis.y1, z0: dis.z0 - 0.12, z1: dis.z0 }, RENK.yuva);
      this.sicramaKur(bolum.disCark, dis);
    }
  }

  carkKur(k, merkez) {
    const r = Math.min(k.y1 - k.y0, k.x1 - k.x0) / 2 - 0.08;
    const en = k.z1 - k.z0;
    const gler = [];
    for (const s of [-1, 1]) {
      gler.push(new THREE.TorusGeometry(r - 0.06, 0.06, 4, 28).translate(0, 0, s * (en / 2 - 0.08)));
      for (let i = 0; i < 4; i++) gler.push(kutuG(-r + 0.1, r - 0.1, -0.05, 0.05, -0.05, 0.05).rotateZ((i * Math.PI) / 4).translate(0, 0, s * (en / 2 - 0.08)));
    }
    const kanat = 12;
    for (let i = 0; i < kanat; i++) gler.push(kutuG(r - 0.55, r + 0.02, -0.05, 0.05, -en / 2 + 0.05, en / 2 - 0.05).rotateZ((i * Math.PI * 2) / kanat));
    gler.push(new THREE.CylinderGeometry(0.14, 0.14, en + 0.3, 10).rotateX(Math.PI / 2));
    const m = new THREE.Mesh(birlestir(gler), this.malzeme(RENK.cark));
    m.position.set(merkez.x, merkez.y, merkez.z);
    this.ekle(m, k);
    return m;
  }

  sicramaKur(merkez, k) {
    // dış çarkın sıçrattığı su: tek çizim çağrısıyla küçük noktalar
    const n = 40;
    this.sicrama = { n, faz: Float32Array.from({ length: n }, (_, i) => (i * 0.6180339) % 1), x: merkez.x, z: k.z1 + 0.1 };
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const mz = new THREE.PointsMaterial({ color: 0xd8e6f0, size: 0.09, transparent: true, opacity: 0.75, depthWrite: false });
    this.sicramaNok = new THREE.Points(g, mz);
    this.sicramaNok.frustumCulled = false;
    this.ekle(this.sicramaNok, k);
  }

  // ------------------------------------------------------------ su izleri (kol SU çekilince)

  suIzleriKur(bolum) {
    const kol = bolum.kollar.find((k) => k.id === 'SU');
    if (!kol) { this.suIzleri = []; return; }
    const z3 = -11.2; // D3'ün eşiği
    const izler = [];
    // O4 alt sahanlıkta koldan D3'e
    izler.push(this.ekle(new THREE.Mesh(yatayDuzlem(20.2, 20.8, kol.z, z3, kol.y + 0.03), this.suMz), { x0: 20.2, x1: 20.8, z0: kol.z, z1: z3 }, { zemin: true }));
    // D3'ten dökülen su: O4 görünümünde duvarın arka yüzünde, O2 görünümünde ön yüzünde
    const dok = (z, maske) => {
      const g = new THREE.PlaneGeometry(1, 1);
      const uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.6, uv.getY(i) * 1.4);
      g.scale(0.6, kol.y, 1).translate(20.5, kol.y / 2, z);
      return this.ekle(new THREE.Mesh(g, this.dikeySuMz), { x0: 20.2, x1: 20.8, z0: z - 0.01, z1: z + 0.01 }, { maske });
    };
    izler.push(dok(-11.195, this.maskeOdalar(['O4'])));
    izler.push(dok(-10.96, this.maskeOdalar(['O2'])));
    // O2 zemininde D3'ün altından D2'ye
    izler.push(this.ekle(new THREE.Mesh(yatayDuzlem(20.2, 20.8, -11, -5.4, 0.03), this.suMz), { x0: 20.2, x1: 20.8, z0: -11, z1: -5.4 }, { zemin: true }));
    izler.push(this.ekle(new THREE.Mesh(yatayDuzlem(20.2, 21.85, -5.75, -5.05, 0.032, true), this.suMz), { x0: 20.2, x1: 21.85, z0: -5.75, z1: -5.05 }, { zemin: true }));
    this.suIzleri = izler;
    // kanallarda su (yalnız çizim)
    for (const k of bolum.katilar) {
      if (k.tur !== 'zemin' || k.yuzey !== 'su' || k.x1 - k.x0 < 2.5 || k.z1 - k.z0 < 1) continue;
      const akisX = k.x1 - k.x0 > k.z1 - k.z0;
      this.ekle(new THREE.Mesh(yatayDuzlem(k.x0, k.x1, k.z0, k.z1, k.y1 + 0.05, akisX), this.suMz), k, { zemin: true });
    }
    // K1 çukurunun ışıklı kenarları
    for (const k of bolum.katilar) {
      if (k.tur !== 'cukur' || k.y1 > -1) continue;
      for (const x of [k.x0, k.x1]) this.kutuEkle({ x0: x - 0.05, x1: x + 0.05, y0: -0.02, y1: 0.02, z0: k.z0, z1: k.z1 }, 0xcfc6ad, { ek: 'parlak' });
    }
  }

  // ------------------------------------------------------------ odak ışıkları (ışık lekesi, sütun) ve ay

  isiklariKur(bolum) {
    const b = bolum.bitis;
    this.isiklar = bolum.isiklar.map((s) => {
      const ay = b && s.x >= b.x0 - 2 && s.x <= b.x1 + 2;
      const renk = ay || s.renk === 'ay' ? RENK.ay : RENK.isik;
      const kutu = { x0: s.x - 0.4, x1: s.x + 0.4, z0: s.z - 0.4, z1: s.z + 0.4 };
      const zemin = this.zeminBul({ bolum, sandiklar: [] }, s.x, s.y, s.z);
      const ek = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false };
      const leke = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: renk, map: this.dokular.parilti, opacity: ay ? 0.5 : 0.42, ...ek }));
      leke.scale.set(ay ? 4.5 : 2.6, 1, ay ? 3 : 2.2);
      leke.position.set(s.x, zemin + 0.05, s.z);
      const tepe = ay ? 4 : s.y + 2.4;
      const sutun = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: renk, map: this.dokular.sutun, opacity: ay ? 0.32 : 0.2, ...ek }));
      sutun.scale.set(ay ? 3 : 1.3, tepe - zemin, 1);
      sutun.position.set(s.x, (tepe + zemin) / 2, s.z);
      const isik = new THREE.Sprite(new THREE.SpriteMaterial({ color: renk, map: this.dokular.parilti, opacity: ay ? 0.85 : 0.6, ...ek }));
      isik.scale.setScalar(ay ? 3.2 : 1.4);
      isik.position.set(s.x, ay ? 1.6 : s.y, s.z);
      const ns = [leke, sutun, isik].map((o) => this.ekle(o, kutu));
      return { ...s, ay, renk, ns };
    });
  }

  // ------------------------------------------------------------ ablanın cevabı: halkalar, ışık sütunu, bez

  cevapKur(bolum) {
    this.halkalar = [];
    const g = new THREE.RingGeometry(0.82, 1, 32).rotateX(-Math.PI / 2);
    for (let i = 0; i < 5; i++) {
      const h = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: RENK.su, transparent: true, opacity: 0, depthWrite: false, fog: false }));
      h.visible = false;
      this.sahne.add(h);
      this.halkalar.push({ m: h, bas: -99 });
    }
    this.cevapIsik = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({
      color: RENK.cevap, map: this.dokular.sutun, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    }));
    this.cevapIsik.visible = false;
    this.sahne.add(this.cevapIsik);
    // bezler ve ipler: üstten asılı, cevapta sallanır
    const bezMz = this.malzeme(RENK.bez);
    this.bezler = bolum.bezler.map((b) => {
      const ip = b.y > 3; // savak kapağındaki ip
      const pivot = new THREE.Group();
      pivot.position.set(b.x, b.y + (ip ? 0.5 : 0.1), b.z);
      const g2 = ip ? kutuG(-0.025, 0.025, -1.0, 0, -0.025, 0.025) : kutuG(-0.17, 0.17, -0.38, 0, -0.012, 0.012);
      pivot.add(new THREE.Mesh(g2, bezMz));
      this.ekle(pivot, { x0: b.x - 0.2, x1: b.x + 0.2, z0: b.z - 0.05, z1: b.z + 0.05 });
      return { ...b, pivot, bas: -99 };
    });
  }

  // ------------------------------------------------------------ Çınar

  cinarKur() {
    const mz = (r) => new THREE.MeshLambertMaterial({ color: r });
    this.cMz = { yelek: mz(RENK.yelek), ten: mz(RENK.ten), sac: mz(RENK.sac), pantolon: mz(RENK.pantolon), can: mz(RENK.bez), goz: mz(RENK.goz) };
    this.cTemel = { yelek: RENK.yelek, ten: RENK.ten, sac: RENK.sac, pantolon: RENK.pantolon, goz: RENK.goz };
    const c = new THREE.Group();
    const govde = new THREE.Group();
    govde.position.y = 0.3;
    c.add(govde);
    const bacak = (x) => {
      const p = new THREE.Group();
      p.position.set(x, 0.3, 0);
      const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.16, 3, 8), this.cMz.pantolon);
      m.position.y = -0.15;
      p.add(m);
      c.add(p);
      return p;
    };
    this.cBacak = [bacak(-0.08), bacak(0.08)];
    const g = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 0.2, 4, 10), this.cMz.yelek);
    g.position.y = 0.26;
    govde.add(g);
    const bas = new THREE.Group();
    bas.position.y = 0.63;
    govde.add(bas);
    bas.add(new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), this.cMz.ten));
    // saç: başın arkası ve tepesi (derine giderken sırtı okunsun)
    const sac = new THREE.Mesh(new THREE.SphereGeometry(0.178, 14, 10, Math.PI * 0.95, Math.PI * 1.1, 0, Math.PI * 0.62), this.cMz.sac);
    bas.add(sac);
    const tepe = new THREE.Mesh(new THREE.SphereGeometry(0.179, 14, 6, 0, Math.PI * 2, 0, Math.PI * 0.3), this.cMz.sac);
    bas.add(tepe);
    for (const x of [-0.06, 0.06]) {
      const goz = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.04, 0.02), this.cMz.goz);
      goz.position.set(x, 0.01, 0.16);
      bas.add(goz);
    }
    const kol = (x) => {
      const p = new THREE.Group();
      p.position.set(x, 0.43, 0);
      const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.2, 3, 8), this.cMz.yelek);
      m.position.y = -0.14;
      p.add(m);
      govde.add(p);
      return p;
    };
    this.cKol = [kol(-0.22), kol(0.22)];
    // çan: göğüste (bezliyken bez rengi, açıkken pirinç)
    this.canMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.07, 0.1, 10), this.cMz.can);
    this.canMesh.position.set(0, 0.3, 0.2);
    govde.add(this.canMesh);
    this.cinar = c;
    this.cGovde = govde;
    this.cBas = bas;
    this.cYaw = Math.PI / 2;
    this.cFaz = 0;
    this.sahne.add(c);
    const golgeMz = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    this.golge = new THREE.Mesh(new THREE.CircleGeometry(0.28, 16).rotateX(-Math.PI / 2), golgeMz);
    this.sahne.add(this.golge);
    this.devGolge = new THREE.Mesh(new THREE.CircleGeometry(1.2, 20).rotateX(-Math.PI / 2), golgeMz);
    this.sahne.add(this.devGolge);
  }

  // ------------------------------------------------------------ Değirmenci

  devKur() {
    // 3,4 m; yuvarlak geniş gövde, kısa kalın kollar, değirmen taşının iki yarısı gibi yassı avuçlar.
    // Model +z'ye bakar.
    // Malzemeler hep saydam kipte (opaklık 1): Çınar'ın önüne geçince soluklaşabilsin, derleme değişmesin.
    const mz = (r) => new THREE.MeshLambertMaterial({ color: r, transparent: true, opacity: 1 });
    this.dGovdeMz = mz(RENK.dev.koyu);
    const basMz = mz(RENK.devBas);
    const avucMz = mz(RENK.devAvuc);
    const yuzMz = mz(RENK.devYuz);
    this.dMzler = [this.dGovdeMz, basMz, avucMz, yuzMz];
    this.dSaydam = 1;
    const kok = new THREE.Group();
    const bacak = (x) => {
      const p = new THREE.Group();
      p.position.set(x, 0.95, 0);
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.25, 0.95, 10).translate(0, -0.475, 0), this.dGovdeMz);
      const ayak = new THREE.Mesh(kutuG(-0.24, 0.24, -0.95, -0.8, -0.2, 0.38), this.dGovdeMz);
      p.add(m, ayak);
      kok.add(p);
      return p;
    };
    this.dBacak = [bacak(-0.5), bacak(0.5)];
    const govde = new THREE.Group();
    govde.position.y = 0.95;
    kok.add(govde);
    const g = new THREE.Mesh(new THREE.SphereGeometry(1.15, 18, 14), this.dGovdeMz);
    g.scale.set(1, 1.02, 0.86);
    g.position.y = 1.0;
    govde.add(g);
    const bas = new THREE.Group();
    bas.position.set(0, 1.95, 0.3);
    govde.add(bas);
    const kafa = new THREE.Mesh(new THREE.SphereGeometry(0.33, 14, 10), basMz);
    kafa.position.set(0, 0.18, 0.12);
    const yuz = new THREE.Mesh(kutuG(-0.2, 0.2, 0.06, 0.24, 0.36, 0.44), yuzMz);
    bas.add(kafa, yuz);
    const kol = (x) => {
      const p = new THREE.Group();
      p.position.set(x, 1.5, 0.1);
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.22, 1, 10).translate(0, -0.5, 0), this.dGovdeMz);
      const avuc = new THREE.Group();
      avuc.add(new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.14, 18), avucMz));
      p.add(m, avuc);
      govde.add(p);
      return { p, m, avuc, s: Math.sign(x) };
    };
    this.dKol = [kol(1.1), kol(-1.1)];
    this.dusman = kok;
    this.dGovde = govde;
    this.dBas = bas;
    this.dYaw = 0;
    this.dFaz = 0;
    this.dPoz = { ...POZ.dik, sag: [...POZ.dik.sag], sol: [...POZ.dik.sol] };
    this.sahne.add(kok);
  }

  // ------------------------------------------------------------ çizim

  boyut(en, boy) {
    this.r.setSize(en, boy, false);
    this.kamera.aspect = en / boy;
    this.kamera.updateProjectionMatrix();
  }

  ciz(d, alfa, onceki) {
    const p = d.oyuncu;
    const e = d.dusman;
    const lerp = (a, b) => a + (b - a) * alfa;
    const px = onceki ? lerp(onceki.px, p.x) : p.x;
    const py = onceki ? lerp(onceki.py, p.y) : p.y;
    const pz = onceki ? lerp(onceki.pz, p.z) : p.z;
    const ex = onceki ? lerp(onceki.ex, e.x) : e.x;
    const ez = onceki && onceki.ez !== undefined ? lerp(onceki.ez, e.z) : e.z;
    const t = d.t;
    const tg = d.t + (alfa - 1) * ADIM;
    const dt = this.sonT === null ? 0 : sinirla(tg - this.sonT, 0, 0.1);
    this.sonT = tg;

    this.cinarCiz(d, px, py, pz, dt);
    this.devCiz(d, ex, ez, dt);
    this.nesneleriCiz(d, t, dt);
    this.cevapCiz(d, t);

    const g = this.kameraGuncelle(d, px, pz, ex, ez, dt);
    this.gorunurlukGuncelle(d, g, px, pz, ex, ez);
    this.ortuculeriSoldur(d, px, py, pz, dt);

    this.r.clippingPlanes = this.kesListe;
    if (!this.isindi) this.isit();
    this.r.render(this.sahne, this.kamera);
    if (this.onGorunur) {
      this.r.autoClear = false;
      this.r.clippingPlanes = this.bosListe;
      this.r.render(this.onSahne, this.kamera);
      this.r.autoClear = true;
      this.r.clippingPlanes = this.kesListe;
    }
  }

  cinarCiz(d, px, py, pz, dt) {
    const p = d.oyuncu;
    const c = this.cinar;
    c.position.set(px, py, pz);
    c.visible = p.durum !== 'olu' || !d.olum || d.olum.t < 0.3;
    // yön: p.aci (0 = +x, π/2 = kameraya doğru); yandan giderken hafif kameraya dönük
    const hedef = Math.atan2(Math.cos(p.aci), Math.sin(p.aci)) - 0.35 * Math.cos(p.aci);
    this.cYaw = dt ? aciYaklas(this.cYaw, hedef, 1 - Math.exp(-dt / 0.07)) : hedef;
    c.rotation.y = this.cYaw;
    // eğilme
    const egik = p.egik ? 1 : 0;
    c.scale.set(1 + 0.06 * egik, 1 - 0.36 * egik, 1 + 0.06 * egik);
    // tutunma ve tırmanma: duvara eğik, kollar yukarıda
    const tutun = p.durum === 'tutunma' || p.durum === 'tirmanma';
    this.cGovde.rotation.x = tutun ? 0.2 : p.durum === 'sendeleme' ? 0.3 : 0;
    const hiz = Math.hypot(p.vx, p.vz);
    const yuru = p.yer && hiz > 0.05 && !tutun;
    this.cFaz += dt * (yuru ? 4 + hiz * 3.2 : 0);
    const s = yuru ? Math.sin(this.cFaz) * Math.min(0.7, 0.25 + hiz * 0.15) : 0;
    this.cBacak[0].rotation.x = s;
    this.cBacak[1].rotation.x = -s;
    for (let i = 0; i < 2; i++) {
      const k = this.cKol[i];
      if (tutun) { k.rotation.x = -2.8; k.rotation.z = 0; }
      else if (!p.yer) { k.rotation.x = -0.6; k.rotation.z = (i ? 1 : -1) * 0.5; }
      else { k.rotation.x = i ? s * 0.8 : -s * 0.8; k.rotation.z = (i ? 1 : -1) * 0.08; }
    }
    this.cGovde.position.y = 0.3 + (yuru ? Math.abs(Math.sin(this.cFaz)) * 0.025 : 0);
    // saklanınca koyulaşır
    const koyu = p.saklaniyor ? 0.42 : 1;
    for (const ad in this.cTemel) this.cMz[ad].color.setHex(this.cTemel[ad]).multiplyScalar(koyu);
    this.cMz.can.color.setHex(d.can.bezli ? RENK.bez : RENK.pirinc).multiplyScalar(koyu);
    const calisFark = d.t - d.can.sonCalis;
    this.canMesh.scale.setScalar(calisFark < 0.8 ? 1 + 0.5 * Math.sin(calisFark * 30) * (1 - calisFark / 0.8) : 1);
    // gölge: altındaki zemine
    this.golge.position.set(px, (p.yer ? py : this.zeminBul(d, px, py, pz)) + 0.03, pz);
    this.golge.visible = c.visible;
  }

  devCiz(d, ex, ez, dt) {
    const e = d.dusman;
    const k = this.dusman;
    k.position.set(ex, e.y, ez);
    const hedefYaw = Math.atan2(e.bx, e.bz);
    this.dYaw = dt ? aciYaklas(this.dYaw, hedefYaw, 1 - Math.exp(-dt / 0.18)) : hedefYaw;
    k.rotation.y = this.dYaw;
    this.dGovdeMz.color.setHex(RENK.dev[DEV_RENK[e.durum] || 'koyu']);

    // poz: hedef poza yumuşak geçiş
    const hedef = POZ[DURUM_POZ[e.durum] || 'dik'];
    const a = dt ? 1 - Math.exp(-dt / 0.15) : 1;
    const pz = this.dPoz;
    for (const ad of ['egil', 'bas', 'yan', 'cok']) pz[ad] = yaklas(pz[ad], hedef[ad], a);
    for (let i = 0; i < 5; i++) { pz.sag[i] = yaklas(pz.sag[i], hedef.sag[i], a); pz.sol[i] = yaklas(pz.sol[i], hedef.sol[i], a); }

    const av = e.durum === 'av';
    const yuru = e.hareket > 0.1;
    this.dFaz += dt * (yuru ? 2.2 + e.hareket * 2.2 : 0);
    const genlik = yuru ? (av ? 0.6 : Math.min(0.4, 0.15 + e.hareket * 0.2)) : 0;
    const s = Math.sin(this.dFaz) * genlik;
    this.dBacak[0].rotation.x = s;
    this.dBacak[1].rotation.x = -s;
    for (const b of this.dBacak) b.scale.y = 1 - pz.cok / 0.95;
    this.dGovde.position.y = 0.95 - pz.cok + (yuru ? Math.abs(Math.cos(this.dFaz)) * 0.06 : 0);
    this.dGovde.rotation.x = pz.egil;
    this.dBas.rotation.x = pz.bas;
    this.dBas.rotation.z = pz.yan;
    // aramada başını iki yana çevirir
    this.dBas.rotation.y = e.durum === 'arama' ? Math.sin(d.t * 1.6) * 0.6 : 0;
    const salla = DURUM_POZ[e.durum] === 'kulak' || e.durum === 'nobet' || e.durum === 'yakaladi' ? 0 : 1;
    for (const kol of this.dKol) {
      const v = kol.s > 0 ? pz.sag : pz.sol;
      const ks = kol.s > 0 && DURUM_POZ[e.durum] === 'kulak' ? 0 : salla;
      kol.p.rotation.x = v[0] + (kol.s > 0 ? -s : s) * 0.6 * ks;
      kol.p.rotation.z = v[1] * kol.s;
      kol.m.scale.y = v[2];
      kol.avuc.position.y = -v[2];
      kol.avuc.rotation.z = v[3] * kol.s;
      kol.avuc.rotation.x = v[4];
    }
    // Çınar'ın önüne geçerse soluklaşır (Çınar hiç kaybolmasın)
    const p = d.oyuncu;
    const onunde = ez > p.z + 0.4 && Math.abs(ex - p.x) < 1.5 && p.y < e.y + 3.4;
    const hedefS = onunde ? 0.35 : 1;
    this.dSaydam = dt ? yaklas(this.dSaydam, hedefS, 1 - Math.exp(-dt / 0.15)) : hedefS;
    for (const m of this.dMzler) { m.opacity = this.dSaydam; m.depthWrite = this.dSaydam > 0.99; }
    const zemin = this.zeminBul(d, ex, e.y + 0.5, ez);
    this.devGolge.position.set(ex, (zemin > -90 ? zemin : e.y) + 0.035, ez);
  }

  nesneleriCiz(d, t, dt) {
    d.sandiklar.forEach((s, i) => this.sandiklar[i].position.set((s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2, (s.z0 + s.z1) / 2));
    d.kapilar.forEach((k, i) => { this.kapaklar[i].position.y = k.y0 + (k.y1 - k.y0) * k.acilma; });
    for (const k of this.kollar) {
      const hedef = d.kollar[k.id] ? -0.9 : 0.6;
      k.aci = dt ? yaklas(k.aci, hedef, 1 - Math.exp(-dt / 0.12)) : hedef;
      k.sap.rotation.z = k.aci;
    }
    // taş ve iç çark aynı hızla döner; dış çark hep döner
    this.tasAci += d.tas.hiz * 1.1 * dt;
    this.tas.rotation.y = this.tasAci;
    if (this.icCark) { this.carkAci -= d.tas.hiz * 0.9 * dt; this.icCark.rotation.z = this.carkAci; }
    if (this.disCark) { this.disCarkAci -= 0.75 * dt; this.disCark.rotation.z = this.disCarkAci; }
    if (this.sicramaNok && this.sicramaNok.visible) {
      const s = this.sicrama;
      const a = this.sicramaNok.geometry.attributes.position;
      for (let i = 0; i < s.n; i++) {
        const f = (s.faz[i] + t * 0.9) % 1;
        const yan = ((i * 0.37) % 1) * 2 - 1;
        a.setXYZ(i, s.x + yan * 2.2 + f * yan * 0.8, 0.15 + f * 1.6 - f * f * 1.7, s.z + f * 0.9 + ((i * 0.53) % 1) * 0.4);
      }
      a.needsUpdate = true;
    }
    // su izleri: kol çekilince görünür ve akar
    const su = !!d.kollar.SU;
    for (const n of this.suIzleri) n.ozelGizle = !su;
    this.dokular.su.offset.y -= dt * 0.35;
    this.dikeySu.offset.y += dt * 1.2;
    this.arkDoku.offset.y -= dt * 0.05;
  }

  cevapCiz(d, t) {
    const cev = d.can.sonCevap;
    if (cev && cev.t !== this.sonCevapT) {
      this.sonCevapT = cev.t;
      this.cevapBas = t;
      const h = cev.hedef;
      const b = this.birikintiSec(h, d.oyuncu);
      this.halkalar.forEach((r, i) => { r.bas = t + i * 0.32; r.m.position.set(b.x, b.y + 0.06, b.z); });
      const tepe = Math.max(h.y + 6, cev.y);
      this.cevapIsik.position.set(h.x, (h.y + tepe) / 2, h.z + 0.25);
      this.cevapIsik.scale.set(1.3, tepe - h.y, 1);
      let en = null;
      let enUz = Infinity;
      for (const z of this.bezler) {
        const uz = Math.hypot(z.x - h.x, z.y - h.y, z.z - h.z);
        if (uz < enUz) { enUz = uz; en = z; }
      }
      if (en) en.bas = t;
    }
    for (const r of this.halkalar) {
      const f = (t - r.bas) / 1.6;
      r.m.visible = f >= 0 && f < 1;
      if (r.m.visible) { r.m.scale.setScalar(0.12 + f * 1.05); r.m.material.opacity = 0.95 * (1 - f); }
    }
    const f = (t - this.cevapBas) / 2;
    this.cevapIsik.visible = f >= 0 && f < 1;
    if (this.cevapIsik.visible) this.cevapIsik.material.opacity = 0.42 * Math.sin(f * Math.PI);
    for (const z of this.bezler) {
      const g = (t - z.bas) / 2;
      if (g >= 0 && g < 1) {
        z.pivot.rotation.z = 0.45 * Math.sin((t - z.bas) * 9) * (1 - g);
        z.pivot.rotation.x = 0.2 * Math.sin((t - z.bas) * 6.5) * (1 - g);
      } else {
        z.pivot.rotation.z = 0;
        z.pivot.rotation.x = 0;
      }
    }
  }

  // hedefe en yakın birikinti; hedefin odasındakini yeğle
  birikintiSec(h, p) {
    const yer = odaBul(this.bolum, h.x, h.z);
    const oda = yer ? yer.oda : p.oda;
    let en = null;
    let enUz = Infinity;
    for (const b of this.birikintiler) {
      const uz = Math.hypot(b.x - h.x, (b.y - h.y) * 1.5, b.z - h.z) + (b.oda === oda ? 0 : 12);
      if (uz < enUz) { enUz = uz; en = b; }
    }
    return en || { x: h.x, y: p.y, z: h.z };
  }

  zeminBul(d, x, y, z) {
    let en = -99;
    for (const k of d.bolum.katilar) {
      if (k.gorunmez || k.tur === 'tavan' || x < k.x0 || x > k.x1 || z < k.z0 || z > k.z1) continue;
      if (k.y1 <= y + 0.01 && k.y1 > en) en = k.y1;
    }
    for (const s of d.sandiklar) if (x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1 && s.y1 <= y + 0.01 && s.y1 > en) en = s.y1;
    return en;
  }

  // ------------------------------------------------------------ kamera

  kameraGuncelle(d, px, pz, ex, ez, dt) {
    const p = d.oyuncu;
    const e = d.dusman;
    const g = this.gorunumBul(p.oda || this.bolum.odalar[0].id, p.alan);
    const kr = g.kam;
    const k = this.kam;
    const ani = k.ilk || !!(d.olum && d.olum.kuruldu && d.olum.t < 0.65);

    let yeniGecis = false;
    if (g !== this.gorunum) {
      if (this.gorunum && !ani) { this.gecis = { eski: this.gorunum, bas: d.t }; yeniGecis = true; }
      this.gorunum = g;
    }
    if (this.gecis && (ani || d.t - this.gecis.bas > GECIS_SURE)) this.gecis = null;

    // z: ölü bölge ±0,6
    if (ani || k.fz === undefined) k.fz = pz;
    else if (Math.abs(pz - k.fz) > 0.6) k.fz = pz - Math.sign(pz - k.fz) * 0.6;
    let kamZ;
    if (kr.sabitZ !== undefined) kamZ = kr.sabitZ;
    else if (kr.zTakip !== undefined) kamZ = k.fz + kr.zTakip;
    else kamZ = kr.zMerkez + (kr.uzak ?? 17) + 0.5 * (k.fz - kr.zMerkez);
    const uzak = Math.max(4, kamZ - k.fz);
    const W = 2 * uzak * Math.tan(YARI_FOV) * this.kamera.aspect;

    // x: ileri bakış 0,2W, ölü bölge ±0,075W; kovalamacada iki figür birlikte
    let hx;
    if (kr.kovalamaca && d.kovalamaca && e.durum === 'av' && Math.abs(ex - px) < W * 0.7) {
      const yon = Math.sign(px - ex) || p.yon;
      hx = 0.6 * px + 0.4 * ex + yon * 0.08 * W;
      k.fx = hx;
    } else {
      hx = px + p.yon * 0.2 * W;
      const olu = 0.075 * W;
      if (ani || k.fx === undefined) k.fx = hx;
      else if (Math.abs(hx - k.fx) > olu) k.fx = hx - Math.sign(hx - k.fx) * olu;
    }
    let tx = k.fx;
    if (kr.xMin !== undefined) tx = Math.max(kr.xMin, tx);
    if (kr.xMax !== undefined) tx = Math.min(kr.xMax, tx);

    const kes = g.kesTakip !== undefined ? pz + g.kesTakip : g.kes ?? 99;
    const hedef = [tx, kr.y ?? 1.2, k.fz, kamZ, kr.egim ?? 4, kes, g.sol ?? tx - 60, g.sag ?? tx + 60, kr.sapma ?? 0];
    if (ani || !k.s1) {
      k.s1 = [...hedef];
      k.s2 = [...hedef];
      k.ilk = false;
    } else {
      // derinlik kapısı: bebek evi kesimi süpürülmez, hemen yeni odanınkine geçer (ara duvar Çınar'ın önünü
      // kapatmaz; öne çıkarken yeni odanın eşyaları arkadan büyüyerek gelmez). Kamera yine yumuşak kayar.
      if (yeniGecis) {
        const eski = this.gecis.eski;
        const derin = eski.kes !== undefined && g.kes !== undefined ? Math.abs(eski.kes - g.kes) > 0.5 : true;
        this.gecis.yanal = !derin;
        if (derin && (KES_ANI || hedef[5] > k.s2[5])) {
          // yan kesimler de: eski odanın kesimle silinen yanları havada şerit bırakmasın
          for (const i of [5, 6, 7]) k.s1[i] = k.s2[i] = hedef[i];
        } else if (!derin) {
          // yan geçiş (kemer): iki oda birlikte görünür, yan kesim kamerayla birlikte yeni odaya kayar
          k.s1[6] = k.s2[6] = Math.min(k.s2[6], hedef[6]);
          k.s1[7] = k.s2[7] = Math.max(k.s2[7], hedef[7]);
        }
      }
      // iki kademeli üstel yaklaşım: kesme yok, ani başlamaz
      const a = 1 - Math.exp(-dt / (this.gecis ? TAU_GECIS : TAU_ODA));
      for (let i = 0; i < hedef.length; i++) {
        k.s1[i] += (hedef[i] - k.s1[i]) * a;
        k.s2[i] += (k.s1[i] - k.s2[i]) * a;
      }
    }
    // kamera bakış noktasının (x, y, bakZ) önünde D kadar, egim kadar yukarıda; sapma: yatayda bakış noktası çevresinde döner
    const [x, y, bakZ, z, egim, , , , sapma] = k.s2;
    const D = Math.max(4, z - bakZ);
    const ps = sapma * DERECE;
    this.kamera.position.set(x + Math.sin(ps) * D, y + Math.tan(egim * DERECE) * D, bakZ + Math.cos(ps) * D);
    this.kamera.lookAt(x, y, bakZ);
    this.sahne.fog.near = D + 3;
    this.sahne.fog.far = D + 21;
    k.kesHedef = kes;
    return g;
  }

  // Test için: Çınar ekranın neresinde, boyu ekranın yüzde kaçı, opak (solmayan) bir kutunun arkasında mı
  cinarDurumu(d) {
    const p = d.oyuncu;
    this.kamera.updateMatrixWorld();
    const c = this.kamera.position;
    const yansit = (y) => new THREE.Vector3(p.x, y, p.z).project(this.kamera);
    const ayak = yansit(p.y);
    const bas = yansit(p.y + 1.1);
    const kes = this.kesDuz.constant;
    const sol = -this.solDuz.constant;
    const sag = this.sagDuz.constant;
    let ortulu = 0;
    let orten = null;
    for (const h of p.egik ? [0.25, 0.55] : [0.3, 0.65, 0.95]) {
      for (const n of this.nesneler) {
        const b = n.sandikNo !== undefined ? d.sandiklar[n.sandikNo] : n.kutu;
        if (!b || b.tur === 'cerceve' || !n.o.visible || (n.opak !== undefined && n.opak < 0.9)) continue;
        const z1 = Math.min(b.z1, kes);
        const x0 = Math.max(b.x0, sol);
        const x1 = Math.min(b.x1, sag);
        if (z1 <= b.z0 || x1 <= x0) continue;
        if (parcaKutu(c.x, c.y, c.z, p.x, p.y + h, p.z, x0, x1, b.y0, b.y1, b.z0, z1)) { ortulu++; orten = b.id || b.tur || `${b.x0.toFixed(1)}..${b.x1.toFixed(1)}|${b.y0.toFixed(1)}..${b.y1.toFixed(1)}|${b.z0.toFixed(1)}..${b.z1.toFixed(1)}`; break; }
      }
    }
    return { x: (ayak.x + 1) * 50, ayak: (ayak.y + 1) * 50, bas: (bas.y + 1) * 50, boy: (bas.y - ayak.y) * 50, ortulu, orten };
  }

  ortuculeriSoldur(d, px, py, pz, dt) {
    const c = this.kamera.position;
    const kes = this.kesDuz.constant;
    const sol = -this.solDuz.constant;
    const sag = this.sagDuz.constant;
    const p = d.oyuncu;
    const hs = p.egik || p.saklaniyor ? [0.25, 0.55] : [0.3, 0.65, 0.95];
    const a = dt > 0 ? 1 - Math.exp(-dt / TAU_SOLMA) : 1;
    for (const n of this.solanlar) {
      let hedef = 1;
      const b = n.sandikNo !== undefined ? d.sandiklar[n.sandikNo] : n.k;
      if (n.o.visible && b.z1 > pz - 0.2) {
        const z1 = Math.min(b.z1, kes);
        const x0 = Math.max(b.x0, sol);
        const x1 = Math.min(b.x1, sag);
        if (z1 > b.z0 && x1 > x0) {
          for (const h of hs) if (parcaKutu(c.x, c.y, c.z, px, py + h, pz, x0, x1, b.y0, b.y1, b.z0, z1)) { hedef = SOLUK; break; }
        }
      }
      const once = n.opak;
      n.opak += (hedef - n.opak) * a;
      if (n.opak > 0.985) n.opak = 1;
      if (n.opak === once) continue;
      if (!n.mzler) {
        n.mzler = [];
        n.o.traverse((m) => { if (m.isMesh) n.mzler.push([m, m.material, m.material.clone()]); });
      }
      for (const [m, asil, kopya] of n.mzler) {
        if (n.opak < 1) { kopya.transparent = true; kopya.opacity = n.opak * (asil.opacity ?? 1); m.material = kopya; } else m.material = asil;
      }
    }
  }

  gorunurlukGuncelle(d, g, px, pz, ex, ez) {
    const k = this.kam;
    // Değirmenci: bulunduğu oda bu görünümde çiziliyor mu
    const yer = odaBul(this.bolum, d.dusman.x, d.dusman.z);
    if (yer) this.devOda = yer.oda;
    const gec = this.gecis;
    const devVar = !!this.devOda && (g.devGruplar.includes(this.devOda) || (gec && gec.yanal && gec.eski.devGruplar.includes(this.devOda)));
    this.dusman.visible = devVar;
    this.devGolge.visible = devVar;

    // kesim: oda kuralı (yumuşak), Çınar'ı ve görünen devi asla kesmez
    let kes = Math.max(k.s2[5], pz + 0.6);
    if (devVar) kes = Math.max(kes, ez + 1.3);
    this.kesDuz.constant = kes;
    let sol = Math.min(k.s2[6], px - 0.6);
    let sag = Math.max(k.s2[7], px + 0.6);
    if (devVar) { sol = Math.min(sol, ex - 1.3); sag = Math.max(sag, ex + 1.3); }
    this.solDuz.constant = -sol;
    this.sagDuz.constant = sag;
    let kesHedef = Math.max(k.kesHedef, pz + 0.6);
    if (devVar) kesHedef = Math.max(kesHedef, ez + 1.3);

    // nesneler: yeni görünümünkiler hemen; eski görünümün yalnız kesimle silinecek olanları geçiş boyunca
    // kola bağlı ışık (savak kapısı): kol çekilene kadar yok
    for (const s of this.isiklar) if (s.kol) for (const n of s.ns) n.ozelGizle = !d.kollar[s.kol];
    const yeni = g.bit;
    const eski = gec ? gec.eski.bit : 0;
    let on = false;
    for (const n of this.nesneler) {
      // eski görünümün kesimle silinecek kutuları: Çınar'ın önünde kalan duvar (ara duvar) hemen gider
      let v = (n.maske & yeni) !== 0 || ((n.maske & eski) !== 0 && (gec.yanal || (n.z1 > kesHedef && n.o.parent !== this.onSahne && !(n.duvar && n.z0 > pz - 0.3))));
      if (n.ozelGizle) v = false;
      // kemer tavanı: altındaki Çınar yukarıdan bakan kameradan görünsün (çatısı kaldırılmış gibi)
      if (v && n.kemer && px > n.kemer.x0 - 0.3 && px < n.kemer.x1 + 0.3 && pz > n.kemer.z0 - 0.1 && pz < n.kemer.z1 + 0.1) v = false;
      n.o.visible = v;
      if (v && n.o.parent === this.onSahne) on = true;
    }
    this.onGorunur = on;
    // odak ışığı: görünen odak ışıklarından kameraya en yakını
    let en = null;
    let enUz = Infinity;
    for (const s of this.isiklar) {
      if (!s.ns[0].o.visible) continue;
      const uz = Math.abs(s.x - k.s2[0]) + Math.abs(s.z - k.s2[2]) * 0.5;
      if (uz < enUz) { enUz = uz; en = s; }
    }
    // görünürlük değil şiddet: ışık sayısı değişirse bütün gölgelendiriciler yeniden derlenir (takılma)
    this.odakIsik.intensity = en && enUz < 22 ? 9 : 0;
    if (en) {
      this.odakIsik.position.set(en.x, en.y + (en.ay ? 1.2 : 0.4), en.z + 0.3);
      this.odakIsik.color.setHex(en.renk);
    }
    if (this.sicramaNok) this.sicramaNok.visible = this.sicramaNok.visible && Math.abs(k.s2[0] - this.sicrama.x) < 20;
  }
}
