/* Generador de códigos QR (modo byte, versiones 1 a 10), sin dependencias.
   QR.crear(texto, nivel = 'M', mascaraForzada = -1) -> { n, m (matriz n×n de 0/1), version, mascara, nivel }
   QR.svg(texto, opciones) -> cadena SVG */
(function (raiz) {
  const ECC = { L: [7, 10, 15, 20, 26, 18, 20, 24, 30, 18], M: [10, 16, 26, 18, 24, 16, 18, 22, 22, 26], Q: [13, 22, 18, 26, 18, 24, 18, 22, 20, 24], H: [17, 28, 22, 16, 22, 28, 26, 26, 24, 28] };
  const BLOQ = { L: [1, 1, 1, 1, 1, 2, 2, 2, 2, 4], M: [1, 1, 1, 2, 2, 4, 4, 4, 5, 5], Q: [1, 1, 2, 2, 4, 4, 6, 6, 8, 8], H: [1, 1, 2, 4, 4, 4, 5, 6, 8, 8] };
  const FMT = { L: 1, M: 0, Q: 3, H: 2 };
  const VMAX = 10;

  function modulosCrudos(v) { let r = (16 * v + 128) * v + 64; if (v >= 2) { const a = Math.floor(v / 7) + 2; r -= (25 * a - 10) * a - 55; if (v >= 7) r -= 36; } return r; }
  const totalPalabras = v => Math.floor(modulosCrudos(v) / 8);
  const palabrasDatos = (v, niv) => totalPalabras(v) - ECC[niv][v - 1] * BLOQ[niv][v - 1];
  function alineacion(v) {
    if (v === 1) return [];
    const num = Math.floor(v / 7) + 2, paso = Math.ceil((v * 4 + 4) / (num * 2 - 2)) * 2, r = [6];
    for (let pos = v * 4 + 17 - 7; r.length < num; pos -= paso) r.splice(1, 0, pos);
    return r;
  }

  // --- Reed-Solomon sobre GF(256), polinomio 0x11D ---
  function mul(x, y) { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; }
  function divisor(grado) {
    const r = new Array(grado).fill(0); r[grado - 1] = 1; let raizG = 1;
    for (let i = 0; i < grado; i++) { for (let j = 0; j < grado; j++) { r[j] = mul(r[j], raizG); if (j + 1 < grado) r[j] ^= r[j + 1]; } raizG = mul(raizG, 2); }
    return r;
  }
  function resto(datos, div) {
    const r = div.map(() => 0);
    for (const b of datos) { const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => { r[i] ^= mul(c, f); }); }
    return r;
  }

  // reparte los datos en bloques, añade la corrección de errores y entrelaza
  function conCorreccion(datos, v, niv) {
    const nb = BLOQ[niv][v - 1], ec = ECC[niv][v - 1], crudo = totalPalabras(v);
    const cortos = nb - crudo % nb, largoCorto = Math.floor(crudo / nb), div = divisor(ec), bloques = [];
    for (let i = 0, k = 0; i < nb; i++) {
      const d = datos.slice(k, k + largoCorto - ec + (i < cortos ? 0 : 1)); k += d.length;
      const e = resto(d, div); if (i < cortos) d.push(0);
      bloques.push(d.concat(e));
    }
    const r = [];
    for (let i = 0; i < bloques[0].length; i++) bloques.forEach((b, j) => { if (i !== largoCorto - ec || j >= cortos) r.push(b[i]); });
    return r;
  }

  // matriz con los dibujos fijos; fun[y][x] = 1 donde no van datos
  function base(v) {
    const n = v * 4 + 17, m = [], fun = [];
    for (let y = 0; y < n; y++) { m.push(new Array(n).fill(0)); fun.push(new Array(n).fill(0)); }
    const pon = (x, y, on) => { if (x >= 0 && x < n && y >= 0 && y < n) { m[y][x] = on ? 1 : 0; fun[y][x] = 1; } };
    for (let i = 0; i < n; i++) { pon(6, i, i % 2 === 0); pon(i, 6, i % 2 === 0); }
    const buscador = (cx, cy) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)); pon(cx + dx, cy + dy, d !== 2 && d !== 4); } };
    buscador(3, 3); buscador(n - 4, 3); buscador(3, n - 4);
    const al = alineacion(v), na = al.length;
    for (let i = 0; i < na; i++) for (let j = 0; j < na; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === na - 1) || (i === na - 1 && j === 0)) continue;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) pon(al[i] + dx, al[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
    return { n, m, fun, pon };
  }
  function ponFormato(B, niv, masc) {
    const { n, pon } = B, dato = FMT[niv] << 3 | masc; let r = dato;
    for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
    const bits = (dato << 10 | r) ^ 0x5412, b = i => ((bits >>> i) & 1) !== 0;
    for (let i = 0; i <= 5; i++) pon(8, i, b(i));
    pon(8, 7, b(6)); pon(8, 8, b(7)); pon(7, 8, b(8));
    for (let i = 9; i < 15; i++) pon(14 - i, 8, b(i));
    for (let i = 0; i < 8; i++) pon(n - 1 - i, 8, b(i));
    for (let i = 8; i < 15; i++) pon(8, n - 15 + i, b(i));
    pon(8, n - 8, true);
  }
  function ponVersion(B, v) {
    if (v < 7) return;
    let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25);
    const bits = v << 12 | r;
    for (let i = 0; i < 18; i++) { const on = ((bits >>> i) & 1) !== 0, a = B.n - 11 + i % 3, b = Math.floor(i / 3); B.pon(a, b, on); B.pon(b, a, on); }
  }
  // el recorrido en zigzag de los datos: devuelve la lista de casillas [x, y] en orden
  function recorrido(B) {
    const { n, fun } = B, r = [];
    for (let der = n - 1; der >= 1; der -= 2) {
      if (der === 6) der = 5;
      for (let vert = 0; vert < n; vert++) for (let j = 0; j < 2; j++) {
        const x = der - j, sube = ((der + 1) & 2) === 0, y = sube ? n - 1 - vert : vert;
        if (!fun[y][x]) r.push([x, y]);
      }
    }
    return r;
  }
  const MASC = [
    (x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x, y) => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => x * y % 2 + x * y % 3 === 0,
    (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0
  ];
  function enmascarar(B, k) { const { n, m, fun } = B; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!fun[y][x] && MASC[k](x, y)) m[y][x] ^= 1; }

  function castigo(m, n) {
    let r = 0;
    const mete = (run, h) => { if (h[0] === 0) run += n; h.pop(); h.unshift(run); };
    const cuenta = h => { const k = h[1], nucleo = k > 0 && h[2] === k && h[3] === k * 3 && h[4] === k && h[5] === k; return (nucleo && h[0] >= k * 4 && h[6] >= k ? 1 : 0) + (nucleo && h[6] >= k * 4 && h[0] >= k ? 1 : 0); };
    const fin = (color, run, h) => { if (color) { mete(run, h); run = 0; } run += n; mete(run, h); return cuenta(h); };
    for (let pasada = 0; pasada < 2; pasada++) for (let a = 0; a < n; a++) {
      let color = 0, run = 0; const h = [0, 0, 0, 0, 0, 0, 0];
      for (let b = 0; b < n; b++) {
        const c = pasada ? m[b][a] : m[a][b];
        if (c === color) { run++; if (run === 5) r += 3; else if (run > 5) r++; }
        else { mete(run, h); if (!color) r += cuenta(h) * 40; color = c; run = 1; }
      }
      r += fin(color, run, h) * 40;
    }
    for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) { const c = m[y][x]; if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) r += 3; }
    let oscuros = 0; for (const fila of m) for (const c of fila) oscuros += c;
    const total = n * n;
    r += (Math.ceil(Math.abs(oscuros * 20 - total * 10) / total) - 1) * 10;
    return r;
  }

  function utf8(txt) { const r = []; for (const ch of unescape(encodeURIComponent(txt))) r.push(ch.charCodeAt(0)); return r; }

  function crear(texto, nivel, mascaraForzada, ceroExtra) {
    nivel = nivel || 'M';
    const bytes = utf8(texto);
    let v = 1;
    for (; v <= VMAX; v++) if (4 + (v < 10 ? 8 : 16) + bytes.length * 8 <= palabrasDatos(v, nivel) * 8) break;
    if (v > VMAX) throw new Error('El texto es demasiado largo para este generador de QR');
    const cap = palabrasDatos(v, nivel) * 8, bits = [];
    const mete = (val, largo) => { for (let i = largo - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    mete(4, 4); mete(bytes.length, v < 10 ? 8 : 16); bytes.forEach(b => mete(b, 8));
    mete(0, Math.min(4, cap - bits.length)); mete(0, (8 - bits.length % 8) % 8);
    if (ceroExtra && bits.length < cap) mete(0, 8); // solo para comparar con otro generador que mete un byte a cero antes del relleno
    for (let p = 0xEC; bits.length < cap; p ^= 0xEC ^ 0x11) mete(p, 8);
    const datos = []; for (let i = 0; i < bits.length; i += 8) { let b = 0; for (let j = 0; j < 8; j++) b = b << 1 | bits[i + j]; datos.push(b); }
    const todo = conCorreccion(datos, v, nivel);
    const B = base(v); ponFormato(B, nivel, 0); ponVersion(B, v);
    recorrido(B).forEach(([x, y], i) => { if (i < todo.length * 8) B.m[y][x] = (todo[i >>> 3] >>> (7 - (i & 7))) & 1; });
    let mejor = mascaraForzada, min = Infinity;
    if (!(mejor >= 0 && mejor <= 7)) for (let k = 0; k < 8; k++) {
      enmascarar(B, k); ponFormato(B, nivel, k);
      const c = castigo(B.m, B.n); if (c < min) { min = c; mejor = k; }
      enmascarar(B, k);
    }
    enmascarar(B, mejor); ponFormato(B, nivel, mejor);
    return { n: B.n, m: B.m, version: v, mascara: mejor, nivel };
  }

  function svg(texto, o) {
    o = o || {};
    const q = crear(texto, o.nivel || 'M'), margen = o.margen == null ? 4 : o.margen, t = q.n + margen * 2;
    let d = '';
    for (let y = 0; y < q.n; y++) for (let x = 0; x < q.n; x++) {
      if (!q.m[y][x]) continue;
      let w = 1; while (x + w < q.n && q.m[y][x + w]) w++;
      d += `M${x + margen} ${y + margen}h${w}v1h${-w}z`; x += w - 1;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${t} ${t}" shape-rendering="crispEdges"><rect width="${t}" height="${t}" fill="${o.fondo || '#fff'}"/><path d="${d}" fill="${o.color || '#17132b'}"/></svg>`;
  }

  const QR = { crear, svg, _: { base, ponFormato, ponVersion, recorrido, MASC, BLOQ, ECC, FMT, totalPalabras } };
  if (typeof module !== 'undefined' && module.exports) module.exports = QR; else raiz.QR = QR;
})(typeof window !== 'undefined' ? window : this);
