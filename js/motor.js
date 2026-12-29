/* Misión Papá Noel — motor de los «vídeos» (versión 3: muñecos de cuerpo entero).
   La voz (MP3 de cada escena) manda el tiempo. Lo que pasa en cada momento
   se decide a partir del tiempo t; los cuerpos lo siguen con «muelles»
   (como músculos: aceleran, frenan y se asientan), así que se mueven con
   suavidad. Si se salta o se repite, todo se coloca de golpe en su sitio. */
(function () {
  const NOMBRES = { melchor: 'Melchor', gaspar: 'Gaspar', baltasar: 'Baltasar', papanoel: 'Papá Noel', villano: '¿¿¿???', grinch: 'El Grinch', narradora: '' };
  const lerp = (a, b, k) => a + (b - a) * k;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const suave = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const suave5 = x => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
  const M = window.MOTOR = { lerp, clamp, suave, suave5 };

  /* ---------- ruido suave (para que nada se repita como un péndulo) ---------- */
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
  const ruido1 = x => { const i = Math.floor(x), f = x - i; return lerp(hash(i), hash(i + 1), f * f * (3 - 2 * f)); };
  const ruido = x => .65 * ruido1(x) + .35 * ruido1(x * 2.13 + 17.3);
  M.ruido = ruido;

  /* ---------- muelle amortiguado ---------- */
  // vmax: velocidad máxima (como un brazo de verdad: los gestos grandes tardan más)
  class Muelle {
    constructor(x, f, z, vmax = Infinity) { this.x = x; this.v = 0; this.w = 2 * Math.PI * f; this.z = z; this.vmax = vmax; }
    paso(obj, dt) {
      if (!(dt > 0)) return this.x;
      const n = Math.ceil(dt * 240), h = dt / n, w = this.w, z = this.z, vm = this.vmax;
      for (let i = 0; i < n; i++) {
        this.v += (w * w * (obj - this.x) - 2 * z * w * this.v) * h;
        if (this.v > vm) this.v = vm; else if (this.v < -vm) this.v = -vm;
        this.x += this.v * h;
      }
      return this.x;
    }
    fijar(x) { this.x = x; this.v = 0; return x; }
  }
  M.Muelle = Muelle;

  /* ---------- gestos ----------
     Para cada brazo: [hombro, codo, escorzo, muñeca], en grados.
     Hombro: 0 = colgando, positivo = hacia fuera/arriba.
     Codo: se suma al hombro; positivo = el antebrazo sube hacia fuera,
     negativo = se dobla hacia el pecho. Escorzo: <1 cuando el antebrazo
     apunta hacia la cámara (se ve más corto). */
  const B = (h, c, k = 1, m = 0) => [h, c, k, m];
  function gesto(nombre, t, f) {
    const n = (v, o) => ruido(t * v + f + o), s = Math.sin;
    const reposo = o => B(6 + 2.5 * n(.3, o), -14 + 6 * n(.27, o + 5), 1, 5 * n(.35, o + 9));
    const explica = o => B(20 + 6 * n(.7, o), 98 + 18 * n(.9, o + 3), .8, -12 + 12 * n(1.1, o + 6));
    switch (nombre) {
      case 'explica': return { I: reposo(0), D: explica(20) };
      case 'explicaI': return { I: explica(20), D: reposo(0) };
      case 'abre': return { I: B(30 + 4 * n(.6, 0), 62 + 10 * n(.7, 2), .88, -18), D: B(30 + 4 * n(.6, 4), 62 + 10 * n(.7, 6), .88, -18) };
      case 'arriba': return {
        I: B(146 + 9 * s(t * 7 + f), 16 + 10 * s(t * 7 + f + 1), 1, 10 * s(t * 7 + f + 1.6)),
        D: B(146 + 9 * s(t * 6.6 + f + 2), 16 + 10 * s(t * 6.6 + f + 3), 1, 10 * s(t * 6.6 + f + 3.6)) };
      case 'saludo': return { I: reposo(0), D: B(82 + 3 * n(.5, 1), 74 + 26 * s(t * 8.5), 1, 14 * s(t * 8.5 - .7)) };
      case 'senala': return { I: reposo(0), D: B(94 + 3 * n(.5, 2), 4, 1, -8) };
      case 'senalaI': return { I: B(94 + 3 * n(.5, 2), 4, 1, -8), D: reposo(0) };
      case 'pecho': return { I: reposo(0), D: B(12 + 2 * n(.4, 3), -116 + 4 * n(.5, 4), .85, 12) };
      case 'miedo': return { I: B(34, -166, .85, 6), D: B(34, -166, .85, 6), tiembla: 1 };
      case 'lee': return { I: B(14, -96, .85, -4), D: B(14, -96, .85, 4) };
      case 'escribe': return { I: B(12, -73, .66, -6), D: B(16 + 2 * s(t * 5.5 + f), -81 + 6 * s(t * 11 + f), .7, 10 * s(t * 11 + f + .6)) };
      case 'atado': return { I: B(-1 + 1.2 * s(t * 1.7 + f), -4, 1, 0), D: B(-1 + 1.2 * s(t * 1.9 + f + 2), -4, 1, 0) };
      case 'jarras': return { I: B(42, -84, 1, -20), D: B(42, -84, 1, -20) };
      case 'jarrasD': return { I: reposo(0), D: B(42, -84, 1, -20) };
      case 'hombros': return { I: B(26, 80, .85, -20), D: B(26, 80, .85, -20), encoge: 1 };
      default: return { I: reposo(0), D: reposo(30) };
    }
  }

  /* ---------- labios: de cada palabra salen sus «visemas» (formas de boca) ----------
     [abre, ancho, redondez, dientes] */
  const VIS = {
    a: [1, 1.04, 0, .45], e: [.6, 1.14, 0, .85], i: [.36, 1.2, 0, 1], o: [.78, .8, .75, .3], u: [.46, .62, 1, .1],
    m: [0, .98, 0, 0], f: [.1, 1, 0, 1], l: [.3, 1.04, 0, .75], k: [.36, .96, .1, .45], _: [0, 1, 0, 0]
  };
  const PESO = { a: 1.4, e: 1.3, i: 1.2, o: 1.4, u: 1.2, m: .9, f: .9, l: .75, k: .8 };
  function visemas(palabra) {
    let w = String(palabra).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, '');
    w = w.replace(/qu/g, 'k').replace(/gu(?=[ei])/g, 'g').replace(/ch/g, 'l').replace(/ll/g, 'l').replace(/h/g, '');
    const out = [];
    for (let i = 0; i < w.length; i++) {
      const c = w[i], sig = w[i + 1];
      let v;
      if ('aeiou'.includes(c)) v = c;
      else if (c === 'y') v = (i === w.length - 1 || !'aeiou'.includes(sig || '')) ? 'i' : 'l';
      else if ('bmpv'.includes(c)) v = 'm';            // en español la v suena como la b: labios juntos
      else if (c === 'f') v = 'f';
      else if (c === 'w') v = 'u';
      else if (c === 'c') v = (sig === 'e' || sig === 'i') ? 'l' : 'k';
      else if ('kgjqx'.includes(c)) v = 'k';
      else v = 'l';
      const ult = out[out.length - 1];
      if (ult && ult.v === v && v !== 'm') { ult.p += PESO[v] * .5; continue; }
      out.push({ v, p: PESO[v] });
    }
    if (!out.length) out.push({ v: 'a', p: 1 });
    const tot = out.reduce((s, x) => s + x.p, 0); let acc = 0;
    for (const x of out) { x.a = acc / tot; acc += x.p; x.b = acc / tot; }
    return out;
  }
  function visemaEn(L, t) {
    if (!L || !L.pal || !L.pal.length) return null;
    if (!L.vis) L.vis = L.pal.map(p => visemas(p[2]));
    let j = -1;
    for (let i = 0; i < L.pal.length; i++) if (t >= L.pal[i][0] - .02 && t < L.pal[i][1] + .02) { j = i; break; }
    if (j < 0) return null;
    const [t0, t1] = L.pal[j], u = clamp((t - t0) / Math.max(.05, t1 - t0)), seq = L.vis[j];
    let i = 0; while (i < seq.length - 1 && u > seq[i].b) i++;
    const x = seq[i], fr = (u - x.a) / Math.max(1e-3, x.b - x.a);
    let sig;
    if (seq[i + 1]) sig = VIS[seq[i + 1].v];
    else { const pn = L.pal[j + 1]; sig = pn && pn[0] - t1 < .09 ? VIS[L.vis[j + 1][0].v] : VIS._; }
    const k = suave((fr - .55) / .45), a = VIS[x.v];
    return [lerp(a[0], sig[0], k), lerp(a[1], sig[1], k), lerp(a[2], sig[2], k), lerp(a[3], sig[3], k)];
  }
  // golpes de voz: al empezar las palabras largas la cabeza asiente y las cejas suben
  function enfasis(L, t) {
    let e = 0, dir = 0;
    if (!L || !L.pal) return [0, 0];
    for (let i = 0; i < L.pal.length; i++) {
      const s0 = L.pal[i][0]; if (s0 > t) break;
      const d = t - s0; if (d > 1.3) continue;
      const h = (hash(i * 7.3 + L.t0 * 3.1) + 1) / 2, larga = String(L.pal[i][2]).length >= 5;
      const fuerza = larga ? .6 + .4 * h : (h > .72 ? .5 : 0);
      const env = (1 - Math.exp(-d * 22)) * Math.exp(-d * 4.5);
      if (fuerza * env > e) { e = fuerza * env; dir = h > .5 ? 1 : -1; }
    }
    return [e, dir];
  }

  /* ---------- un personaje animable ---------- */
  const f2 = v => (Math.round(v * 100) / 100).toString();
  const curvaParpadeo = (t, t0) => { const d = t - t0; return d < 0 || d > .2 ? 0 : d < .07 ? suave(d / .07) : 1 - suave((d - .07) / .13); };
  class Pj {
    constructor(raiz, id) {
      const q = s => raiz.querySelector('#' + id + s);
      this.id = id; this.g = q('');
      this.cab = q('-cabeza'); this.cue = q('-cuerpo'); this.cejas = q('-cejas'); this.cI = q('-cejaI'); this.cD = q('-cejaD');
      this.ras = q('-rasgos'); this.ore = q('-orejas'); this.nar = q('-nariz'); this.toc = q('-tocado');
      this.pom = q('-pompon'); this.plu = q('-pluma'); this.mec = q('-mecha');
      this.pI = q('-parpI'); this.pD = q('-parpD'); this.iI = q('-irisI'); this.iD = q('-irisD');
      this.fI = q('-felizI'); this.fD = q('-felizD');
      // ojos «de cuenta» (se aplastan al parpadear) u ojos grandes con párpado
      this.cuenta = this.pI.hasAttribute('data-cuenta');
      this.ojoH = +(this.pI.getAttribute('data-h') || 12); this.ojoK = +(this.iI.getAttribute('data-k') || 1);
      this.cara = +(this.g.getAttribute('data-cara') || 330);
      this.boca = q('-boca'); this.dientes = q('-dientes'); this.lengua = q('-lengua'); this.mand = q('-mandibula');
      this.bI = q('-bIzq'); this.bD = q('-bDer'); this.aI = q('-aIzq'); this.aD = q('-aDer'); this.mI = q('-mIzq'); this.mD = q('-mDer');
      const tr = el => { const m = el && /translate\(([-\d.]+)[ ,]+([-\d.]+)\)/.exec(el.getAttribute('transform') || ''); return m ? [+m[1], +m[2]] : [0, 0]; };
      const cen = el => el ? (el.getAttribute('data-c') || '0 0').split(' ').map(Number) : [0, 0];
      this.cab0 = tr(this.cab); this.bI0 = tr(this.bI); this.bD0 = tr(this.bD); this.mI0 = tr(this.mI); this.mD0 = tr(this.mD);
      this.L1 = +(this.bI.getAttribute('data-l') || 118);
      this.cIc = cen(this.cI); this.cDc = cen(this.cD); this.tocC = cen(this.toc); this.pluC = cen(this.plu); this.mecC = cen(this.mec);
      this.grinch = id === 'grinch';
      this.fase = [...id].reduce((s, c) => s + c.charCodeAt(0), 0) % 7 + .37;
      const mk = (x, fr, z, vm) => new Muelle(x, fr, z, vm);
      this.m = {
        hI: mk(6, 2.4, .68, 400), cI: mk(-14, 2, .62, 480), kI: mk(1, 3, .9), wI: mk(0, 3, .55, 360),
        hD: mk(6, 2.4, .68, 400), cD: mk(-14, 2, .62, 480), kD: mk(1, 3, .9), wD: mk(0, 3, .55, 360),
        enc: mk(0, 2.4, .7, 4), sway: mk(0, .9, .9, 8), rot: mk(0, 2.2, .7, 70), cy: mk(0, 2.8, .62, 90), giro: mk(0, 2.2, .82, 4.5),
        mx: mk(0, 9, 1), my: mk(0, 9, 1), lid: mk(.3, 7, 1), ceja: mk(0, 4, .7),
        ab: mk(0, 11, .78), an: mk(1, 9, .9), re: mk(0, 8, .9), di: mk(0, 8, .9), son: mk(0, 3, .9), fz: mk(0, 5, .9),
        secR: mk(0, 1.3, .22), secY: mk(0, 1.6, .25)
      };
      this.ultT = null; this.miraAnt = null; this.tParpExtra = -9;
      this.x = 0; this.y = 0; this.s = 1; this.visible = true; this.extra = '';
    }
    colocar(x, y, s, extra = '') { this.x = x; this.y = y; this.s = s; this.extra = extra; this.g.setAttribute('transform', `translate(${f2(x)} ${f2(y)}) scale(${s})${extra}`); }
    mostrar(v) { if (v !== this.visible) { this.visible = v; this.g.style.display = v ? '' : 'none'; } }
    pintar(t, o) {
      const dt0 = this.ultT == null ? 1 : t - this.ultT; this.ultT = t;
      const salta = dt0 < -.05 || dt0 > .3, dt = salta ? 0 : clamp(dt0, 0, .1);
      const S = (k, obj) => salta ? this.m[k].fijar(obj) : this.m[k].paso(obj, dt);
      const f = this.fase, a = o.amp || 0, hab = !!o.habla;
      const mira = o.mira || [0, .1];
      // parpadeo extra cuando cambia mucho la mirada (la gente parpadea al girarse)
      if (this.miraAnt && Math.hypot(mira[0] - this.miraAnt[0], mira[1] - this.miraAnt[1]) > .5) this.tParpExtra = t;
      this.miraAnt = mira;

      /* --- tronco: respiración, peso que se balancea y encogerse de hombros --- */
      const G = gesto(o.gesto, t, f);
      const resp = Math.sin(t * 1.75 + f);
      const [en, dir] = hab ? enfasis(o.linea, t) : [0, 0];
      const sway = S('sway', .7 * ruido(t * .16 + f) + (hab ? .45 * ruido(t * .5 + f + 3) : 0) + (o.inclinaCuerpo || 0));
      const enc = S('enc', G.encoge || 0);
      this.cue.setAttribute('transform', `rotate(${f2(sway)}) scale(${(1 + .004 * resp).toFixed(4)} ${(1 + .008 * resp).toFixed(4)})`);
      const ra = sway * Math.PI / 180, ca = Math.cos(ra), sa = Math.sin(ra);
      const rot2 = (x, y) => [x * ca - y * sa, x * sa + y * ca];

      /* --- brazos: hombro y codo con muelles; el antebrazo sigue al brazo con un poco de retraso --- */
      const golpe = 9 * en;
      const brazo = (lado, P0, gB, el, ant, mano, m0, sg) => {
        const h = S('h' + lado, gB[0]), c = S('c' + lado, gB[1] + (gB[1] > 50 ? golpe : 0)), k = S('k' + lado, gB[2]), w = S('w' + lado, gB[3] + (gB[1] > 50 ? 6 * en : 0));
        const tb = G.tiembla ? 3.5 * Math.sin(t * 23 + (lado === 'I' ? 0 : 1.7)) : 0;
        const [sx, sy] = rot2(P0[0], P0[1] - 2.3 * resp - 14 * enc);
        const hh = h + tb * .4, cc = c + tb;
        el.setAttribute('transform', `translate(${f2(sx)} ${f2(sy)}) rotate(${f2(sg * hh)})`);
        const hr = hh * Math.PI / 180, ex = sx - sg * this.L1 * Math.sin(hr), ey = sy + this.L1 * Math.cos(hr);
        if (ant) ant.setAttribute('transform', `translate(${f2(ex)} ${f2(ey)}) rotate(${f2(sg * (hh + cc))}) scale(1 ${f2(k)})`);
        if (mano) mano.setAttribute('transform', `translate(${m0[0]} ${m0[1]}) rotate(${f2(sg * w)})`);
      };
      brazo('I', this.bI0, G.I, this.bI, this.aI, this.mI, this.mI0, 1);
      brazo('D', this.bD0, G.D, this.bD, this.aD, this.mD, this.mD0, -1);

      /* --- cabeza: asiente con la voz, se ladea, gira hacia donde mira --- */
      const giro = S('giro', clamp(mira[0] * .85, -1, 1) + .12 * ruido(t * .3 + f + 20));
      const rot = S('rot', (o.inclina || 0) + 1.8 * ruido(t * .22 + f + 11) + (hab ? dir * 2.4 * en + 1.1 * ruido(t * .9 + f) : 0) + giro * 1.5);
      // quien escucha asiente un poco, con algo de retraso, en las palabras fuertes del que habla
      const oye = !hab && o.oye ? enfasis(o.oye, t - .3)[0] : 0;
      const cyN = S('cy', 5 * en + (hab ? 1.5 * a : 0) + 2.6 * oye);
      const [hx, hy] = rot2(this.cab0[0], this.cab0[1] - 2.8 * resp + 5 * enc);
      this.cab.setAttribute('transform', `translate(${f2(hx)} ${f2(hy + cyN)}) rotate(${f2(rot + sway)})`);
      if (this.ras) this.ras.setAttribute('transform', `translate(${f2(giro * 8)} ${f2(mira[1] * 2.5 + cyN * .5)})`);
      if (this.nar) this.nar.setAttribute('transform', `translate(${f2(giro * 4)} 0)`);
      if (this.ore) this.ore.setAttribute('transform', `translate(${f2(-giro * 3)} ${f2(-cyN * .3)})`);

      /* --- pelo, plumas y pompones: llegan tarde y rebotan --- */
      const angCab = rot + sway, yCab = hy + cyN;
      const sR = S('secR', angCab), sY = S('secY', yCab);
      const lag = clamp((sR - angCab) * 2.6 + (sY - yCab) * .9, -25, 25);
      if (this.toc) this.toc.setAttribute('transform', `translate(${f2(giro * 2.5)} 0) rotate(${f2(lag * .15)} ${this.tocC[0]} ${this.tocC[1]})`);
      if (this.pom) this.pom.setAttribute('transform', `translate(${f2(clamp(lag * .4, -6, 6))} ${f2(clamp((sY - yCab) * .5, -5, 5))})`);
      if (this.plu) this.plu.setAttribute('transform', `rotate(${f2(lag + 2 * ruido(t * .6 + f))} ${this.pluC[0]} ${this.pluC[1]})`);
      if (this.mec) this.mec.setAttribute('transform', `translate(${f2(giro * 3)} 0) rotate(${f2(lag * 1.2 + 2.5 * ruido(t * .5 + f))} ${this.mecC[0]} ${this.mecC[1]})`);

      /* --- ojos: pequeños saltos de mirada, párpados que acompañan, parpadeos suaves --- */
      const sac = hab ? .08 : .16;
      const gx = clamp(mira[0] + sac * hash(Math.floor(t * .7 + f) * 3.1 + f), -1.1, 1.1);
      const gy = clamp(mira[1] + sac * .7 * hash(Math.floor(t * .55 + f * 1.3) * 5.7 + f), -1.1, 1.1);
      const mx = S('mx', gx), my = S('my', gy);
      const it = `translate(${f2(mx * 5 * this.ojoK)} ${f2(my * 3.5 * this.ojoK)})`;
      this.iI.setAttribute('transform', it); this.iD.setAttribute('transform', it);
      if (this.fI) { // ojos cerrados de risa: la bolita se cambia por un arco
        const fz = clamp(S('fz', o.feliz || 0)), a1 = f2(1 - fz), a2 = f2(fz);
        this.iI.setAttribute('opacity', a1); this.iD.setAttribute('opacity', a1);
        this.fI.setAttribute('opacity', a2); this.fD.setAttribute('opacity', a2);
      }
      const bq = Math.floor((t + f) / 3.4), tb0 = bq * 3.4 - f + .3 + 2.6 * (hash(bq * 9.1 + f) + 1) / 2;
      let parp = curvaParpadeo(t, tb0);
      if (hab && o.linea) parp = Math.max(parp, curvaParpadeo(t, o.linea.t0 + .05));
      parp = Math.max(parp, curvaParpadeo(t, this.tParpExtra + .02));
      const base = o.parpado != null ? o.parpado : (this.grinch ? .34 : .3);
      const cejaObj = o.cejas || 0;   // con las cejas arriba los ojos se abren; con enfado se entornan
      const lid = Math.max(clamp(S('lid', base + .22 * Math.max(0, my) - .08 * Math.max(0, -my) - (o.parpado == null ? .16 * clamp(cejaObj - .3, 0, 1) - .1 * clamp(-cejaObj, 0, 1) : 0)), 0, 1), parp);
      const lt = this.cuenta ? `scale(1 ${clamp(1.4 * (1 - lid), .07, 1.06).toFixed(3)})` : `translate(0 ${-this.ojoH}) scale(1 ${lid.toFixed(3)})`;
      this.pI.setAttribute('transform', lt); this.pD.setAttribute('transform', lt);

      /* --- cejas: suben con la voz; enfado (centro abajo) o preocupación (centro arriba) --- */
      const ceja = clamp(S('ceja', (o.cejas || 0) + (hab ? .35 * a + .45 * en : 0)), -1.2, 1.5);
      this.cejas.setAttribute('transform', `translate(0 ${f2(-7 * ceja)})`);
      if (this.cI && this.cD) {
        const rI = 14 * Math.max(0, -ceja) - 12 * Math.max(0, ceja - .7);
        this.cI.setAttribute('transform', `rotate(${f2(rI)} ${this.cIc[0]} ${this.cIc[1]})`);
        this.cD.setAttribute('transform', `rotate(${f2(-rI)} ${this.cDc[0]} ${this.cDc[1]})`);
      }

      /* --- boca: forma de cada sonido (a, e, i, o, u, m/b/p, f…) mezclada con el volumen de la voz --- */
      let ab = 0, an = 1, re = 0, di = 0;
      if (hab) {
        const V = visemaEn(o.linea, t), voz = suave((a - .03) / .09);
        if (V) { ab = clamp(V[0] * (.55 + .6 * clamp(a * 1.6)) * (.25 + .75 * voz)); an = V[1]; re = V[2]; di = V[3]; }
        else { ab = clamp(a * 1.1); di = .5; }
      }
      ab = S('ab', ab); an = S('an', an); re = S('re', re); di = S('di', di);
      const son = S('son', o.sonrisa || 0);
      const rr = .5 + .4 * re;
      if (this.grinch) {
        const w = 60 * (.9 + .1 * an) - 6 * re, cy = -6 - 6 * son;
        const yU = 12 - 8 * ab - 4 * son, yL = 17 + 30 * ab + 6 * son;
        const cU = (8 * yU - 2 * cy) / 6, cL = (8 * yL - 2 * cy) / 6;
        this.boca.setAttribute('d', `M${f2(-w)} ${f2(cy)} C${f2(-w * rr)} ${f2(cU)} ${f2(w * rr)} ${f2(cU)} ${f2(w)} ${f2(cy)} C${f2(w * rr)} ${f2(cL)} ${f2(-w * rr)} ${f2(cL)} ${f2(-w)} ${f2(cy)} Z`);
        const th = 6 + 6 * di, yE = cy + th * .4, yq = 2 * (yU + th) - yE;
        this.dientes.setAttribute('d', `M${f2(-w - 6)} ${f2(cy - 40)} L${f2(w + 6)} ${f2(cy - 40)} L${f2(w + 6)} ${f2(yE)} Q0 ${f2(yq)} ${f2(-w - 6)} ${f2(yE)} Z`);
        if (this.lengua) { this.lengua.setAttribute('cy', f2(yL - 2)); this.lengua.setAttribute('rx', f2(w * .45)); this.lengua.setAttribute('ry', f2(6 + 8 * ab)); this.lengua.setAttribute('opacity', f2(suave((ab - .2) / .4))); }
        this.mand.setAttribute('transform', `translate(0 ${f2(ab * 5)})`);
      } else {
        const w = 22 * an * (1 + .1 * son) - 2 * re, cy = -4.5 * son;
        const up = 1.2 + 5 * ab, dn = 2.5 + 27 * ab + 2 * son;
        const cU = (-8 * up - 2 * cy) / 6, cL = (8 * dn - 2 * cy) / 6;
        this.boca.setAttribute('d', `M${f2(-w)} ${f2(cy)} C${f2(-w * rr)} ${f2(cU)} ${f2(w * rr)} ${f2(cU)} ${f2(w)} ${f2(cy)} C${f2(w * rr)} ${f2(cL)} ${f2(-w * rr)} ${f2(cL)} ${f2(-w)} ${f2(cy)} Z`);
        const th = 3 + 5 * di, yE = cy + th * .5, yq = 2 * (-up + th) - yE;
        this.dientes.setAttribute('d', `M${f2(-w - 4)} ${f2(cy - 30)} L${f2(w + 4)} ${f2(cy - 30)} L${f2(w + 4)} ${f2(yE)} Q0 ${f2(yq)} ${f2(-w - 4)} ${f2(yE)} Z`);
        this.dientes.setAttribute('opacity', f2(di * suave((ab - .05) / .15)));
        if (this.lengua) { this.lengua.setAttribute('cy', f2(dn - 1)); this.lengua.setAttribute('rx', f2(w * .55)); this.lengua.setAttribute('ry', f2(5 + 7 * ab)); this.lengua.setAttribute('opacity', f2(suave((ab - .25) / .35))); }
        this.mand.setAttribute('transform', `translate(0 ${f2(ab * 7)})`);
      }
    }
  }
  M.Pj = Pj;

  /* ---------- reproductor de una escena ---------- */
  M.crear = function (caja, escId, op = {}) {
    const ESC = window.ESCENAS[escId], DAT = (window.AUDIO_DATOS || {})[escId];
    if (!ESC || !DAT) throw new Error('Falta la escena ' + escId);
    const T = id => DAT.lineas.find(l => l.id === id);
    // trocea cada frase en subtítulos cortos usando los tiempos de cada palabra
    for (const L of DAT.lineas) {
      if (L.trozos) continue;
      const tok = L.texto.split(/\s+/).filter(Boolean), pal = L.pal || [];
      const tiempos = tok.length === pal.length ? pal.map(p => p[0]) : tok.map((_, i) => L.t0 + (L.t1 - L.t0) * i / tok.length);
      const trozos = []; let cur = [], ini = 0;
      tok.forEach((w, i) => {
        if (!cur.length) ini = i;
        cur.push(w);
        const txt = cur.join(' '), sig = tok[i + 1];
        const fin = /[.?!…:;]$/.test(w) && txt.length >= 16, coma = /,$/.test(w) && txt.length >= 38;
        if (!sig || fin || coma || (txt + ' ' + sig).length > 62) { trozos.push({ texto: txt, t0: tiempos[ini] }); cur = []; }
      });
      L.trozos = trozos.length ? trozos : [{ texto: L.texto, t0: L.t0 }];
    }
    caja.innerHTML = `
      <div class="vid">
        <div class="vid-marco">
          <svg class="vid-svg" viewBox="0 0 1000 1250" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs></defs><g class="mundo"></g><g class="encima"></g></svg>
          <div class="vid-vineta"></div>
          <div class="vid-negro"></div>
          <div class="vid-rotulo"></div>
          <div class="vid-sub" aria-live="polite"><b></b><span></span></div>
          <div class="vid-barra"><i></i></div>
          <button class="vid-play" type="button" aria-label="Ver el vídeo"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#d62f3f" stroke="#17132b" stroke-width="3"/><path d="M26 19 L47 32 L26 45 Z" fill="#fff"/></svg><span>Ver el vídeo</span></button>
          <div class="vid-pausa" hidden>❚❚</div>
        </div>
        <div class="vid-mandos fila">
          <button class="btn claro peq" type="button" data-v="repetir">↺ Desde el principio</button>
          <button class="btn claro peq" type="button" data-v="saltar" hidden>Saltar el vídeo</button>
        </div>
      </div>`;
    const svg = caja.querySelector('.vid-svg'), mundo = svg.querySelector('.mundo'), encima = svg.querySelector('.encima');
    const negro = caja.querySelector('.vid-negro'), rotulo = caja.querySelector('.vid-rotulo');
    const subB = caja.querySelector('.vid-sub b'), subS = caja.querySelector('.vid-sub span'), subC = caja.querySelector('.vid-sub');
    const barra = caja.querySelector('.vid-barra i'), play = caja.querySelector('.vid-play'), pausaInd = caja.querySelector('.vid-pausa');
    const btnSaltar = caja.querySelector('[data-v=saltar]');

    // montar decorados y personajes
    let defs = '', html = '';
    const sets = {};
    for (const [nombre, set] of Object.entries(ESC.sets)) {
      const d = window.ARTE[set.deco]();
      defs += d.defs;
      let pjs = '';
      for (const e of set.pj || []) { if (typeof e === 'string') { pjs += e; continue; } const p = window.ARTE[e[0]](); defs += p.defs; pjs += p.svg; }
      html += `<g class="set" data-set="${nombre}" style="display:none"><g class="cam">${d.fondo}<g class="pjs">${pjs}</g>${d.frente}${set.extra || ''}</g></g>`;
    }
    svg.querySelector('defs').innerHTML = defs + (ESC.defs || '');
    mundo.innerHTML = html;
    encima.innerHTML = ESC.encima || '';
    // un mismo personaje puede estar en varios decorados: hay un muñeco por decorado
    const pjDe = {}, todos = [];
    for (const [nombre, set] of Object.entries(ESC.sets)) {
      const g = mundo.querySelector(`[data-set="${nombre}"]`);
      sets[nombre] = { g, cam: g.querySelector('.cam'), def: set };
      pjDe[nombre] = {};
      for (const e of set.pj || []) { if (typeof e === 'string') continue; const [pid, x, y, s] = e; const p = new Pj(g, pid); p.colocar(x, y, s); p.set = nombre; p.base = [x, y, s]; pjDe[nombre][pid] = p; todos.push(p); }
    }
    let setVista = Object.keys(sets)[0];
    // busca primero en el decorado que se está viendo
    const $ = sel => sets[setVista].g.querySelector(sel) || svg.querySelector(sel);

    // planos con tiempos absolutos
    const tiempo = (en, cuando, d) => { if (typeof en === 'number') return en; const L = T(en); return (cuando === 'fin' ? L.t1 : L.t0) + (d || 0); };
    const planos = ESC.planos.map(p => ({ ...p, t: tiempo(p.en, p.cuando, p.d) })).sort((a, b) => a.t - b.t);
    const camDe = (c, setN) => {
      if (Array.isArray(c)) return c;
      if (c === 'todo') return [500, 625, 1];
      const p = (pjDe[setN] || {})[c]; if (p) { const s = p.base[2]; return [p.base[0], p.base[1] - (p.cara - 22) * s, clamp(1.22 / s, 1.25, 2.6)]; }
      return (ESC.camaras && ESC.camaras[c]) || [500, 625, 1];
    };
    const mezcla = (c0, c1, k) => [lerp(c0[0], c1[0], k), lerp(c0[1], c1[1], k), Math.exp(lerp(Math.log(c0[2]), Math.log(c1[2]), k))];
    // cámara de un plano en el instante t: movimiento propio o un acercamiento muy lento si está quieta
    const camPlano = (P, t) => {
      const c = camDe(P.cam, P.set);
      if (P.a) return mezcla(c, camDe(P.a, P.set), suave5((t - P.t) / (P.dur || 3)));
      return [c[0], c[1], c[2] * (1 + Math.min(.035, .0055 * Math.max(0, t - P.t)))];
    };
    const gestos = [];
    for (const [lid, lista] of Object.entries(ESC.gestos || {})) for (const g of lista) { const L = T(lid); gestos.push({ ...g, t: L.t0 + (L.t1 - L.t0) * (g.desde || 0), hasta: g.hasta != null ? L.t0 + (L.t1 - L.t0) * g.hasta : L.t1 + (g.mantiene || .4) }); }

    const env = DAT.env, fps = DAT.fps;
    const ampEn = t => { // volumen de la voz, interpolado entre muestras
      const x = t * fps, i = Math.floor(x), fr = x - i;
      const v = j => j >= 0 && j < env.length ? parseInt(env[j], 36) / 35 : 0;
      return lerp(v(i), v(i + 1), fr);
    };
    const lineaEn = t => DAT.lineas.find(l => t >= l.t0 - .02 && t <= l.t1 + .05);

    // estado del reproductor
    const audio = new Audio();
    audio.preload = 'auto'; audio.src = (op.ruta || 'audio/') + escId + '.mp3';
    audio.setAttribute('playsinline', '');
    let reloj = 0, ultPerf = 0, sonando = false, sinAudio = false, empezado = false, acabado = false, raf = 0, setActivo = null;
    // reloj suave: avanza con el reloj del móvil y se va ajustando poco a poco al del sonido
    let tLiso = 0, ultFrameP = 0;
    const ahora = () => {
      const now = performance.now();
      if (sinAudio) return sonando ? reloj + (now - ultPerf) / 1000 : reloj;
      const ct = audio.currentTime;
      if (!sonando || audio.paused || ct === 0) { tLiso = ct; ultFrameP = now; return ct; }
      const paso = Math.min(.25, (now - ultFrameP) / 1000); ultFrameP = now;
      const pred = tLiso + paso, err = ct - pred;
      tLiso = Math.abs(err) > .3 ? ct : Math.max(tLiso, pred + err * .06);
      return tLiso;
    };

    function frame() {
      const t = ahora();
      pintar(t);
      if (!sinAudio && audio.ended) return terminar();
      if (t >= DAT.dur) return terminar();
      raf = requestAnimationFrame(frame);
    }

    let ultSub = null;
    function pintar(t) {
      // plano activo
      let i = 0; while (i + 1 < planos.length && planos[i + 1].t <= t) i++;
      const P = planos[i], Pprev = planos[i - 1];
      if (setActivo !== P.set) { for (const [n, s] of Object.entries(sets)) s.g.style.display = n === P.set ? '' : 'none'; setActivo = P.set; }
      setVista = P.set;
      const pj = pjDe[P.set];
      let c = camPlano(P, t);
      if (P.trans === 'suave' && Pprev && Pprev.set === P.set) {
        const k = suave5((t - P.t) / (P.tdur || .9));
        if (k < 1) c = mezcla(camPlano(Pprev, P.t), c, k);
      }
      // cámara «al hombro»: un vaivén mínimo, como si alguien la sujetara
      const z = Math.max(c[2], 1.012);
      c = [c[0] + 3.2 * ruido(t * .21 + 5.1) / z, c[1] + 2.6 * ruido(t * .17 + 9.7) / z, z];
      const giroCam = .2 * ruido(t * .13 + 2.3);
      c = [clamp(c[0], 500 / c[2], 1000 - 500 / c[2]), clamp(c[1], 625 / c[2], 1250 - 625 / c[2]), c[2]];
      let sx = 0, sy = 0;
      if (ESC.temblor) { const tb = ESC.temblor(t, T); if (tb > 0) { sx = 18 * tb * ruido1(t * 38); sy = 18 * tb * ruido1(t * 41 + 7); } }
      sets[P.set].cam.setAttribute('transform', `translate(${f2(500 + sx)} ${f2(625 + sy)}) rotate(${giroCam.toFixed(3)}) scale(${c[2].toFixed(4)}) translate(${f2(-c[0])} ${f2(-c[1])})`);
      // personajes
      const L = lineaEn(t), quien = L ? L.quien : null;
      const amp = L ? ampEn(t) : 0;
      const hablante = (quien && pj[quien]) || null;
      const gAct = {};
      for (const g of gestos) if (t >= g.t && t <= g.hasta) gAct[g.pj] = g;
      for (const p of Object.values(pj)) {
        const habla = p === hablante;
        const g = gAct[p.id] || (ESC.base && ESC.base[p.id]) || {};
        let mira = [0, .1], inclinaCuerpo = 0;
        if (hablante && !habla) { const lado = Math.sign(hablante.x - p.x); mira = [lado * .9, 0]; inclinaCuerpo = lado * .5; }
        if (g.mira) mira = g.mira;
        p.pintar(t, { habla, amp: habla ? amp : 0, linea: habla ? L : null, oye: hablante && !habla ? L : null, gesto: g.g, mira, inclinaCuerpo, cejas: g.cejas, inclina: g.inclina, parpado: g.parpado, sonrisa: g.sonrisa, feliz: g.feliz });
      }
      if (ESC.pintar) ESC.pintar(t, { T, pj, pjDe, $, sets, P, negro, rotulo, encima: encima });
      // fundidos de inicio y fin
      let n = 1 - suave(t / .9);
      if (ESC.negro) n = Math.max(n, ESC.negro(t, T));
      n = Math.max(n, suave((t - (DAT.dur - 1.1)) / 1.0));
      negro.style.opacity = n.toFixed(3);
      // subtítulos, a trozos de una o dos líneas
      const Lsub = L || DAT.lineas.find(l => t > l.t1 && t < l.t1 + .5);
      let tz = null;
      if (Lsub && !(ESC.sinSub && ESC.sinSub.includes(Lsub.id))) { tz = Lsub.trozos[0]; for (const z of Lsub.trozos) if (z.t0 - .12 <= t) tz = z; }
      if (tz !== ultSub) {
        ultSub = tz;
        if (tz) { subB.textContent = NOMBRES[Lsub.quien] || ''; subS.textContent = tz.texto; subC.classList.toggle('narra', Lsub.quien === 'narradora'); subC.classList.add('on'); }
        else subC.classList.remove('on');
      }
      barra.style.width = (100 * clamp(t / DAT.dur)).toFixed(2) + '%';
    }

    function empezar() {
      play.hidden = true; empezado = true; acabado = false;
      const p = audio.play();
      sonando = true; ultPerf = performance.now(); ultFrameP = performance.now();
      if (p && p.catch) p.catch(() => { sinAudio = true; reloj = audio.currentTime || 0; ultPerf = performance.now(); if (op.alFallarAudio) op.alFallarAudio(); });
      cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
    }
    function pausar() {
      if (!empezado || acabado) return;
      if (sonando) { sonando = false; if (sinAudio) reloj += (performance.now() - ultPerf) / 1000; else audio.pause(); pausaInd.hidden = false; }
      else { sonando = true; ultPerf = performance.now(); ultFrameP = performance.now(); if (!sinAudio) audio.play().catch(() => {}); pausaInd.hidden = true; }
    }
    function terminar() {
      if (acabado) return;
      acabado = true; sonando = false; cancelAnimationFrame(raf); pintar(DAT.dur);
      if (op.alTerminar) op.alTerminar();
    }
    play.addEventListener('click', empezar);
    caja.querySelector('.vid-marco').addEventListener('click', e => { if (e.target.closest('.vid-play')) return; if (empezado) pausar(); });
    caja.querySelector('[data-v=repetir]').addEventListener('click', () => {
      acabado = false; reloj = 0; tLiso = 0;
      try { audio.currentTime = 0; } catch (e) {}
      if (!sinAudio && audio.currentTime > .3) { audio.pause(); audio.load(); } // hay servidores que no dejan saltar: se recarga
      pausaInd.hidden = true; empezar();
    });
    btnSaltar.addEventListener('click', () => { audio.pause(); terminar(); });
    audio.addEventListener('error', () => { sinAudio = true; });
    if (op.desde) { try { audio.currentTime = op.desde; } catch (e) {} reloj = op.desde; tLiso = op.desde; }
    pintar(op.desde || 0);
    return {
      saltable(v) { btnSaltar.hidden = !v; },
      empezar, pausar,
      destruir() { cancelAnimationFrame(raf); audio.pause(); audio.src = ''; },
      ir(t) { reloj = t; tLiso = t; try { audio.currentTime = t; } catch (e) {} pintar(t); },
      pintar, audio, datos: DAT
    };
  };

  /* ---------- un muñeco suelto, vivo (respira, parpadea, gesticula), para las tarjetas ---------- */
  M.retrato = function (caja, id, o = {}) {
    const p = window.ARTE[id]();
    const alto = id === 'grinch' ? 640 : 610;
    caja.innerHTML = `<svg class="retrato" viewBox="-250 ${-alto + 30} 500 ${alto}" aria-hidden="true"><defs>${p.defs}</defs>${p.svg}${o.encima || ''}</svg>`;
    const svg = caja.firstElementChild, pj = new Pj(svg, id);
    pj.g.removeAttribute('transform');
    const t0 = performance.now(), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    (function f() {
      if (!svg.isConnected) return;
      pj.pintar((performance.now() - t0) / 1000, { gesto: o.gesto, mira: o.mira || [0, 0], cejas: o.cejas, parpado: o.parpado, sonrisa: o.sonrisa, feliz: o.feliz, inclina: o.inclina });
      if (!quieto) requestAnimationFrame(f);
    })();
    return pj;
  };
})();
