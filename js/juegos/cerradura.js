/* Misión Papá Noel — Juego «La cerradura del villano» (id: cerradura).
   Tipo «Mastermind»: código secreto de 4 símbolos navideños distintos (de 6). Luces verdes = símbolo
   en su sitio; luces doradas = el símbolo está, pero en otro sitio. 8 intentos (luego 10). */
(function () {
  'use strict';

  var ID = 'cerradura';
  var POS = 4, NSIM = 6;
  var INTENTOS_1 = 8, INTENTOS_2 = 10;
  var PISTAS_MAX = 2, FALLOS_PISTA = 4;

  function r1(n) { return Math.round(n * 10) / 10; }
  var T = '#17132b';

  /* ---------- los 6 símbolos navideños (SVG 48×48, colores vivos) ---------- */
  function estrella() {
    var p = [], i;
    for (i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 8.8 : 20.5;
      p.push(r1(24 + r * Math.cos(a)) + ',' + r1(26 + r * Math.sin(a)));
    }
    return '<polygon points="' + p.join(' ') + '" fill="#ffd23f" stroke="' + T + '" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="M19 18.5l3-6" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>';
  }
  var CANE = 'M31 41.5V16.5a7.5 7.5 0 0 0-15 0V20';
  var SIMBOLOS = [
    { id: 'estrella', nombre: 'Estrella', corto: 'la estrella', svg: estrella() },
    { id: 'campana', nombre: 'Campana', corto: 'la campana', svg:
      '<path d="M24 8.5c-1.7 0-2.8 1.1-2.8 2.6C14.8 12.8 13.2 18.4 13.2 25c0 5.2-2.1 8.2-5.4 10.5h32.4c-3.3-2.3-5.4-5.3-5.4-10.5 0-6.6-1.6-12.2-8-13.9 0-1.5-1.1-2.6-2.8-2.6z" fill="#ff8f1f" stroke="' + T + '" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<circle cx="24" cy="39.5" r="4" fill="#ffd23f" stroke="' + T + '" stroke-width="2.4"/>' +
      '<path d="M18.5 17c-1.6 3-2.2 7-2 11" stroke="#fff" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".8"/>' +
      '<path d="M24 8.5l-7-4.5v8zM24 8.5l7-4.5v8z" fill="#e63946" stroke="' + T + '" stroke-width="2" stroke-linejoin="round"/>' },
    { id: 'baston', nombre: 'Bastón de caramelo', corto: 'el bastón de caramelo', svg:
      '<path d="' + CANE + '" stroke="' + T + '" stroke-width="11.5" stroke-linecap="round" fill="none"/>' +
      '<path d="' + CANE + '" stroke="#fff" stroke-width="6.5" stroke-linecap="round" fill="none"/>' +
      '<path d="' + CANE + '" stroke="#e63946" stroke-width="6.5" stroke-dasharray="4.2 4.2" fill="none"/>' },
    { id: 'muerdago', nombre: 'Muérdago', corto: 'el muérdago', svg:
      '<path d="M24 27C15 28.5 6.5 23 4.5 13.5c9.5-2.2 17.5 3 19.5 13.5z" fill="#2ec46d" stroke="' + T + '" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M24 27c9 1.5 17.5-4 19.5-13.5-9.5-2.2-17.5 3-19.5 13.5z" fill="#2ec46d" stroke="' + T + '" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M22 25.5L11 17M26 25.5L37 17" stroke="#147a3f" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="18.5" cy="32" r="4.8" fill="#e63946" stroke="' + T + '" stroke-width="2.3"/>' +
      '<circle cx="29.5" cy="32" r="4.8" fill="#e63946" stroke="' + T + '" stroke-width="2.3"/>' +
      '<circle cx="24" cy="38.5" r="4.8" fill="#e63946" stroke="' + T + '" stroke-width="2.3"/>' +
      '<circle cx="17" cy="30.5" r="1.3" fill="#fff"/><circle cx="28" cy="30.5" r="1.3" fill="#fff"/><circle cx="22.5" cy="37" r="1.3" fill="#fff"/>' },
    { id: 'bola', nombre: 'Bola de árbol', corto: 'la bola', svg:
      '<path d="M24 10c-3.5-5.5 4.5-5.5 0 0" stroke="' + T + '" stroke-width="2.2" fill="none"/>' +
      '<circle cx="24" cy="29" r="15" fill="#3a86ff" stroke="' + T + '" stroke-width="2.6"/>' +
      '<rect x="19" y="9.5" width="10" height="6.5" rx="1.6" fill="#ffd23f" stroke="' + T + '" stroke-width="2.3"/>' +
      '<path d="M10.5 28.5l4.5-3.6 4.5 3.6 4.5-3.6 4.5 3.6 4.5-3.6 4.5 3.6" stroke="#fff" stroke-width="2.6" stroke-linejoin="round" fill="none"/>' +
      '<ellipse cx="18" cy="21.5" rx="3.6" ry="2.2" transform="rotate(-35 18 21.5)" fill="#fff" opacity=".8"/>' },
    { id: 'calcetin', nombre: 'Calcetín', corto: 'el calcetín', svg:
      '<path d="M15 11h17v15c0 1.8.9 3 2.6 4.1 4.6 2.9 5.3 9.6.9 12.1-2.9 1.6-6.4 1-8.8-1.1l-9.6-8.3C15.7 31.6 15 30 15 27.8z" fill="#9d4edd" stroke="' + T + '" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="M15.5 20.5h16" stroke="#fff" stroke-width="2.8"/>' +
      '<path d="M29.5 41.5c2.6.8 5.3.3 6.8-1.6 1.6-2.1 1.5-5.3-.6-7.6" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>' +
      '<rect x="12.5" y="5" width="22" height="9" rx="3.5" fill="#fff" stroke="' + T + '" stroke-width="2.6"/>' }
  ];

  function svgSimbolo(k, clase) {
    return '<svg class="' + (clase || '') + '" viewBox="0 0 48 48" aria-hidden="true" focusable="false">' + SIMBOLOS[k].svg + '</svg>';
  }

  /* ---------- núcleo sin DOM (lo usan el juego y las pruebas) ---------- */
  // Puntuación clásica: verdes = símbolo correcto en su sitio; doradas = está, pero en otro sitio.
  function puntuar(secreto, prueba) {
    var verdes = 0, doradas = 0, cs = {}, cp = {}, i, k;
    for (i = 0; i < secreto.length; i++) {
      if (secreto[i] === prueba[i]) verdes++;
      else { cs[secreto[i]] = (cs[secreto[i]] || 0) + 1; cp[prueba[i]] = (cp[prueba[i]] || 0) + 1; }
    }
    for (k in cp) if (Object.prototype.hasOwnProperty.call(cp, k)) doradas += Math.min(cp[k], cs[k] || 0);
    return { verdes: verdes, doradas: doradas };
  }

  function todosLosCodigos() {
    var out = [], a, b, c, d;
    for (a = 0; a < NSIM; a++) for (b = 0; b < NSIM; b++) for (c = 0; c < NSIM; c++) for (d = 0; d < NSIM; d++) {
      if (a !== b && a !== c && a !== d && b !== c && b !== d && c !== d) out.push([a, b, c, d]);
    }
    return out;
  }

  function crearNucleo(rnd) {
    rnd = rnd || Math.random;
    var st = { codigo: null, max: INTENTOS_1, intentos: [], fijos: [null, null, null, null], pistas: 0, ronda: 0, resuelto: false };

    function aleatorio() {
      var b = [0, 1, 2, 3, 4, 5], i, j, t;
      for (i = b.length - 1; i > 0; i--) { j = Math.floor(rnd() * (i + 1)); t = b[i]; b[i] = b[j]; b[j] = t; }
      return b.slice(0, POS);
    }
    function igual(a, b) { return !!a && !!b && a.join(',') === b.join(','); }
    function nuevoCodigo() {
      var c, n = 0;
      do { c = aleatorio(); n++; } while (igual(c, st.codigo) && n < 50);
      st.codigo = c;
      st.intentos = [];
      st.fijos = [null, null, null, null];
      st.pistas = 0;
      st.resuelto = false;
    }
    nuevoCodigo();

    function valido(p) {
      if (!p || p.length !== POS) return false;
      for (var i = 0; i < POS; i++) {
        if (typeof p[i] !== 'number' || p[i] < 0 || p[i] >= NSIM || p[i] !== Math.floor(p[i])) return false;
        if (p.indexOf(p[i]) !== i) return false;                       // sin repetir símbolos
        if (st.fijos[i] !== null && p[i] !== st.fijos[i]) return false; // respeta los candados
      }
      return true;
    }
    function yaProbado(p) { return st.intentos.some(function (x) { return igual(x.prueba, p); }); }
    function probar(p) {
      if (st.resuelto || !valido(p)) return null;
      if (yaProbado(p)) return { repetido: true };
      var r = puntuar(st.codigo, p);
      st.intentos.push({ prueba: p.slice(), verdes: r.verdes, doradas: r.doradas });
      r.acierto = r.verdes === POS;
      if (r.acierto) st.resuelto = true;
      r.agotado = !r.acierto && st.intentos.length >= st.max;
      return r;
    }
    // Tras gastar los intentos: otro código y 10 intentos.
    function reiniciar() { st.ronda++; st.max = INTENTOS_2; nuevoCodigo(); }
    function pistaDisponible() {
      return !st.resuelto && st.pistas < PISTAS_MAX && st.intentos.length >= FALLOS_PISTA + st.pistas &&
        st.fijos.some(function (f) { return f === null; });
    }
    // Fija un símbolo en su posición correcta (prefiere un hueco que el último intento tenía mal).
    function pista() {
      if (!pistaDisponible()) return -1;
      var ult = st.intentos[st.intentos.length - 1], pos = -1, i;
      for (i = 0; i < POS; i++) if (st.fijos[i] === null && (!ult || ult.prueba[i] !== st.codigo[i])) { pos = i; break; }
      if (pos < 0) for (i = 0; i < POS; i++) if (st.fijos[i] === null) { pos = i; break; }
      st.fijos[pos] = st.codigo[pos];
      st.pistas++;
      return pos;
    }
    function quedan() { return st.max - st.intentos.length; }
    return { estado: st, probar: probar, reiniciar: reiniciar, pista: pista, pistaDisponible: pistaDisponible, quedan: quedan, valido: valido };
  }

  /* ---------- estilo ---------- */
  var MADERA = 'linear-gradient(180deg,rgba(0,0,0,.18),transparent 18%,transparent 82%,rgba(0,0,0,.28)),' +
    'repeating-linear-gradient(90deg,#2a160b 0 2px,#5a341c 2px 4px,#4b2a16 4px 30px,#55301a 30px 31px,#47280f 31px 56px,#2a160b 56px 58px)';
  var CSS = [
    '.j-cerradura{display:flex;flex-direction:column;gap:12px}',
    '.j-cerradura-puerta{position:relative;background:' + MADERA + ';border:3px solid var(--tinta);border-radius:18px;box-shadow:0 4px 0 var(--tinta);padding:12px 10px 14px;color:#f3efe6;display:flex;flex-direction:column;gap:10px;overflow:hidden}',
    '.j-cerradura-puerta::before,.j-cerradura-puerta::after{content:"";position:absolute;left:0;right:0;height:9px;background:linear-gradient(#3b3f4a,#23252d);border-top:2px solid var(--tinta);border-bottom:2px solid var(--tinta);pointer-events:none}',
    '.j-cerradura-puerta::before{top:58px}.j-cerradura-puerta::after{bottom:44px}',
    '.j-cerradura-cab{position:relative;z-index:1;display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px}',
    '.j-cerradura-intentos{font:800 17px/1.1 var(--tit);color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.5)}',
    '.j-cerradura-intentos small{display:block;font:600 12.5px/1.2 var(--txt);color:#9fe8a6;text-shadow:none;margin-top:2px}',
    '.j-cerradura-pista{flex:none;animation:popb .4s both}',
    '.j-cerradura-pista[hidden]{display:none}',
    /* historial */
    '.j-cerradura-hist{position:relative;z-index:1;background:linear-gradient(#1f2127,#16171c);border:3px solid var(--tinta);border-radius:12px;padding:7px 6px 6px;box-shadow:inset 0 0 0 1px rgba(110,230,130,.18)}',
    '.j-cerradura-filas{display:grid;grid-template-columns:1fr 1fr;gap:5px 6px;--m:clamp(18px,5.4vw,26px)}',
    '.j-cerradura-fila{display:flex;align-items:center;gap:3px;height:calc(var(--m) + 8px);padding:0 4px 0 2px;border-radius:8px;background:rgba(255,255,255,.06)}',
    '.j-cerradura-fila.j-cerradura-vacia{background:rgba(255,255,255,.025)}',
    '.j-cerradura-fila.j-cerradura-nueva{animation:popb .35s both}',
    '.j-cerradura-num{width:13px;flex:none;font:700 10.5px/1 var(--txt);color:#8b90a3;text-align:center}',
    '.j-cerradura-minis{display:flex;gap:1px;flex:1;justify-content:center}',
    '.j-cerradura-mini{width:var(--m);height:var(--m);flex:none;display:block}',
    '.j-cerradura-mini-v{width:var(--m);height:var(--m);flex:none;border-radius:6px;border:1.5px dashed rgba(255,255,255,.16)}',
    '.j-cerradura-luces{display:grid;grid-template-columns:repeat(2,9px);gap:2px;flex:none}',
    '.j-cerradura-luz{width:9px;height:9px;border-radius:50%;border:1.5px solid #000;background:#3a3d48}',
    '.j-cerradura-luz.j-cerradura-v{background:#3ee66b;box-shadow:0 0 6px #3ee66b}',
    '.j-cerradura-luz.j-cerradura-d{background:var(--oro);box-shadow:0 0 6px var(--oro)}',
    '.j-cerradura-fila.j-cerradura-nueva .j-cerradura-luz{animation:popb .3s both}',
    '.j-cerradura-leyenda{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 14px;margin-top:7px;font:600 12px/1.2 var(--txt);color:#d9dbe4}',
    '.j-cerradura-leyenda span{display:inline-flex;align-items:center;gap:5px}',
    /* placa de hierro con mecanismo y huecos */
    '.j-cerradura-placa{position:relative;z-index:1;background:radial-gradient(120% 90% at 30% 10%,#5b606e,#353843 60%,#272a32);border:3px solid var(--tinta);border-radius:16px;padding:4px 10px 12px;box-shadow:inset 0 2px 0 rgba(255,255,255,.18),0 4px 0 var(--tinta);transition:box-shadow .4s}',
    '.j-cerradura-placa::before,.j-cerradura-placa::after{content:"";position:absolute;bottom:8px;width:8px;height:8px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#c9ccd6,#555a68);border:1.5px solid var(--tinta)}',
    '.j-cerradura-placa::before{left:7px}.j-cerradura-placa::after{right:7px}',
    '.j-cerradura-meca{display:block;width:100%;height:auto;margin-bottom:2px}',
    '.j-cerradura-eng,.j-cerradura-pestillo{transform-box:view-box}',
    '.j-cerradura-huecos{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:0 8px}',
    '.j-cerradura-hueco{-webkit-appearance:none;appearance:none;position:relative;height:64px;min-width:44px;margin:0;padding:6px;border-radius:14px;border:3px solid var(--tinta);background:radial-gradient(circle at 50% 40%,#2b2f38,#121318);box-shadow:inset 0 3px 6px rgba(0,0,0,.7),0 0 0 2px rgba(95,224,122,.25);cursor:pointer;touch-action:manipulation;display:flex;align-items:center;justify-content:center}',
    '.j-cerradura-hueco svg{width:100%;height:100%;max-width:50px;max-height:50px;animation:popb .25s both}',
    '.j-cerradura-hueco.j-cerradura-fijo{border-color:var(--oro2);box-shadow:inset 0 3px 6px rgba(0,0,0,.7),0 0 0 3px var(--oro)}',
    '.j-cerradura-hueco .j-cerradura-candado{position:absolute;top:-11px;right:-11px;width:26px;height:26px;max-width:none;max-height:none;animation:none}',
    '.j-cerradura-huecos.j-cerradura-mal{animation:sacude .4s}',
    /* botón y paleta */
    '.j-cerradura-probar{width:100%}',
    '.j-cerradura-paleta{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}',
    '.j-cerradura-ficha{-webkit-appearance:none;appearance:none;height:56px;min-width:44px;margin:0;padding:4px;border:3px solid var(--tinta);border-radius:14px;background:#fff;box-shadow:0 4px 0 var(--tinta);cursor:pointer;touch-action:manipulation;display:flex;align-items:center;justify-content:center;transition:transform .08s,box-shadow .08s,opacity .2s}',
    '.j-cerradura-ficha svg{width:100%;height:100%;max-width:46px;max-height:46px}',
    '.j-cerradura-ficha:active{transform:translateY(4px);box-shadow:0 0 0 var(--tinta)}',
    '.j-cerradura-ficha:disabled{opacity:.28;cursor:default;transform:none;box-shadow:0 4px 0 var(--tinta)}',
    /* victoria: los engranajes giran y el pestillo salta */
    '.j-cerradura-abierta .j-cerradura-eng1{animation:j-cerradura-g1 1.3s cubic-bezier(.5,0,.3,1) both}',
    '.j-cerradura-abierta .j-cerradura-eng2{animation:j-cerradura-g2 1.3s cubic-bezier(.5,0,.3,1) both}',
    '.j-cerradura-abierta .j-cerradura-eng3{animation:j-cerradura-g1 1.3s cubic-bezier(.5,0,.3,1) both}',
    '.j-cerradura-abierta .j-cerradura-pestillo{animation:j-cerradura-pest 1.1s .25s cubic-bezier(.3,1.4,.5,1) both}',
    '.j-cerradura-abierta .j-cerradura-placa{box-shadow:inset 0 2px 0 rgba(255,255,255,.18),0 4px 0 var(--tinta),0 0 0 4px #3ee66b,0 0 26px 6px rgba(62,230,107,.55)}',
    '.j-cerradura-abierta .j-cerradura-hueco{box-shadow:inset 0 3px 6px rgba(0,0,0,.7),0 0 0 3px #3ee66b}',
    '.j-cerradura-abierta .j-cerradura-puerta{animation:j-cerradura-abre 1.4s .5s ease-out both}',
    '.j-cerradura-abierta .j-cerradura-luzpuerta{opacity:1}',
    '.j-cerradura-luzpuerta{position:absolute;top:0;bottom:0;right:0;width:18px;background:linear-gradient(90deg,transparent,rgba(255,236,150,.95));opacity:0;transition:opacity .8s .7s;pointer-events:none;z-index:2}',
    '@keyframes j-cerradura-g1{to{transform:rotate(240deg)}}',
    '@keyframes j-cerradura-g2{to{transform:rotate(-330deg)}}',
    '@keyframes j-cerradura-pest{0%{transform:none}55%{transform:translateX(-40px)}70%{transform:translate(-40px,-9px) rotate(-8deg)}85%{transform:translateX(-40px)}100%{transform:translateX(-40px)}}',
    '@keyframes j-cerradura-abre{0%{transform:none}40%{transform:perspective(900px) rotateY(-4deg) scale(1.01)}100%{transform:perspective(900px) rotateY(-9deg) scale(1.01)}}',
    '.j-cerradura-risa{animation:sacude .5s 2}',
    '.j-cerradura-bloq .j-cerradura-ficha,.j-cerradura-bloq .j-cerradura-hueco{pointer-events:none}',
    '@media(prefers-reduced-motion:reduce){.j-cerradura-abierta .j-cerradura-puerta{animation:none}}'
  ].join('');

  function inyectarEstilo() {
    if (document.getElementById('estilo-' + ID)) return;
    var st = document.createElement('style');
    st.id = 'estilo-' + ID;
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  function el(tag, clase, html) {
    var e = document.createElement(tag);
    if (clase) e.className = clase;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function engranaje(cx, cy, r, n) {
    var d = '', paso = Math.PI * 2 / n, i, k;
    for (i = 0; i < n; i++) {
      var a = i * paso;
      var pts = [[r, a], [r + 5, a + paso * 0.12], [r + 5, a + paso * 0.42], [r, a + paso * 0.54]];
      for (k = 0; k < pts.length; k++) {
        d += (i === 0 && k === 0 ? 'M' : 'L') + r1(cx + pts[k][0] * Math.cos(pts[k][1])) + ' ' + r1(cy + pts[k][0] * Math.sin(pts[k][1]));
      }
    }
    return d + 'Z';
  }
  function gEngranaje(clase, cx, cy, r, n) {
    return '<g class="j-cerradura-eng ' + clase + '" style="transform-origin:' + cx + 'px ' + cy + 'px">' +
      '<path d="' + engranaje(cx, cy, r, n) + '" fill="#6a6f7d" stroke="' + T + '" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r1(r * 0.55) + '" fill="#4a4e5a" stroke="' + T + '" stroke-width="2"/>' +
      '<path d="M' + (cx - r * 0.55) + ' ' + cy + 'H' + (cx + r * 0.55) + 'M' + cx + ' ' + (cy - r * 0.55) + 'V' + (cy + r * 0.55) + '" stroke="' + T + '" stroke-width="2"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="#5fe07a" stroke="' + T + '" stroke-width="1.8"/></g>';
  }
  var SVG_MECA = '<svg class="j-cerradura-meca" viewBox="0 0 300 58" aria-hidden="true">' +
    '<rect x="6" y="6" width="288" height="46" rx="10" fill="#1b1d23" stroke="' + T + '" stroke-width="2.5"/>' +
    gEngranaje('j-cerradura-eng1', 42, 30, 16, 10) +
    gEngranaje('j-cerradura-eng2', 80, 21, 10, 8) +
    gEngranaje('j-cerradura-eng3', 112, 33, 12, 9) +
    '<rect x="248" y="10" width="40" height="38" rx="4" fill="#2b2e36" stroke="' + T + '" stroke-width="2.5"/>' +
    '<rect x="262" y="21" width="16" height="16" rx="2" fill="#0d0e12"/>' +
    '<g class="j-cerradura-pestillo"><rect x="178" y="22" width="96" height="14" rx="4" fill="#9097a6" stroke="' + T + '" stroke-width="2.5"/>' +
    '<rect x="200" y="15" width="12" height="28" rx="3" fill="#6a6f7d" stroke="' + T + '" stroke-width="2.3"/>' +
    '<circle cx="206" cy="29" r="3" fill="#5fe07a" stroke="' + T + '" stroke-width="1.5"/></g>' +
    '</svg>';
  var SVG_CANDADO = '<svg class="j-cerradura-candado" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 11V8a4.5 4.5 0 0 1 9 0v3" fill="none" stroke="' + T + '" stroke-width="2.6"/>' +
    '<rect x="4" y="10.5" width="16" height="12" rx="3" fill="#f5c242" stroke="' + T + '" stroke-width="2.2"/><circle cx="12" cy="16" r="1.8" fill="' + T + '"/></svg>';

  /* ---------- montar ---------- */
  function montar(caja, api) {
    inyectarEstilo();
    var N = crearNucleo();
    var st = N.estado;
    var calma = !!api.calma;
    var actual = [null, null, null, null];
    var ganado = false, bloqueado = false, avisoPista = false, dichoCasi = false;
    var timers = [];
    function despues(ms, fn) { var t = setTimeout(fn, ms); timers.push(t); return t; }

    var raiz = el('div', 'j-cerradura');
    var puerta = el('div', 'j-cerradura-puerta');
    puerta.appendChild(el('div', 'j-cerradura-luzpuerta'));
    var cab = el('div', 'j-cerradura-cab');
    var lblIntentos = el('div', 'j-cerradura-intentos');
    var btnPista = el('button', 'btn oro peq j-cerradura-pista', 'Pista');
    btnPista.type = 'button';
    btnPista.hidden = true;
    cab.appendChild(lblIntentos);
    cab.appendChild(btnPista);
    puerta.appendChild(cab);

    var hist = el('div', 'j-cerradura-hist');
    var filas = el('div', 'j-cerradura-filas');
    hist.appendChild(filas);
    hist.appendChild(el('div', 'j-cerradura-leyenda',
      '<span><i class="j-cerradura-luz j-cerradura-v"></i>en su sitio</span><span><i class="j-cerradura-luz j-cerradura-d"></i>está, pero en otro sitio</span>'));
    puerta.appendChild(hist);

    var placa = el('div', 'j-cerradura-placa', SVG_MECA);
    var huecosEl = el('div', 'j-cerradura-huecos');
    var huecos = [];
    for (var i = 0; i < 4; i++) {
      var h = el('button', 'j-cerradura-hueco');
      h.type = 'button';
      h.setAttribute('data-p', i);
      huecosEl.appendChild(h);
      huecos.push(h);
    }
    placa.appendChild(huecosEl);
    puerta.appendChild(placa);
    raiz.appendChild(puerta);

    var paleta = el('div', 'j-cerradura-paleta');
    var fichas = SIMBOLOS.map(function (s, k) {
      var b = el('button', 'j-cerradura-ficha', svgSimbolo(k));
      b.type = 'button';
      b.setAttribute('data-k', k);
      b.setAttribute('aria-label', s.nombre);
      paleta.appendChild(b);
      return b;
    });
    raiz.appendChild(paleta);
    var btnProbar = el('button', 'btn verde j-cerradura-probar', 'Probar');
    btnProbar.type = 'button';
    raiz.appendChild(btnProbar);
    caja.appendChild(raiz);

    /* ---------- pintar ---------- */
    var ultimaPintada = -1;
    function pintarHistorial(animarUltima) {
      var html = '', n, j;
      for (n = 0; n < st.max; n++) {
        var x = st.intentos[n];
        if (!x) {
          html += '<div class="j-cerradura-fila j-cerradura-vacia"><span class="j-cerradura-num">' + (n + 1) + '</span><span class="j-cerradura-minis">' +
            '<i class="j-cerradura-mini-v"></i><i class="j-cerradura-mini-v"></i><i class="j-cerradura-mini-v"></i><i class="j-cerradura-mini-v"></i></span>' +
            '<span class="j-cerradura-luces"><i class="j-cerradura-luz"></i><i class="j-cerradura-luz"></i><i class="j-cerradura-luz"></i><i class="j-cerradura-luz"></i></span></div>';
          continue;
        }
        var nueva = animarUltima && n === st.intentos.length - 1;
        html += '<div class="j-cerradura-fila' + (nueva ? ' j-cerradura-nueva' : '') + '" data-n="' + n + '"><span class="j-cerradura-num">' + (n + 1) + '</span><span class="j-cerradura-minis">';
        for (j = 0; j < 4; j++) html += svgSimbolo(x.prueba[j], 'j-cerradura-mini');
        html += '</span><span class="j-cerradura-luces" aria-label="' + x.verdes + ' verdes y ' + x.doradas + ' doradas">';
        for (j = 0; j < 4; j++) {
          var cl = j < x.verdes ? ' j-cerradura-v' : (j < x.verdes + x.doradas ? ' j-cerradura-d' : '');
          html += '<i class="j-cerradura-luz' + cl + '"' + (nueva && !calma ? ' style="animation-delay:' + (0.15 + j * 0.12) + 's"' : '') + '></i>';
        }
        html += '</span></div>';
      }
      filas.innerHTML = html;
      ultimaPintada = st.intentos.length;
    }
    function pintar() {
      var usados = {};
      actual.forEach(function (k) { if (k !== null) usados[k] = true; });
      huecos.forEach(function (h, p) {
        var k = actual[p];
        var fijo = st.fijos[p] !== null;
        h.classList.toggle('j-cerradura-fijo', fijo);
        h.innerHTML = (k !== null ? svgSimbolo(k) : '') + (fijo ? SVG_CANDADO : '');
        h.setAttribute('aria-label', 'Hueco ' + (p + 1) + (k !== null ? ': ' + SIMBOLOS[k].nombre : ': vacío') + (fijo ? ' (con candado)' : ''));
      });
      fichas.forEach(function (b, k) { b.disabled = ganado || !!usados[k]; });
      var lleno = actual.every(function (k) { return k !== null; });
      btnProbar.disabled = ganado || bloqueado || !lleno;
      var n = Math.min(st.intentos.length + 1, st.max);
      if (ganado) lblIntentos.innerHTML = '¡Abierta!<small>La puerta cede…</small>';
      else if (bloqueado) lblIntentos.innerHTML = '¡Sin intentos!<small>El villano cambia la combinación…</small>';
      else lblIntentos.innerHTML = 'Intento ' + n + ' de ' + st.max +
        '<small>' + (N.quedan() === 1 ? '¡Último intento!' : 'Te quedan ' + N.quedan() + ' intentos') + '</small>';
      btnPista.hidden = ganado || bloqueado || !N.pistaDisponible();
    }

    function tocarFicha(k) {
      if (ganado || bloqueado) return;
      if (actual.indexOf(k) >= 0) return;
      var p = actual.indexOf(null);
      if (p < 0) {
        api.sonido('mal');
        huecosEl.classList.remove('j-cerradura-mal'); void huecosEl.offsetWidth; huecosEl.classList.add('j-cerradura-mal');
        return;
      }
      actual[p] = k;
      api.sonido('toque');
      pintar();
    }
    function tocarHueco(p) {
      if (ganado || bloqueado) return;
      if (st.fijos[p] !== null) { api.sonido('mal'); return; }
      if (actual[p] === null) return;
      actual[p] = null;
      api.sonido('toque');
      pintar();
    }

    function probar() {
      if (ganado || bloqueado) return;
      if (actual.some(function (k) { return k === null; })) return;
      var r = N.probar(actual.slice());
      if (!r) return;
      if (r.repetido) {
        api.sonido('mal');
        api.decir('¡Esa combinación ya la has probado! Cambia algún símbolo, Natalia.');
        return;
      }
      pintarHistorial(true);
      pintar();
      if (r.acierto) { victoria(); return; }
      api.sonido(r.verdes >= 2 ? 'bien' : 'paso');
      if (r.agotado) { risaVillano(); return; }
      if (N.pistaDisponible() && !avisoPista) {
        avisoPista = true;
        api.decir('¿Te echamos una mano? Pulsa «Pista» y fijamos un símbolo en su sitio.');
      } else if (r.verdes === 3 && !dichoCasi) {
        dichoCasi = true;
        api.decir('¡Uy, tres en su sitio! Melchor ya oye crujir la cerradura…');
      } else if (N.quedan() === 1) {
        api.decir('¡Último intento! Piénsalo bien… ¡tú puedes!');
      }
    }

    function risaVillano() {
      bloqueado = true;
      raiz.classList.add('j-cerradura-bloq');
      pintar();
      api.sonido('mal');
      api.decir('Je, je, je… ¡El villano ha cambiado la combinación! Tranquila: ahora tienes 10 intentos.');
      puerta.classList.remove('j-cerradura-risa'); void puerta.offsetWidth; puerta.classList.add('j-cerradura-risa');
      despues(1300, function () {
        N.reiniciar();
        actual = [null, null, null, null];
        avisoPista = false; dichoCasi = false;
        bloqueado = false;
        raiz.classList.remove('j-cerradura-bloq');
        puerta.classList.remove('j-cerradura-risa');
        pintarHistorial(false);
        pintar();
      });
    }

    function usarPista() {
      if (ganado || bloqueado) return;
      var p = N.pista();
      if (p < 0) return;
      var k = st.fijos[p];
      var otro = actual.indexOf(k);
      if (otro >= 0 && otro !== p) actual[otro] = null;
      actual[p] = k;
      api.sonido('bien');
      var cual = SIMBOLOS[k].corto;
      api.decir('¡Hecho! ' + cual.charAt(0).toUpperCase() + cual.slice(1) + ' va en el hueco ' + (p + 1) + '. Le hemos puesto un candadito para que no se mueva.');
      pintar();
    }

    function victoria() {
      ganado = true;
      bloqueado = true;
      pintar();
      api.sonido('gana');
      api.decir('¡Clic, clac! ¡La cerradura se ha abierto! Rápido, Natalia: ¡adentro!');
      raiz.classList.add('j-cerradura-abierta');
      despues(calma ? 600 : 1550, function () { api.ganar(); });
    }

    /* ---------- eventos ---------- */
    function alTocarPaleta(ev) {
      var b = ev.target.closest ? ev.target.closest('.j-cerradura-ficha') : null;
      if (!b || b.disabled) return;
      tocarFicha(+b.getAttribute('data-k'));
    }
    function alTocarHuecos(ev) {
      var b = ev.target.closest ? ev.target.closest('.j-cerradura-hueco') : null;
      if (!b) return;
      tocarHueco(+b.getAttribute('data-p'));
    }
    function alTeclear(ev) {
      var t = ev.target;
      if (ganado || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || ''))) return;
      var k = ev.key || '';
      if (k >= '1' && k <= '6') { ev.preventDefault(); tocarFicha(+k - 1); }
      else if (k === 'Enter') { ev.preventDefault(); probar(); }
      else if (k === 'Backspace') {
        ev.preventDefault();
        for (var p = 3; p >= 0; p--) if (actual[p] !== null && st.fijos[p] === null) { tocarHueco(p); break; }
      }
    }
    paleta.addEventListener('click', alTocarPaleta);
    huecosEl.addEventListener('click', alTocarHuecos);
    btnProbar.addEventListener('click', probar);
    btnPista.addEventListener('click', usarPista);
    window.addEventListener('keydown', alTeclear);

    pintarHistorial(false);
    pintar();
    api.decir('La puerta tiene una cerradura de cuatro símbolos que no se repiten. ¡Prueba una combinación y fíjate en las luces!');

    if (api.prueba) {
      // Resuelve por el camino normal: vacía los huecos, toca los símbolos correctos en la paleta y pulsa «Probar».
      window.__resolver = function () {
        if (ganado || bloqueado) return;
        var p;
        for (p = 0; p < 4; p++) if (st.fijos[p] === null && actual[p] !== null) tocarHueco(p);
        for (p = 0; p < 4; p++) if (actual[p] === null) tocarFicha(st.codigo[p]);
        probar();
      };
    }

    return function desmontar() {
      timers.forEach(clearTimeout);
      window.removeEventListener('keydown', alTeclear);
      paleta.removeEventListener('click', alTocarPaleta);
      huecosEl.removeEventListener('click', alTocarHuecos);
      btnProbar.removeEventListener('click', probar);
      btnPista.removeEventListener('click', usarPista);
      if (raiz.parentNode) raiz.parentNode.removeChild(raiz);
      if (api.prueba) { try { delete window.__resolver; } catch (e) { window.__resolver = undefined; } }
    };
  }

  window.JUEGOS = window.JUEGOS || {};
  window.JUEGOS[ID] = {
    titulo: 'La cerradura del villano',
    reglas: 'Adivina los 4 símbolos de la cerradura (no se repiten). Luz verde: símbolo en su sitio. Luz dorada: está, pero en otro sitio.',
    montar: montar,
    // solo para las pruebas automáticas (node)
    _nucleo: { SIMBOLOS: SIMBOLOS, puntuar: puntuar, todosLosCodigos: todosLosCodigos, crearNucleo: crearNucleo, INTENTOS_1: INTENTOS_1, INTENTOS_2: INTENTOS_2, PISTAS_MAX: PISTAS_MAX }
  };
})();
