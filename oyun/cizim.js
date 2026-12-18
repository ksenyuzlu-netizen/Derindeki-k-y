// Gri kutu çizimi (three.js). Simülasyonun durumunu okur, hiçbir şeyi değiştirmez.
import * as THREE from 'three';

const RENK = {
  arka: 0x1b1f24,
  sis: 0x1b1f24,
  zemin: 0x5d636b,
  blok: 0x6d737b,
  kiris: 0x8b7b5d,
  tavan: 0x474c53,
  duvar: 0x50555c,
  basamak: 0x737980,
  cukur: 0x15171a,
  tas: 0x8f8a80,
  engel: 0x7d6c50,
  sandik: 0x8a6a42,
  kapi: 0x5a4a38,
  camur: 0x3a2f24,
  saklanma: 0x6b5a44,
  yelek: 0x2f5a3c, // MODELLER: çam yeşili yelek
  ten: 0xd8b89a,
  bez: 0x8a7f6a,
  pirinc: 0xc9a23a,
  dusman: { devriye: 0x3c4048, kusku: 0x9a7a2a, yuru: 0x7a6a3a, arama: 0x7a6a3a, av: 0x8a2c22, yakaladi: 0x8a2c22 },
  su: 0xa9bdcf,
  isik: 0xeadcbf, // uzak ışık / cevap
};

function kutuMesh(k, renk, malzemeler) {
  const g = new THREE.BoxGeometry(k.x1 - k.x0, k.y1 - k.y0, k.z1 - k.z0);
  if (!malzemeler[renk]) malzemeler[renk] = new THREE.MeshLambertMaterial({ color: renk });
  const m = new THREE.Mesh(g, malzemeler[renk]);
  m.position.set((k.x0 + k.x1) / 2, (k.y0 + k.y1) / 2, (k.z0 + k.z1) / 2);
  return m;
}

export class Cizim {
  constructor(tuval, bolum) {
    this.bolum = bolum;
    this.r = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: 'high-performance' });
    this.r.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, 2));
    this.r.setClearColor(RENK.arka);
    this.sahne = new THREE.Scene();
    this.sahne.fog = new THREE.Fog(RENK.sis, 16, 34);
    this.kamera = new THREE.PerspectiveCamera(30, 16 / 9, 0.5, 80);
    this.kameraUzak = 15.5; // Çınar ekran yüksekliğinin ~%13'ü (TASARIM 4: %10–14)
    this.kam = { x: 0, y: 1, ilk: true };

    this.sahne.add(new THREE.HemisphereLight(0xd4dbe2, 0x3a3530, 1.5));
    const gunes = new THREE.DirectionalLight(0xfff2e0, 1.3);
    gunes.position.set(-6, 12, 10);
    this.sahne.add(gunes);

    const mz = {};
    this.mz = mz;
    // arka duvar
    const arka = new THREE.Mesh(new THREE.PlaneGeometry(200, 40), new THREE.MeshLambertMaterial({ color: 0x2a2e34 }));
    arka.position.set(90, -5, -1.5);
    this.sahne.add(arka);
    for (const k of bolum.katilar) {
      if (k.gorunmez) continue;
      this.sahne.add(kutuMesh(k, RENK[k.tur] ?? RENK.blok, mz));
    }
    for (const c of bolum.camurlar) {
      const m = kutuMesh({ x0: c.x0, x1: c.x1, y0: c.y, y1: c.y + 0.03, z0: -1.5, z1: 1.5 }, RENK.camur, mz);
      this.sahne.add(m);
    }
    // saklanma yerleri: üstü ve arkası kapalı, önü alçak kenarlı devrik sandık
    for (const s of bolum.saklanmalar) {
      const grup = new THREE.Group();
      const kal = 0.06;
      grup.add(kutuMesh({ x0: s.x0, x1: s.x1, y0: s.y1 - kal, y1: s.y1, z0: s.z0, z1: s.z1 }, RENK.saklanma, mz));
      grup.add(kutuMesh({ x0: s.x0, x1: s.x1, y0: s.y0, y1: s.y1, z0: s.z0, z1: s.z0 + kal }, RENK.saklanma, mz));
      grup.add(kutuMesh({ x0: s.x0, x1: s.x1, y0: s.y0, y1: s.y0 + 0.35, z0: s.z1 - kal, z1: s.z1 }, RENK.saklanma, mz));
      this.sahne.add(grup);
    }
    // su birikintileri
    this.birikintiler = bolum.birikintiler.map((b) => {
      const m = new THREE.Mesh(new THREE.CircleGeometry(0.7, 24), new THREE.MeshLambertMaterial({ color: 0x2f3a44 }));
      m.rotation.x = -Math.PI / 2;
      m.position.set(b.x, b.y + 0.035, b.z);
      this.sahne.add(m);
      return b;
    });
    this.halkalar = [];
    const halkaMz = new THREE.MeshBasicMaterial({ color: RENK.su, transparent: true, opacity: 0.8 });
    for (let i = 0; i < 6; i++) {
      const h = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 32), halkaMz.clone());
      h.rotation.x = -Math.PI / 2;
      h.visible = false;
      this.sahne.add(h);
      this.halkalar.push({ m: h, bas: -99 });
    }
    // cevabın ışığı: yukarıdan, cevap yönünde soluk bir ışık sütunu
    this.cevapIsik = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 10), new THREE.MeshBasicMaterial({ color: RENK.isik, transparent: true, opacity: 0, depthWrite: false }));
    this.sahne.add(this.cevapIsik);
    this.sonCevapT = -99;

    // sandıklar, kapı, kol, taş
    this.sandiklar = bolum.sandiklar.map((s) => { const m = kutuMesh(s, RENK.sandik, mz); this.sahne.add(m); return m; });
    this.kapi = kutuMesh(bolum.kapi, RENK.kapi, mz);
    this.sahne.add(this.kapi);
    const kol = new THREE.Group();
    kol.add(kutuMesh({ x0: -0.08, x1: 0.08, y0: 0, y1: 0.5, z0: -0.08, z1: 0.08 }, 0x404040, mz));
    this.kolSap = kutuMesh({ x0: -0.04, x1: 0.04, y0: 0, y1: 0.6, z0: -0.04, z1: 0.04 }, 0xb0a070, mz);
    this.kolSap.position.y = 0.5;
    kol.add(this.kolSap);
    kol.position.set(bolum.kol.x, bolum.kol.y, bolum.kol.z);
    this.sahne.add(kol);
    this.tas = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.35, 20), new THREE.MeshLambertMaterial({ color: 0xa8a296 }));
    this.tas.position.set(bolum.tas.x, -3.3 + 0.18, bolum.tas.z);
    this.sahne.add(this.tas);
    this.tasCentik = kutuMesh({ x0: 0.5, x1: 0.95, y0: 0.18, y1: 0.22, z0: -0.08, z1: 0.08 }, 0x504a40, mz);
    this.tas.add(this.tasCentik);
    this.tasCentik.position.y = 0;

    // Çınar
    this.cinar = new THREE.Group();
    this.govde = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.35, 4, 10), new THREE.MeshLambertMaterial({ color: RENK.yelek }));
    this.govde.position.y = 0.42;
    this.bas = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), new THREE.MeshLambertMaterial({ color: RENK.ten }));
    this.bas.position.y = 0.9;
    this.can = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshLambertMaterial({ color: RENK.bez }));
    this.can.position.set(0.12, 0.58, 0.18);
    this.cinar.add(this.govde, this.bas, this.can);
    this.sahne.add(this.cinar);
    this.golge = new THREE.Mesh(new THREE.CircleGeometry(0.28, 16), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35 }));
    this.golge.rotation.x = -Math.PI / 2;
    this.sahne.add(this.golge);

    // düşman
    this.dusman = new THREE.Group();
    this.dGovdeMz = new THREE.MeshLambertMaterial({ color: RENK.dusman.devriye });
    const dg = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.3, 0.8), this.dGovdeMz);
    dg.position.y = 1.15 + 0.7;
    const bacak1 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.8, 0.3), this.dGovdeMz);
    bacak1.position.set(-0.25, 0.4, 0);
    const bacak2 = bacak1.clone();
    bacak2.position.x = 0.25;
    this.dBacak = [bacak1, bacak2];
    const db = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 10), new THREE.MeshLambertMaterial({ color: 0x8a8070 }));
    db.position.y = 3.15;
    this.dKol = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.2, 0.22), this.dGovdeMz);
    this.dKol.geometry.translate(0, -0.6, 0);
    this.dKol.position.set(0.6, 2.8, 0.2);
    this.dYuz = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.4), new THREE.MeshBasicMaterial({ color: 0x1a1a1a }));
    this.dYuz.position.set(0.33, 3.15, 0);
    this.dusman.add(dg, bacak1, bacak2, db, this.dKol, this.dYuz);
    this.sahne.add(this.dusman);
  }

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
    const t = d.t;

    // Çınar
    this.cinar.position.set(px, py, pz);
    this.cinar.visible = p.durum !== 'olu' || !d.olum || d.olum.t < 0.3;
    const egik = p.egik ? 0.64 : 1;
    this.cinar.scale.set(1, egik, 1);
    this.cinar.rotation.y = p.yon > 0 ? 0.35 : Math.PI - 0.35;
    if (p.durum === 'tutunma' || p.durum === 'tirmanma') this.cinar.rotation.z = -0.15 * p.yon;
    else this.cinar.rotation.z = 0;
    this.govde.material.color.setHex(p.saklaniyor ? 0x1e3a28 : RENK.yelek);
    this.can.material.color.setHex(d.can.bezli ? RENK.bez : RENK.pirinc);
    const calisFark = t - d.can.sonCalis;
    this.can.scale.setScalar(calisFark < 0.8 ? 1 + 0.5 * Math.sin(calisFark * 30) * (1 - calisFark / 0.8) : 1);
    // gölge: altındaki zemine
    this.golge.position.set(px, (p.yer ? py : this.zeminBul(d, px, py, pz)) + 0.02, pz);

    // düşman
    this.dusman.position.set(ex, e.y, e.z);
    this.dusman.rotation.y = e.yon > 0 ? 0 : Math.PI;
    this.dGovdeMz.color.setHex(RENK.dusman[e.durum] ?? RENK.dusman.devriye);
    const yuruyor = e.hareket > 0.1;
    const adimFaz = yuruyor ? Math.sin(t * (e.durum === 'av' ? 14 : 7)) : 0;
    this.dBacak[0].rotation.z = adimFaz * 0.4;
    this.dBacak[1].rotation.z = -adimFaz * 0.4;
    // kuşkuda eli kulağına (TASARIM 5.3); avda öne eğilir ve uzanır
    if (e.durum === 'kusku') { this.dKol.rotation.z = 2.6; this.dKol.position.set(0.1, 2.9, 0.45); }
    else if (e.durum === 'av' || e.durum === 'yakaladi') { this.dKol.rotation.z = 1.4; this.dKol.position.set(0.5, 2.6, 0.2); }
    else { this.dKol.rotation.z = adimFaz * 0.2; this.dKol.position.set(0.1, 2.8, 0.5); }
    this.dusman.rotation.z = e.durum === 'av' ? -0.12 * e.yon : 0;

    // sandık, kapı, kol, taş
    d.sandiklar.forEach((s, i) => this.sandiklar[i].position.set((s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2, (s.z0 + s.z1) / 2));
    const k = d.kapi;
    this.kapi.position.y = (k.y0 + k.y1) / 2 + (k.y1 - k.y0) * k.acilma;
    this.kolSap.rotation.z = d.kol.cekildi ? -0.9 : 0.6;
    if (d.tas.calisiyor && !d.tas.durdu) this.tas.rotation.y += 0.03;

    // ablanın cevabı: halkalar ve ışık
    const cev = d.can.sonCevap;
    if (cev && cev.t !== this.sonCevapT) {
      this.sonCevapT = cev.t;
      const b = this.birikintiSec(cev, p);
      this.halkalar.forEach((h, i) => { h.bas = t + i * 0.35; h.m.position.set(b.x, b.y + 0.05, b.z); });
      this.cevapIsik.position.set(cev.x, py + 5, -1.2);
    }
    for (const h of this.halkalar) {
      const f = (t - h.bas) / 1.6;
      h.m.visible = f >= 0 && f < 1;
      if (h.m.visible) { h.m.scale.setScalar(0.15 + f * 0.9); h.m.material.opacity = 0.8 * (1 - f); }
    }
    const isikF = cev ? (t - cev.t) / 2 : 9;
    this.cevapIsik.material.opacity = isikF >= 0 && isikF < 1 ? 0.18 * Math.sin(isikF * Math.PI) : 0;

    this.kameraGuncelle(d, px, py, ex);
    this.r.render(this.sahne, this.kamera);
  }

  birikintiSec(cev, p) {
    let en = null;
    let enUz = Infinity;
    for (const b of this.birikintiler) {
      const uz = Math.abs(b.x - cev.hedefX) + Math.abs(b.y - p.y) * 3;
      if (uz < enUz) { enUz = uz; en = b; }
    }
    if (en && Math.abs(en.x - p.x) < 15) return en;
    return { x: p.x + cev.yon * 3, y: p.y, z: 0.8 };
  }

  zeminBul(d, x, y, z) {
    let en = -99;
    for (const k of d.bolum.katilar) {
      if (k.gorunmez || x < k.x0 || x > k.x1 || z < k.z0 || z > k.z1) continue;
      if (k.y1 <= y + 0.01 && k.y1 > en) en = k.y1;
    }
    for (const s of d.sandiklar) if (x >= s.x0 && x <= s.x1 && s.y1 <= y + 0.01 && s.y1 > en) en = s.y1;
    return en;
  }

  kameraGuncelle(d, px, py, ex) {
    const p = d.oyuncu;
    const H = 2 * this.kameraUzak * Math.tan((15 * Math.PI) / 180);
    const W = H * this.kamera.aspect;
    let hedefX = px + p.yon * W * 0.2; // gidilen yönde ekranın %20'si (Ö15)
    if (d.kovalamaca && Math.abs(ex - px) < W * 0.7 && d.dusman.durum === 'av') {
      hedefX = px * 0.6 + ex * 0.4 + W * 0.08; // kovalayanı da göster (Ö59)
    }
    const hedefY = py + H * 0.12;
    const k = this.kam;
    if (k.ilk || (d.olum && d.olum.kuruldu && d.olum.t < 0.65)) { k.x = hedefX; k.y = hedefY; k.ilk = false; }
    const olu = W * 0.075; // yatay ölü bölge %15 (Ö16)
    const fark = hedefX - k.x;
    if (Math.abs(fark) > olu) k.x += (fark - Math.sign(fark) * olu) * 0.06;
    // dikeyde: yerdeyken 0,3–0,5 sn'de otur; havadayken ancak kadrajdan çıkacaksa izle (Ö16)
    const dy = hedefY - k.y;
    if (p.yer || p.durum !== 'serbest') k.y += dy * 0.12;
    else if (Math.abs(dy) > H * 0.3) k.y += (dy - Math.sign(dy) * H * 0.3) * 0.2;
    this.kamera.position.set(k.x, k.y + 0.8, this.kameraUzak);
    this.kamera.lookAt(k.x, k.y, 0);
  }
}
