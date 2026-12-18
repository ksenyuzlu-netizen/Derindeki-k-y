// Ses: simülasyon olaylarını seslere çevirir ve her sesi kaydeder (ses olay kaydı testi).
// Sesler kodla üretilir (Web Audio). Kimlikler docs/SES.md'dekilerdir; SES-GRİ-* yalnız gri kutuda.
// Arka uç ikidir: WebSesArka (tarayıcı) ve SahteArka (Node testi, sanal saat).

const CAN_HZ = 587.33; // Re5

// yol: SES.md 1.1; sure: tek seferlik sesin süresi (sn); dongu: sürekli ses; en: aynı anda en çok
export const SESLER = {
  'SES-ÇNR-01': { ad: 'ayak çamur', yol: 'cinar', sure: 0.25, en: 3 },
  'SES-ÇNR-03': { ad: 'ayak taş', yol: 'cinar', sure: 0.18, en: 3 },
  'SES-ÇNR-10': { ad: 'zıplama, iniş', yol: 'cinar', sure: 0.2, en: 2 },
  'SES-ÇNR-11': { ad: 'tutunma, tırmanma', yol: 'cinar', sure: 0.25, en: 2 },
  'SES-ÇNR-12': { ad: 'sendeleme', yol: 'cinar', sure: 0.4, en: 1 },
  'SES-ÇNR-13': { ad: 'ölümcül düşme', yol: 'cinar', sure: 0.3, en: 1 },
  'SES-ÇNR-14': { ad: 'itme-çekme', yol: 'cinar', dongu: true, en: 1 },
  'SES-ÇNR-16': { ad: 'saklanmaya girme', yol: 'cinar', sure: 0.3, en: 1 },
  'SES-ÇAN-01': { ad: 'bez açma', yol: 'can', sure: 0.4, en: 1 },
  'SES-ÇAN-02': { ad: 'bez sarma', yol: 'can', sure: 0.4, en: 1 },
  'SES-ÇAN-03': { ad: 'çalış', yol: 'can', sure: 2.8, en: 2 },
  'SES-ÇAN-04': { ad: 'çınlama', yol: 'can', sure: 0.3, en: 1 },
  'SES-ÇAN-05': { ad: 'ablanın cevabı', yol: 'isaret', sure: 1.8, en: 1 },
  'SES-TAŞ-01': { ad: 'taş dönüşü', yol: 'isaret', dongu: true, en: 1 },
  'SES-TAŞ-02': { ad: 'gıcırtı', yol: 'isaret', sure: 1.5, en: 1 },
  'SES-TAŞ-03': { ad: 'taş durma', yol: 'isaret', sure: 0.6, en: 1 },
  'SES-TAŞ-04': { ad: 'taş kalkış', yol: 'isaret', sure: 0.6, en: 1 },
  'SES-DEĞ-01': { ad: 'düşman adımı', yol: 'dusman', sure: 0.4, en: 2 },
  'SES-DEĞ-02': { ad: 'düşman sakin', yol: 'dusman', sure: 0.8, en: 1 },
  'SES-DEĞ-03': { ad: 'düşman kuşku', yol: 'dusman', sure: 1.0, en: 1 },
  'SES-DEĞ-04': { ad: 'düşman av', yol: 'dusman', sure: 1.0, en: 1 },
  'SES-DEV-01': { ad: 'yakalama', yol: 'dusman', sure: 0.6, en: 1 },
  'SES-ÖLM-01': { ad: 'kararma', yol: 'arayuz', sure: 0.6, en: 1 },
  'SES-ARY-01': { ad: 'açılış dokunuşu', yol: 'arayuz', sure: 0.5, en: 1 },
  'SES-GRİ-01': { ad: 'kol', yol: 'isaret', sure: 0.3, en: 1 },
  'SES-GRİ-02': { ad: 'kapı', yol: 'isaret', sure: 1.0, en: 1 },
};

export const EN_COK_SES = 24; // SES.md 1.3

function olaySesi(o) {
  switch (o.tur) {
    case 'adim': return o.camur ? 'SES-ÇNR-01' : 'SES-ÇNR-03';
    case 'zipla': return 'SES-ÇNR-10';
    case 'inis': return o.yukseklik >= 0.4 ? 'SES-ÇNR-10' : null;
    case 'tutun': case 'tirman': return 'SES-ÇNR-11';
    case 'dusme': return o.yukseklik >= 2.75 ? 'SES-ÇNR-13' : 'SES-ÇNR-12';
    case 'saklan': return 'SES-ÇNR-16';
    case 'can-bez-ac': return 'SES-ÇAN-01';
    case 'can-bez-sar': return 'SES-ÇAN-02';
    case 'can-cal': return 'SES-ÇAN-03';
    case 'can-cinlama': return 'SES-ÇAN-04';
    case 'abla-cevap': return 'SES-ÇAN-05';
    case 'tas-gicirti': return 'SES-TAŞ-02';
    case 'tas-dur': return 'SES-TAŞ-03';
    case 'tas-basla': return 'SES-TAŞ-04';
    case 'dusman-adim': return 'SES-DEĞ-01';
    case 'dusman-sakin': return 'SES-DEĞ-02';
    case 'dusman-kusku': return 'SES-DEĞ-03';
    case 'dusman-av': return 'SES-DEĞ-04';
    case 'yakalanma': return 'SES-DEV-01';
    case 'olum': return 'SES-ÖLM-01';
    case 'kol': return 'SES-GRİ-01';
    case 'kapi': return 'SES-GRİ-02';
    default: return null;
  }
}

export class SesYoneticisi {
  constructor(arka) {
    this.arka = arka;
    this.kayit = [];
    this.donguler = {};
    this.olaySayisi = 0;
    this.atilan = [];
    this.enCokAyni = 0;
  }

  saat() { return this.arka.saat(); }

  etkin() {
    const t = this.saat();
    return this.kayit.filter((k) => k.bitti === null && (k.planBit === null || k.planBit > t - 0.05));
  }

  cal(id, o, dinleyici) {
    const tanim = SESLER[id];
    const t = this.saat();
    const etkin = this.etkin();
    const ayni = etkin.filter((k) => k.id === id);
    if (ayni.length >= tanim.en) {
      // en eskisini kes; bu üst üste binme sayılmaz, kayda "kesildi" yazılır
      const eski = ayni[0];
      eski.kesildi = t;
      eski.tutamak.dur();
    }
    if (etkin.length >= EN_COK_SES) {
      this.atilan.push({ id, t });
      return null;
    }
    const k = {
      id, olay: o ? o.tur : null, yol: tanim.yol,
      bas: t, planBit: tanim.dongu ? null : t + tanim.sure,
      istekDur: null, bitti: null, kesildi: null, tutamak: null,
    };
    k.tutamak = this.arka.cal(id, o, dinleyici, () => { k.bitti = this.saat(); });
    this.kayit.push(k);
    this.enCokAyni = Math.max(this.enCokAyni, this.etkin().length);
    return k;
  }

  dongu(id, acik, yer, dinleyici) {
    const k = this.donguler[id];
    if (acik && !k) this.donguler[id] = this.cal(id, yer, dinleyici);
    if (!acik && k) {
      k.istekDur = this.saat();
      k.tutamak.dur();
      delete this.donguler[id];
    }
    if (acik && k) this.arka.konum?.(k.tutamak, yer, dinleyici);
  }

  // Her simülasyon adımından sonra çağrılır.
  isle(d) {
    const dinleyici = d.oyuncu;
    for (const o of d.olaylar) {
      const id = olaySesi(o);
      if (!id) continue;
      this.olaySayisi++;
      this.cal(id, o, dinleyici);
    }
    this.dongu('SES-TAŞ-01', d.donguler.tas, d.bolum.tas, dinleyici);
    const s = d.sandiklar[0];
    this.dongu('SES-ÇNR-14', d.donguler.itme, s ? { x: (s.x0 + s.x1) / 2, y: s.y0, z: 0 } : null, dinleyici);
  }

  hepsiniSustur() {
    for (const id of Object.keys(this.donguler)) this.dongu(id, false);
  }

  // Ses olay kaydı denetimi: çalmayan, üst üste binen, geç susan ses.
  denetle({ bitisPayi = 0.15, simdi = this.saat() } = {}) {
    const sorun = [];
    if (this.kayit.length < this.olaySayisi - this.atilan.length) sorun.push(`çalmayan: ${this.olaySayisi} olay, ${this.kayit.length} ses`);
    for (const a of this.atilan) if (SESLER[a.id].yol !== 'ortam') sorun.push(`atılan ses: ${a.id} @${a.t.toFixed(2)}`);
    // aynı anda en çok
    const olaylar = [];
    for (const k of this.kayit) {
      const son = k.bitti ?? k.kesildi ?? k.planBit ?? simdi;
      olaylar.push([k.bas, 1, k], [son, -1, k]);
    }
    olaylar.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const sayac = {};
    let toplam = 0;
    for (const [t, f, k] of olaylar) {
      toplam += f;
      sayac[k.id] = (sayac[k.id] || 0) + f;
      if (f > 0 && sayac[k.id] > SESLER[k.id].en) sorun.push(`üst üste: ${k.id} ${sayac[k.id]} kez @${t.toFixed(2)}`);
      if (toplam > EN_COK_SES) sorun.push(`aynı anda ${toplam} ses @${t.toFixed(2)}`);
    }
    for (const k of this.kayit) {
      if (k.kesildi !== null) continue;
      if (k.planBit !== null) {
        if (k.bitti === null && simdi > k.planBit + bitisPayi + 0.5) sorun.push(`bitmeyen: ${k.id} @${k.bas.toFixed(2)}`);
        if (k.bitti !== null && k.bitti > k.planBit + bitisPayi) sorun.push(`geç susan: ${k.id} ${(k.bitti - k.planBit).toFixed(2)} sn geç`);
      } else if (k.istekDur !== null) {
        if (k.bitti === null && simdi > k.istekDur + bitisPayi + 0.5) sorun.push(`susmayan döngü: ${k.id}`);
        if (k.bitti !== null && k.bitti > k.istekDur + bitisPayi) sorun.push(`geç susan döngü: ${k.id} ${(k.bitti - k.istekDur).toFixed(2)} sn`);
      }
    }
    return [...new Set(sorun)];
  }

  ozet() {
    return this.kayit.map((k) => ({ id: k.id, olay: k.olay, bas: +k.bas.toFixed(3), planBit: k.planBit && +k.planBit.toFixed(3), istekDur: k.istekDur && +k.istekDur.toFixed(3), bitti: k.bitti && +k.bitti.toFixed(3), kesildi: k.kesildi && +k.kesildi.toFixed(3) }));
  }
}

// ---------------------------------------------------------------- Node testi için

export class SahteArka {
  constructor(saat) { this.saat = saat; this.bekleyen = []; }
  cal(id, o, dinleyici, bitince) {
    const tanim = SESLER[id];
    const h = { bitis: tanim.dongu ? Infinity : this.saat() + tanim.sure, bitince, bitti: false };
    h.dur = () => { if (!h.bitti) { h.bitti = true; bitince(); } };
    this.bekleyen.push(h);
    return h;
  }
  ilerle() {
    const t = this.saat();
    for (const h of this.bekleyen) if (!h.bitti && h.bitis <= t) { h.bitti = true; h.bitince(); }
    this.bekleyen = this.bekleyen.filter((h) => !h.bitti);
  }
}

// ---------------------------------------------------------------- tarayıcı

export class WebSesArka {
  constructor() {
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    this.ctx = new AC({ latencyHint: 'interactive' });
    const c = this.ctx;
    this.cikis = c.createDynamicsCompressor();
    this.cikis.threshold.value = -6;
    this.cikis.ratio.value = 12;
    this.ana = c.createGain();
    this.ana.gain.value = 0.9;
    this.ana.connect(this.cikis).connect(c.destination);
    const n = c.sampleRate;
    this.gurultuTampon = c.createBuffer(1, n * 2, n);
    const v = this.gurultuTampon.getChannelData(0);
    let s = 1;
    for (let i = 0; i < v.length; i++) { s = (s * 16807) % 2147483647; v[i] = (s / 2147483647) * 2 - 1; }
  }

  saat() { return this.ctx.currentTime; }

  // Uzaklığa göre düzey ve sağ-sol (SES.md: 4 m'de −10 dB, iki katında −6 dB; 15 m'den uzak tiz kısılır)
  konumAyari(yer, dinleyici) {
    if (!yer || !dinleyici) return { kazanc: 1, pan: 0, tiz: 20000 };
    const dx = yer.x - dinleyici.x;
    const dy = (yer.y ?? 0) - dinleyici.y;
    const uz = Math.max(1, Math.hypot(dx, dy));
    return { kazanc: Math.min(1, 4 / uz), pan: Math.max(-0.8, Math.min(0.8, dx / 10)), tiz: uz > 15 ? 1500 : 20000 };
  }

  zincir(yer, dinleyici, duzey) {
    const c = this.ctx;
    const a = this.konumAyari(yer, dinleyici);
    const g = c.createGain();
    g.gain.value = duzey * a.kazanc;
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = a.tiz;
    const p = c.createStereoPanner ? c.createStereoPanner() : null;
    if (p) { p.pan.value = a.pan; g.connect(f).connect(p).connect(this.ana); } else g.connect(f).connect(this.ana);
    return { giris: g, filtre: f, pan: p };
  }

  konum(h, yer, dinleyici) {
    if (!h || !h.z || !yer) return;
    const a = this.konumAyari(yer, dinleyici);
    const t = this.ctx.currentTime;
    h.z.giris.gain.setTargetAtTime(h.duzey * a.kazanc, t, 0.1);
    if (h.z.pan) h.z.pan.pan.setTargetAtTime(a.pan, t, 0.1);
  }

  gurultu(t, sure) {
    const s = this.ctx.createBufferSource();
    s.buffer = this.gurultuTampon;
    s.loop = true;
    s.start(t, (t * 7.3) % 1.5);
    if (sure !== undefined) s.stop(t + sure);
    return s;
  }

  zarf(g, t, ac, tepe, sure) {
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(tepe, t + ac);
    g.gain.exponentialRampToValueAtTime(0.0005, t + sure);
    g.gain.setValueAtTime(0, t + sure);
  }

  cal(id, o, dinleyici, bitince) {
    const c = this.ctx;
    const t = c.currentTime + 0.005;
    const tanim = SESLER[id];
    const yerli = tanim.yol !== 'arayuz' && o;
    const duzey = { cinar: 0.35, can: 0.6, isaret: 0.35, dusman: 0.55, arayuz: 0.35 }[tanim.yol];
    const z = this.zincir(yerli ? o : null, dinleyici, duzey);
    const kaynaklar = [];
    const S = (node) => { kaynaklar.push(node); return node; };
    const sure = tanim.sure ?? 0;

    const tok = (frek, uzun, tepe = 1, hedef = z.giris) => {
      const os = S(c.createOscillator());
      os.frequency.setValueAtTime(frek, t);
      os.frequency.exponentialRampToValueAtTime(frek * 0.5, t + uzun);
      const g = c.createGain();
      this.zarf(g, t, 0.005, tepe, uzun);
      os.connect(g).connect(hedef);
      os.start(t); os.stop(t + uzun);
    };
    const hisirti = (frek, q, uzun, tepe = 1, bas = 0, hedef = z.giris) => {
      const n = S(this.gurultu(t + bas, uzun));
      const f = c.createBiquadFilter();
      f.type = 'bandpass'; f.frequency.value = frek; f.Q.value = q;
      const g = c.createGain();
      this.zarf(g, t + bas, 0.01, tepe, uzun);
      n.connect(f).connect(g).connect(hedef);
    };
    const can = (bas, uzun, tepe, hedef = z.giris, frek = CAN_HZ) => {
      for (const [oran, kat, sonum] of [[1, 1, 1], [2.0, 0.35, 0.6], [2.76, 0.25, 0.45], [5.4, 0.12, 0.25]]) {
        const os = S(c.createOscillator());
        os.frequency.value = frek * oran;
        const g = c.createGain();
        this.zarf(g, t + bas, 0.003, tepe * kat, uzun * sonum);
        os.connect(g).connect(hedef);
        os.start(t + bas); os.stop(t + bas + uzun * sonum);
      }
    };

    switch (id) {
      case 'SES-ÇNR-01': hisirti(350, 1.5, sure, 0.8); tok(90, 0.12, 0.3); break;
      case 'SES-ÇNR-03': {
        const kuvvet = o && o.kademe === 'kosma' ? 1 : o && o.kademe === 'yurume' ? 0.55 : 0.2;
        hisirti(1800, 2, sure, kuvvet); tok(120, 0.08, 0.3 * kuvvet); break;
      }
      case 'SES-ÇNR-10': tok(140, sure, 0.6); hisirti(900, 1, 0.1, 0.4); break;
      case 'SES-ÇNR-11': hisirti(2400, 3, sure, 0.5); break;
      case 'SES-ÇNR-12': tok(80, sure, 1); hisirti(600, 1, 0.3, 0.8); break;
      case 'SES-ÇNR-13': tok(60, sure, 1.2); hisirti(300, 1, sure, 1); break;
      case 'SES-ÇNR-16': hisirti(1200, 1, sure, 0.4); break;
      case 'SES-ÇAN-01': case 'SES-ÇAN-02': hisirti(3000, 1, sure, 0.5); can(0.05, 0.2, 0.08); break;
      case 'SES-ÇAN-03': can(0, 1.0, 0.7); can(0.32, 2.45, 1); break;
      case 'SES-ÇAN-04': can(0, sure, 0.15, z.giris, CAN_HZ * 1.5); break;
      case 'SES-ÇAN-05': {
        // boğuk, yankılı, yukarıdan: alçak geçiren + gecikme
        const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
        const gec = c.createDelay(1); gec.delayTime.value = 0.23;
        const geri = c.createGain(); geri.gain.value = 0.35;
        f.connect(z.giris); f.connect(gec); gec.connect(geri).connect(gec); gec.connect(z.giris);
        can(0, 0.5, 0.6, f); can(0.3, 1.2, 0.8, f);
        // gecikme geri beslemesi sesi uzatır; süre sonunda kesilir
        const sus = c.createGain(); z.giris.disconnect(); z.giris.connect(sus); sus.connect(z.filtre);
        sus.gain.setValueAtTime(1, t); sus.gain.setValueAtTime(1, t + sure - 0.3); sus.gain.linearRampToValueAtTime(0, t + sure);
        break;
      }
      case 'SES-TAŞ-01': {
        const n = S(this.gurultu(t));
        const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 160;
        const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1.4, t + 0.4);
        const lfo = S(c.createOscillator()); lfo.frequency.value = 0.8;
        const lg = c.createGain(); lg.gain.value = 0.4; lfo.connect(lg).connect(g.gain); lfo.start(t);
        n.connect(f).connect(g).connect(z.giris);
        break;
      }
      case 'SES-ÇNR-14': {
        const n = S(this.gurultu(t));
        const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = 1.2;
        const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.7, t + 0.05);
        n.connect(f).connect(g).connect(z.giris);
        break;
      }
      case 'SES-TAŞ-02': case 'SES-GRİ-02': {
        const os = S(c.createOscillator()); os.type = 'sawtooth';
        os.frequency.setValueAtTime(id === 'SES-TAŞ-02' ? 150 : 220, t);
        os.frequency.linearRampToValueAtTime(id === 'SES-TAŞ-02' ? 90 : 160, t + sure);
        const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 4;
        const g = c.createGain(); this.zarf(g, t, 0.1, 0.25, sure);
        os.connect(f).connect(g).connect(z.giris); os.start(t); os.stop(t + sure);
        break;
      }
      case 'SES-TAŞ-03': case 'SES-TAŞ-04': tok(55, sure, 0.8); hisirti(200, 1, sure, 0.6); break;
      case 'SES-DEĞ-01': tok(55, sure, 1); hisirti(250, 1, 0.2, 0.6); break;
      case 'SES-DEĞ-02': hisirti(400, 0.7, sure, 0.4); break;
      case 'SES-DEĞ-03': hisirti(500, 2, sure, 0.6, 0.0); break;
      case 'SES-DEĞ-04': tok(70, sure, 1); hisirti(300, 0.8, sure, 0.8); break;
      case 'SES-DEV-01': tok(45, sure, 1.2); hisirti(200, 0.7, sure, 1); break;
      case 'SES-ÖLM-01': tok(40, sure, 0.8); break;
      case 'SES-ARY-01': can(0, sure, 0.4); break;
      case 'SES-GRİ-01': tok(300, sure, 0.6); hisirti(2000, 3, 0.1, 0.6); break;
      default: tok(200, 0.1, 0.2);
    }

    // bitişi ölç: susturucu kazanç düğümü sesin gerçek bitişini taşır
    const h = { z, duzey: duzey, bitti: false };
    const bitir = () => { if (!h.bitti) { h.bitti = true; bitince(); } };
    if (tanim.dongu) {
      h.dur = () => {
        const s = c.currentTime;
        z.giris.gain.cancelScheduledValues(s);
        z.giris.gain.setValueAtTime(z.giris.gain.value, s);
        z.giris.gain.linearRampToValueAtTime(0, s + 0.08);
        for (const k of kaynaklar) { try { k.stop(s + 0.1); } catch { /* zaten durdu */ } }
        kaynaklar[0].onended = bitir;
      };
    } else {
      // tek seferlik: süre sonunda bütün kaynaklar durur; son biteni dinle
      let kalan = kaynaklar.length;
      for (const k of kaynaklar) {
        try { k.stop(t + sure); } catch { /* önceden stop verildi */ }
        k.onended = () => { if (--kalan === 0) bitir(); };
      }
      h.dur = () => {
        const s = c.currentTime;
        z.giris.gain.cancelScheduledValues(s);
        z.giris.gain.setValueAtTime(z.giris.gain.value, s);
        z.giris.gain.linearRampToValueAtTime(0, s + 0.03);
        for (const k of kaynaklar) { try { k.stop(s + 0.04); } catch { /* */ } }
      };
    }
    return h;
  }
}
