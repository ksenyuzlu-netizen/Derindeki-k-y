// Dokunmatik ve klavye girdisi.
// Sol %40: serbest çubuk (ilk dokunulan yerde belirir, yarıçap 64 pt). Sağda 3 tuş: Zıpla, Tut, Çan.
// Üç parmakla sol üste dokunmak kare hızı göstergesini açıp kapar (KARARLAR K11).

const YARICAP = 64;

export class Girdi {
  constructor({ kok, cubukTaban, cubukTopuz, tuslar, fpsDegistir }) {
    this.kok = kok;
    this.taban = cubukTaban;
    this.topuz = cubukTopuz;
    this.tuslar = tuslar; // { zipla, tut, can } öğeleri
    this.fpsDegistir = fpsDegistir;
    this.cubuk = null; // { id, ox, oy, x, y }
    this.basili = new Map(); // dokunuş id -> tuş adı
    this.klavye = new Set();
    this.durum = { x: 0, y: 0, zipla: false, tut: false, can: false };

    const sec = { passive: false };
    kok.addEventListener('touchstart', (e) => this.dokunBasla(e), sec);
    kok.addEventListener('touchmove', (e) => this.dokunHareket(e), sec);
    kok.addEventListener('touchend', (e) => this.dokunBitir(e), sec);
    kok.addEventListener('touchcancel', (e) => this.dokunBitir(e), sec);
    addEventListener('keydown', (e) => { this.klavye.add(e.code); if (e.code === 'KeyF') this.fpsDegistir(); if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault(); });
    addEventListener('keyup', (e) => this.klavye.delete(e.code));
    addEventListener('blur', () => this.sifirla());
  }

  sifirla() {
    this.cubuk = null;
    this.basili.clear();
    this.klavye.clear();
    this.taban.style.display = 'none';
    for (const t of Object.values(this.tuslar)) t.classList.remove('basili');
  }

  tusBul(x, y) {
    for (const [ad, el] of Object.entries(this.tuslar)) {
      const r = el.getBoundingClientRect();
      const pay = 14;
      if (x >= r.left - pay && x <= r.right + pay && y >= r.top - pay && y <= r.bottom + pay) return ad;
    }
    return null;
  }

  dokunBasla(e) {
    e.preventDefault();
    if (e.touches.length >= 3) {
      const sol = [...e.touches].every((t) => t.clientX < innerWidth * 0.5 && t.clientY < innerHeight * 0.6);
      if (sol) { this.fpsDegistir(); return; }
    }
    for (const t of e.changedTouches) {
      const tus = this.tusBul(t.clientX, t.clientY);
      if (tus) {
        this.basili.set(t.identifier, tus);
        this.tuslar[tus].classList.add('basili');
        continue;
      }
      if (t.clientX < innerWidth * 0.4 && !this.cubuk) {
        this.cubuk = { id: t.identifier, ox: t.clientX, oy: t.clientY, x: 0, y: 0 };
        this.taban.style.display = 'block';
        this.taban.style.transform = `translate(${t.clientX - YARICAP}px, ${t.clientY - YARICAP}px)`;
        this.topuz.style.transform = 'translate(0px, 0px)';
      }
    }
  }

  dokunHareket(e) {
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (!this.cubuk || t.identifier !== this.cubuk.id) continue;
      let dx = t.clientX - this.cubuk.ox;
      let dy = t.clientY - this.cubuk.oy;
      const uz = Math.hypot(dx, dy);
      if (uz > YARICAP) {
        // çubuk parmağı izler: yön değişince hemen tepki versin
        const fazla = uz - YARICAP;
        this.cubuk.ox += (dx / uz) * fazla;
        this.cubuk.oy += (dy / uz) * fazla;
        dx = t.clientX - this.cubuk.ox;
        dy = t.clientY - this.cubuk.oy;
        this.taban.style.transform = `translate(${this.cubuk.ox - YARICAP}px, ${this.cubuk.oy - YARICAP}px)`;
      }
      this.cubuk.x = dx / YARICAP;
      this.cubuk.y = -dy / YARICAP;
      this.topuz.style.transform = `translate(${dx}px, ${dy}px)`;
    }
  }

  dokunBitir(e) {
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (this.cubuk && t.identifier === this.cubuk.id) {
        this.cubuk = null;
        this.taban.style.display = 'none';
      }
      const tus = this.basili.get(t.identifier);
      if (tus) {
        this.basili.delete(t.identifier);
        if (![...this.basili.values()].includes(tus)) this.tuslar[tus].classList.remove('basili');
      }
    }
  }

  oku() {
    const k = this.klavye;
    let x = this.cubuk ? this.cubuk.x : 0;
    let y = this.cubuk ? this.cubuk.y : 0;
    const sag = k.has('ArrowRight') || k.has('KeyD');
    const sol = k.has('ArrowLeft') || k.has('KeyA');
    if (sag !== sol) {
      const buyukluk = k.has('ShiftLeft') || k.has('ShiftRight') ? 1 : k.has('ControlLeft') || k.has('AltLeft') ? 0.3 : 0.55;
      x = sag ? buyukluk : -buyukluk;
    }
    const yuk = k.has('ArrowUp') || k.has('KeyW');
    const asa = k.has('ArrowDown') || k.has('KeyS');
    if (yuk !== asa) y = yuk ? 1 : -1;
    const basili = new Set(this.basili.values());
    const d = this.durum;
    d.x = Math.max(-1, Math.min(1, x));
    d.y = Math.max(-1, Math.min(1, y));
    d.zipla = basili.has('zipla') || k.has('Space');
    d.tut = basili.has('tut') || k.has('KeyE') || k.has('KeyK');
    d.can = basili.has('can') || k.has('KeyQ') || k.has('KeyL');
    return d;
  }
}
