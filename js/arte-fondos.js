/* Misión Papá Noel — decorados. Mundo de 1000×1250.
   Cada decorado devuelve { defs, fondo, frente }: «fondo» va detrás de los
   personajes y «frente» delante (tapa la parte de abajo de los cuerpos). */
(function () {
  const A = window.ARTE = window.ARTE || {};
  const lin = (...a) => A.lin(...a), rad = (...a) => A.rad(...a);
  let semilla = 3;
  const azar = () => (semilla = semilla * 16807 % 2147483647) / 2147483647;
  const estrellas = (n, y0, y1, cls = 'titila') => {
    let s = '';
    for (let i = 0; i < n; i++) {
      const x = azar() * 1000, y = y0 + azar() * (y1 - y0), r = .8 + azar() * 2.2;
      s += `<circle class="${cls}" style="animation-delay:${(-azar() * 4).toFixed(2)}s" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="#fff" opacity="${(.4 + azar() * .6).toFixed(2)}"/>`;
    }
    return s;
  };
  A.estrellas = estrellas;

  const estrellaBelen = (x, y, s = 1) => `
    <g id="belen" transform="translate(${x} ${y}) scale(${s})">
      <circle r="230" fill="url(#gBelenHalo)"/>
      <path d="M-8 0 L-520 820 L-300 860 Z" fill="url(#gBelenCola)" opacity=".4"/>
      <g class="gira-lento"><path d="M0 -120 L10 -12 L120 0 L10 12 L0 120 L-10 12 L-120 0 L-10 -12 Z" fill="#fffbe0" opacity=".85"/>
      <path d="M0 -70 L8 -8 L70 0 L8 8 L0 70 L-8 8 L-70 0 L-8 -8 Z" fill="#fff" transform="rotate(45)" opacity=".8"/></g>
      <circle r="26" fill="#fff"/><circle r="40" fill="#fff6c0" opacity=".5"/>
    </g>`;
  const defsBelen = `${rad('gBelenHalo', [[0, '#fff6c8', .9], [.25, '#ffe58a', .45], [1, '#ffe58a', 0]])}
    ${lin('gBelenCola', [[0, '#fff3b0', .85], [.55, '#fff3b0', 0]], 1, 0, 0, 1)}`;

  /* ---------------- Oriente: desierto de noche con la estrella ---------------- */
  A.oriente = function () {
    const palmera = (x, y, s, f = '#170f2c') => `<g transform="translate(${x} ${y}) scale(${s})" fill="${f}">
      <path d="M-6 0 C-2 -60 4 -120 14 -190 L22 -190 C12 -120 8 -60 8 0 Z"/>
      <path d="M18 -190 C-30 -214 -80 -200 -104 -160 C-60 -184 -20 -186 18 -190 Z M18 -190 C60 -220 110 -206 130 -168 C90 -190 54 -192 18 -190 Z M18 -190 C-6 -240 -50 -250 -78 -236 C-34 -232 -8 -214 18 -190 Z M18 -190 C40 -244 84 -254 112 -238 C70 -232 42 -214 18 -190 Z"/></g>`;
    const camello = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#1c1236">
      <path d="M-60 0 L-56 -40 C-70 -46 -76 -70 -60 -84 C-40 -100 -20 -76 -4 -96 C14 -118 34 -90 40 -70 C52 -76 62 -96 70 -110 C74 -124 90 -126 96 -114 C100 -104 92 -100 86 -96 C80 -70 70 -50 56 -40 L58 0 L50 0 L46 -34 L-38 -34 L-44 0 Z"/></g>`;
    const defs = `${defsBelen}
      ${lin('gOrCielo', [[0, '#070b22'], [.45, '#1a1a4e'], [.75, '#3d2a68'], [1, '#7a4a7a']])}
      ${lin('gDuna1', [[0, '#5a4a7a'], [1, '#2e2650']])}
      ${lin('gDuna2', [[0, '#8a6a86'], [1, '#4a3660']])}
      ${lin('gDuna3', [[0, '#c79a86'], [.4, '#a27a7e'], [1, '#5a4064']])}
      ${rad('gLunaLuz', [[0, '#ffe8c0', .5], [1, '#ffe8c0', 0]])}`;
    const fondo = `
      <rect width="1000" height="1250" fill="url(#gOrCielo)"/>
      ${estrellas(140, 0, 760)}
      ${estrellaBelen(770, 210, .9)}
      <path d="M0 800 C120 770 220 790 320 776 C420 762 520 790 640 772 C760 756 880 786 1000 770 L1000 900 L0 900 Z" fill="url(#gDuna1)"/>
      <g fill="#24183f" opacity=".95">
        <path d="M120 790 L120 730 C120 700 150 690 160 660 C170 690 200 700 200 730 L200 790 Z"/>
        <rect x="200" y="740" width="90" height="50"/><path d="M220 740 C220 712 270 712 270 740 Z"/>
        <rect x="290" y="720" width="18" height="70"/><path d="M290 720 L299 690 L308 720 Z"/>
        <rect x="80" y="750" width="40" height="40"/>
      </g>
      ${camello(640, 790, .7)}${camello(720, 792, .6)}
      <path d="M0 880 C150 840 300 870 460 850 C620 830 760 868 1000 846 L1000 1000 L0 1000 Z" fill="url(#gDuna2)"/>
      ${palmera(880, 870, 1.1)}${palmera(940, 880, .8)}${palmera(70, 900, .9)}`;
    const frente = `
      <path d="M-20 1050 C160 1010 340 1040 520 1022 C700 1004 860 1034 1020 1012 L1020 1270 L-20 1270 Z" fill="url(#gDuna3)"/>
      <path d="M-20 1050 C160 1010 340 1040 520 1022 C700 1004 860 1034 1020 1012" fill="none" stroke="#e8c0a0" stroke-width="4" opacity=".5"/>
      <path d="M120 1110 q30 -8 60 0 M600 1080 q40 -10 80 0 M380 1180 q30 -8 60 0" stroke="#7a5a6a" stroke-width="4" fill="none" opacity=".5" stroke-linecap="round"/>`;
    return { defs, fondo, frente };
  };

  /* ---------------- El taller de Papá Noel ---------------- */
  A.taller = function () {
    const defs = `
      ${lin('gTaPared', [[0, '#5a321c'], [1, '#2e180c']])}
      ${lin('gTaTabla', [[0, '#8a5530'], [.5, '#6e3f22'], [1, '#55301a']], 0, 0, 1, 0)}
      ${lin('gTaVentana', [[0, '#0d1638'], [1, '#2d3d78']])}
      ${rad('gTaFuego', [[0, '#ffd36a', .75], [.4, '#ff8a2a', .35], [1, '#ff6a1a', 0]])}
      ${lin('gTaPiedra', [[0, '#6a6470'], [1, '#3a3640']])}
      ${lin('gTaMesa', [[0, '#9a6238'], [.2, '#7a4626'], [1, '#3e2210']])}
      ${rad('gTaVela', [[0, '#fff2b0', .9], [.3, '#ffcf5a', .4], [1, '#ffb030', 0]])}
      ${lin('gTaLlama', [[0, '#fff6c0'], [.5, '#ffb43a'], [1, '#ff5a1a']])}
      <clipPath id="cTaVentana"><rect x="96" y="176" width="300" height="372" rx="8"/></clipPath>`;
    let tablas = '';
    for (let x = 0; x < 1000; x += 84) tablas += `<rect x="${x}" y="0" width="84" height="1250" fill="url(#gTaTabla)" opacity=".55"/><path d="M${x} 0 V1250" stroke="#2a150a" stroke-width="3" opacity=".6"/>`;
    let nieveV = '';
    for (let i = 0; i < 40; i++) nieveV += `<circle class="cae" style="animation-delay:${(-azar() * 6).toFixed(2)}s;animation-duration:${(4 + azar() * 4).toFixed(2)}s" cx="${(100 + azar() * 290).toFixed(0)}" cy="${(170 + azar() * 60).toFixed(0)}" r="${(1.5 + azar() * 3).toFixed(1)}" fill="#fff" opacity=".85"/>`;
    let piedras = '';
    for (let y = 560; y < 1010; y += 50) for (let x = 630 + ((y / 50) % 2) * 30; x < 970; x += 64) piedras += `<rect x="${x}" y="${y}" width="58" height="44" rx="10" fill="url(#gTaPiedra)" stroke="#26222a" stroke-width="3"/>`;
    const bombis = [...Array(13)].map((_, i) => {
      const x = 40 + i * 76, y = 92 + Math.sin(i * 1.3) * 10 + 22;
      const col = ['#ff4d5e', '#ffd24a', '#4ad18a', '#4aa8ff', '#ff8ad8'][i % 5];
      return `<g class="bombilla" data-col="${col}"><circle cx="${x}" cy="${y}" r="26" fill="${col}" opacity=".25" class="halo"/><ellipse cx="${x}" cy="${y}" rx="10" ry="14" fill="${col}" stroke="#1a1010" stroke-width="2"/><rect x="${x - 6}" y="${y - 22}" width="12" height="9" fill="#3a3a3a"/></g>`;
    }).join('');
    const fondo = `
      <rect width="1000" height="1250" fill="url(#gTaPared)"/>${tablas}
      <rect x="0" y="0" width="1000" height="60" fill="#2a150a"/>
      <g clip-path="url(#cTaVentana)">
        <rect x="96" y="176" width="300" height="372" fill="url(#gTaVentana)"/>
        <circle cx="320" cy="250" r="34" fill="#fff6d8"/><circle cx="332" cy="242" r="34" fill="url(#gTaVentana)"/>
        ${estrellas(16, 180, 420)}
        <path d="M96 470 C160 440 240 456 300 444 C340 438 370 446 396 440 L396 548 L96 548 Z" fill="#e8f0fa"/>
        <path d="M150 470 l20 -60 l20 60 Z M300 452 l16 -46 l16 46 Z" fill="#1a3a2a"/>
        <g id="taller-huellas" opacity="0" fill="#8aa0c4">${[[130, 520], [168, 506], [204, 520], [240, 504], [276, 516], [312, 500], [350, 512]].map(([x, y], i) => `<g transform="translate(${x} ${y}) rotate(${i % 2 ? 12 : -12})"><ellipse rx="9" ry="12"/><circle cx="-7" cy="-14" r="3.4"/><circle cx="0" cy="-17" r="3.4"/><circle cx="7" cy="-14" r="3.4"/></g>`).join('')}</g>
        <g id="taller-sombra" opacity="0" transform="translate(246 640) scale(.62)"><use href="#sombraVentana"/></g>
        ${nieveV}
      </g>
      <rect x="86" y="166" width="320" height="392" rx="12" fill="none" stroke="#3a1e0c" stroke-width="20"/>
      <path d="M246 170 V556 M90 362 H402" stroke="#3a1e0c" stroke-width="12"/>
      <rect x="70" y="552" width="352" height="26" rx="6" fill="#6e3f22" stroke="#2a150a" stroke-width="3"/>
      <g id="taller-pelos" opacity="0">
        <path d="M120 560 q8 -20 2 -40 M128 562 q12 -18 10 -36 M140 560 q-2 -22 8 -34 M372 556 q6 -18 0 -34 M382 558 q10 -16 6 -30" stroke="#7fcf2a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      </g>
      <circle cx="800" cy="800" r="320" fill="url(#gTaFuego)" class="aviva"/>
      ${piedras}
      <rect x="610" y="520" width="380" height="46" rx="8" fill="#5a3a26" stroke="#26140a" stroke-width="4"/>
      <path d="M700 1000 V760 C700 700 900 700 900 760 V1000 Z" fill="#140a06"/>
      <g class="llamas">
        <path class="llama l1" d="M740 1000 C720 940 760 900 770 860 C790 900 830 930 810 1000 Z" fill="url(#gTaLlama)"/>
        <path class="llama l2" d="M790 1000 C770 920 820 880 830 820 C856 880 880 920 860 1000 Z" fill="url(#gTaLlama)"/>
        <path class="llama l3" d="M760 1000 C770 960 800 950 800 920 C826 950 840 970 830 1000 Z" fill="#fff2b0" opacity=".85"/>
      </g>
      <g transform="translate(660 470)"><rect x="0" y="0" width="60" height="50" rx="6" fill="#d62f3f" stroke="#26140a" stroke-width="3"/><path d="M30 0 V50 M0 25 H60" stroke="#f5c242" stroke-width="6"/></g>
      <g transform="translate(760 440)"><circle cx="30" cy="40" r="34" fill="#a8703a" stroke="#26140a" stroke-width="3"/><circle cx="8" cy="12" r="12" fill="#a8703a" stroke="#26140a" stroke-width="3"/><circle cx="52" cy="12" r="12" fill="#a8703a" stroke="#26140a" stroke-width="3"/><circle cx="20" cy="34" r="3" fill="#1a0a04"/><circle cx="40" cy="34" r="3" fill="#1a0a04"/><ellipse cx="30" cy="48" rx="8" ry="6" fill="#d8a878"/></g>
      <g transform="translate(870 470)"><rect x="0" y="10" width="70" height="40" rx="6" fill="#2f6fd0" stroke="#26140a" stroke-width="3"/><rect x="40" y="-14" width="26" height="26" fill="#2f6fd0" stroke="#26140a" stroke-width="3"/><circle cx="14" cy="52" r="9" fill="#26140a"/><circle cx="56" cy="52" r="9" fill="#26140a"/></g>
      <path d="M0 74 Q125 120 250 84 T500 84 T750 84 T1000 84" fill="none" stroke="#1d4a2a" stroke-width="14"/>
      ${bombis}`;
    const frente = `
      <rect x="-20" y="985" width="1040" height="290" fill="url(#gTaMesa)" stroke="#26140a" stroke-width="4"/>
      <rect x="-20" y="985" width="1040" height="18" fill="#b37a4c" opacity=".7"/>
      <g id="taller-carta" transform="translate(330 1010) rotate(-4)">
        <rect width="300" height="200" rx="6" fill="#fffaf0" stroke="#c8b89a" stroke-width="3"/>
        <g font-family="Caveat, 'Segoe Script', cursive" fill="#3a2a5a" font-size="30" font-weight="700">
          <text x="20" y="40">Querida Natalia:</text>
          <text x="20" y="80" font-size="25">este año te has portado</text>
          <text x="20" y="112" font-size="25">tan, tan bien, que esta vez</text>
          <text x="20" y="144" font-size="25">te escribo yo a ti. Alguien</text>
          <text x="20" y="176" font-size="25">que te quiere muchísimo…</text>
        </g>
      </g>
      <g transform="translate(700 1030)"><rect x="-26" y="0" width="52" height="44" rx="10" fill="#1a1a2a"/><path d="M0 4 C20 -60 60 -120 100 -150 C70 -100 40 -50 8 6 Z" fill="#f5f0e0" stroke="#b8b0a0" stroke-width="2"/></g>
      <g transform="translate(150 960)">
        <circle cy="-70" r="90" fill="url(#gTaVela)" class="aviva" id="taller-vela-luz"/>
        <rect x="-20" y="-60" width="40" height="80" rx="6" fill="#fff4dc" stroke="#c8b89a" stroke-width="3"/>
        <path class="llama l2" d="M0 -64 C-12 -84 -4 -100 0 -112 C6 -100 12 -84 0 -64 Z" fill="url(#gTaLlama)" id="taller-vela"/>
        <ellipse cx="0" cy="22" rx="40" ry="10" fill="#d8c8a0"/>
      </g>
      <path id="taller-oscuro" d="M-20 -20 H1020 V1270 H-20 Z M96 176 H396 V548 H96 Z" fill-rule="evenodd" fill="#040818" opacity="0" pointer-events="none"/>`;
    const sombraDef = `<g id="sombraVentana">${A.sombra().svg.replace('id="sombra"', 'id="sombra-v"').replace('id="sombra-ojos"', 'id="sombra-v-ojos"')}</g>`;
    return { defs: defs + sombraDef, fondo, frente };
  };

  /* ---------------- piezas comunes de exteriores ---------------- */
  const pino = (x, y, s, c1 = '#1f5a3a', c2 = '#123824', nieve = true) => `<g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-8" y="-22" width="16" height="26" fill="#4a2e1a"/>
    <path d="M0 -150 L-50 -70 L-28 -72 L-64 -12 L64 -12 L28 -72 L50 -70 Z" fill="${c1}" stroke="${c2}" stroke-width="3" stroke-linejoin="round"/>
    ${nieve ? `<path d="M0 -150 L-22 -114 L-8 -118 L0 -110 L10 -118 L22 -114 Z M-40 -66 L-20 -68 L-10 -60 L4 -68 L22 -62 L38 -68 L28 -74 L-28 -74 Z M-60 -16 L-30 -18 L-16 -10 L4 -18 L26 -12 L60 -16 L64 -12 L-64 -12 Z" fill="#fff" opacity=".92"/>` : ''}</g>`;
  const nevada = n => { let s = ''; for (let i = 0; i < n; i++) { const d = 5 + azar() * 7; s += `<circle class="copo-svg" style="animation-duration:${d.toFixed(1)}s;animation-delay:${(-azar() * d).toFixed(1)}s" cx="${(azar() * 1100 - 20).toFixed(0)}" cy="-20" r="${(2 + azar() * 4).toFixed(1)}" fill="#fff" opacity="${(.5 + azar() * .5).toFixed(2)}"/>`; } return `<g pointer-events="none">${s}</g>`; };
  const montonNieve = (y, c = 'url(#gExNieve)') => `<path d="M-20 ${y} C140 ${y - 40} 300 ${y - 10} 470 ${y - 26} C640 ${y - 42} 820 ${y - 8} 1020 ${y - 30} L1020 1270 L-20 1270 Z" fill="${c}"/>
    <path d="M-20 ${y} C140 ${y - 40} 300 ${y - 10} 470 ${y - 26} C640 ${y - 42} 820 ${y - 8} 1020 ${y - 30}" fill="none" stroke="#fff" stroke-width="5" opacity=".8"/>`;
  const defsEx = `${lin('gExNieve', [[0, '#ffffff'], [.5, '#dfe9f6'], [1, '#a9bedc']])}`;
  const huella = (x, y, r, s = 1, col = '#8fa6c8') => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" fill="${col}"><ellipse rx="16" ry="22"/><circle cx="-13" cy="-26" r="6"/><circle cx="0" cy="-31" r="6"/><circle cx="13" cy="-26" r="6"/></g>`;
  const ojosBrillan = (id, x, y, s = 1) => `<g id="${id}" opacity="0" transform="translate(${x} ${y}) scale(${s})"><ellipse cx="-16" cy="0" rx="11" ry="6" fill="#f3e05a"/><ellipse cx="16" cy="0" rx="11" ry="6" fill="#f3e05a"/><circle cx="-14" cy="0" r="3.4" fill="#5a0a06"/><circle cx="18" cy="0" r="3.4" fill="#5a0a06"/></g>`;

  /* ---------------- El bosque y el lago helado (escena 3) ---------------- */
  A.bosque = function () {
    const defs = `${defsEx}
      ${lin('gBoCielo', [[0, '#081230'], [.6, '#1c3766'], [1, '#46679a']])}
      ${lin('gBoHielo', [[0, '#d8efff'], [.5, '#a3d2f2'], [1, '#6a9fcc']])}
      ${lin('gBoMonte', [[0, '#3c5486'], [1, '#22355e']])}
      ${lin('gBoPapel', [[0, '#f4ecd2'], [1, '#d6c79c']])}`;
    let pinosLejos = '';
    for (let x = -10; x < 1020; x += 38) pinosLejos += pino(x, 800 + Math.sin(x) * 6, .42 + azar() * .15, '#1a3c4a', '#10262f', true);
    const nota = `<g id="bosque-nota" transform="translate(800 830) rotate(6)">
      <rect x="-70" y="-60" width="140" height="150" rx="4" fill="url(#gBoPapel)" stroke="#8a7a50" stroke-width="3"/>
      <path d="M-50 -30 l12 -14 l8 16 l14 -18 M-46 4 q10 -16 20 0 t20 0 M10 0 l10 10 l10 -16 l12 10 M-48 40 c8 -14 18 14 26 0 M0 36 l8 -14 l8 14 l8 -14 M-40 66 h40 M10 66 l8 -8 l8 8" fill="none" stroke="#2f6a14" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="40" cy="-38" r="9" fill="#7fcf2a" opacity=".55"/><circle cx="-36" cy="70" r="12" fill="#7fcf2a" opacity=".4"/>
      <circle cx="0" cy="-64" r="7" fill="#777" stroke="#333" stroke-width="2"/></g>`;
    const fondo = `
      <rect width="1000" height="1250" fill="url(#gBoCielo)"/>${estrellas(70, 0, 560)}
      <circle cx="190" cy="170" r="54" fill="#fff6dc"/><circle cx="190" cy="170" r="90" fill="#fff6dc" opacity=".12"/>
      <path d="M-20 780 L120 560 L210 660 L340 500 L470 690 L600 540 L760 720 L880 600 L1020 760 L1020 820 L-20 820 Z" fill="url(#gBoMonte)"/>
      <path d="M120 560 L150 610 L130 604 L110 620 Z M340 500 L380 556 L350 548 L330 566 L310 544 Z M600 540 L640 594 L610 588 L590 604 L572 584 Z M880 600 L910 640 L884 636 Z" fill="#e8f0ff"/>
      ${pinosLejos}
      <path d="M-20 830 C200 810 600 812 1020 834 L1020 1000 L-20 1000 Z" fill="#e8f0fa"/>
      <ellipse cx="580" cy="900" rx="470" ry="78" fill="url(#gBoHielo)" stroke="#e8f6ff" stroke-width="5"/>
      <path d="M150 880 l60 14 l40 -10 l50 20 M500 870 l40 26 l70 -6 M700 910 l-40 18 l-60 -4 M320 930 l50 -12" fill="none" stroke="#ffffff" stroke-width="3" opacity=".75"/>
      <ellipse cx="300" cy="884" rx="90" ry="8" fill="#fff" opacity=".35"/>
      ${huella(560, 960, 20, .9)}${huella(610, 930, 10, .85)}${huella(650, 900, 25, .8)}${huella(520, 1000, 15, .95)}
      <g fill="#1e3550" stroke="#10203a" stroke-width="3"><ellipse cx="40" cy="850" rx="110" ry="62"/><ellipse cx="150" cy="872" rx="80" ry="46"/><ellipse cx="80" cy="820" rx="70" ry="44"/></g>
      <path d="M-20 836 q30 -18 60 -6 M90 790 q24 -14 50 0 M120 846 q20 -12 46 2" stroke="#fff" stroke-width="6" fill="none" opacity=".8" stroke-linecap="round"/>
      ${ojosBrillan('bosque-ojos', 85, 848, 1.1)}
      ${pino(840, 1040, 2.5)}
      ${nota}`;
    const frente = `${montonNieve(1060)}${huella(300, 1150, -10, 1.3)}${huella(380, 1100, 12, 1.2)}${nevada(46)}`;
    return { defs, fondo, frente };
  };

  /* ---------------- Colinas nevadas bajo la estrella (escena 4) ---------------- */
  A.colinas = function () {
    const defs = `${defsEx}${defsBelen}
      ${lin('gCoCielo', [[0, '#060a24'], [.55, '#1b1f56'], [1, '#3f3a7a']])}
      ${lin('gCoColina1', [[0, '#c6d4ee'], [1, '#7f93c0']])}
      ${lin('gCoColina2', [[0, '#e4ecfa'], [1, '#a2b6da']])}
      ${lin('gCoRayo', [[0, '#fff3b0', .9], [1, '#fff3b0', 0]], 1, 0, 0, 1)}
      ${rad('gCoBrillo', [[0, '#ffffff', 1], [.25, '#fff3b0', .8], [1, '#ffe58a', 0]])}`;
    let cristales = '';
    for (let i = 0; i < 14; i++) { const x = 60 + azar() * 880, y = 960 + azar() * 70; cristales += `<path class="titila" style="animation-delay:${(-azar() * 3).toFixed(1)}s" d="M${x.toFixed(0)} ${(y - 14).toFixed(0)} l6 14 l-6 14 l-6 -14 Z" fill="#bfe8ff" stroke="#fff" stroke-width="1.5"/>`; }
    const fondo = `
      <rect width="1000" height="1250" fill="url(#gCoCielo)"/>${estrellas(150, 0, 760)}
      ${estrellaBelen(660, 200, 1)}
      <path d="M40 820 L190 560 L250 640 L330 520 L470 820 Z" fill="#2a2f60"/><path d="M190 560 L214 600 L196 596 Z M330 520 L360 570 L338 562 L318 580 Z" fill="#cfd8f0"/>
      <path id="colinas-rayo" d="M650 210 L300 540 L350 548 Z" fill="url(#gCoRayo)" opacity="0"/>
      <circle id="colinas-brillo" cx="330" cy="530" r="90" fill="url(#gCoBrillo)" opacity="0"/>
      <path d="M-20 860 C160 780 360 820 520 800 C700 778 860 830 1020 800 L1020 1000 L-20 1000 Z" fill="url(#gCoColina1)"/>
      ${pino(120, 860, .8, '#1d4a44', '#10302b')}${pino(180, 880, .6, '#1d4a44', '#10302b')}${pino(840, 850, .9, '#1d4a44', '#10302b')}${pino(910, 870, .7, '#1d4a44', '#10302b')}
      <path d="M-20 960 C200 900 420 940 600 924 C780 908 900 940 1020 920 L1020 1100 L-20 1100 Z" fill="url(#gCoColina2)"/>
      ${cristales}`;
    const frente = `${montonNieve(1070)}${nevada(30)}`;
    return { defs, fondo, frente };
  };

  /* ---------------- La montaña perdida (escena 5) ---------------- */
  A.montana = function () {
    const defs = `${defsEx}
      ${lin('gMoCielo', [[0, '#071028'], [.6, '#18305a'], [1, '#2e4f7a']])}
      ${lin('gMoMonte', [[0, '#5a6f96'], [.6, '#3b4c72'], [1, '#26344f']], 0, 0, 1, 1)}
      ${rad('gMoVentana', [[0, '#d8ff8a', .9], [1, '#7fcf2a', 0]])}`;
    let bosque = '';
    for (let x = -20; x < 1040; x += 46) bosque += pino(x, 960 + (x % 3) * 8, .7 + azar() * .4, '#173f35', '#0c2620');
    let humo = '';
    for (let i = 0; i < 4; i++) humo += `<circle class="aviva" style="animation-delay:${-i * .4}s" cx="${598 + i * 14}" cy="${226 - i * 26}" r="${10 + i * 5}" fill="#8a94a8" opacity="${.5 - i * .1}"/>`;
    const fondo = `
      <rect width="1000" height="1250" fill="url(#gMoCielo)"/>${estrellas(80, 0, 500)}
      <circle cx="840" cy="150" r="40" fill="#fff6dc"/>
      <path d="M-40 1000 L180 640 L300 700 L560 230 L760 560 L860 520 L1040 880 L1040 1000 Z" fill="url(#gMoMonte)"/>
      <path d="M560 230 L640 360 L604 350 L590 380 L560 340 L530 372 L510 330 L470 360 Z M180 640 L214 694 L194 690 L176 708 L156 680 Z M860 520 L900 580 L878 572 L862 592 Z" fill="#eef4ff"/>
      <path d="M560 230 L760 560 L860 520 L1040 880 L1040 1000 L700 1000 C720 800 660 500 560 230 Z" fill="#000" opacity=".18"/>
      <path d="M420 940 C480 880 380 820 460 760 C540 700 440 620 520 560 C580 510 520 420 570 300" fill="none" stroke="#c8d6ee" stroke-width="5" stroke-dasharray="10 12" opacity=".7"/>
      <g transform="translate(570 262)">
        <rect x="-44" y="-30" width="88" height="56" fill="#2a1c14" stroke="#120a06" stroke-width="3"/>
        <path d="M-56 -28 L0 -66 L56 -28 Z" fill="#1a120c" stroke="#120a06" stroke-width="3"/>
        <path d="M-58 -28 L0 -70 L58 -28" fill="none" stroke="#fff" stroke-width="5"/>
        <rect x="18" y="-60" width="12" height="22" fill="#1a120c"/>
        <circle id="montana-ventana" class="aviva" cx="-14" cy="-6" r="34" fill="url(#gMoVentana)"/>
        <rect x="-24" y="-16" width="20" height="18" fill="#b8f06a"/>
      </g>
      ${humo}
      ${bosque}`;
    const frente = `${montonNieve(1070)}
      <g id="montana-rama"><path d="M1040 610 C940 620 880 640 820 680 M900 640 l-30 -30 M870 655 l-20 40" stroke="#3a2414" stroke-width="16" fill="none" stroke-linecap="round"/>
      <g id="montana-papel" transform="translate(830 700) rotate(-10)"><rect x="-46" y="-30" width="92" height="74" rx="3" fill="#fffaf0" stroke="#c8b89a" stroke-width="3"/>
      <path d="M-34 -12 h60 M-34 4 h68 M-34 20 h50" stroke="#3a2a5a" stroke-width="4" stroke-linecap="round" opacity=".7"/></g></g>
      ${nevada(40)}`;
    return { defs, fondo, frente };
  };

  /* ---------------- La cabaña por fuera (escena 6) ---------------- */
  A.cabanaFuera = function () {
    const defs = `${defsEx}
      ${lin('gCfTronco', [[0, '#4a3628'], [.45, '#2e2018'], [1, '#1a120c']])}
      ${lin('gCfPuerta', [[0, '#3a2a1e'], [1, '#1c130c']], 0, 0, 1, 0)}
      ${rad('gCfVerde', [[0, '#c8ff7a', .85], [1, '#5fae1a', 0]])}
      ${lin('gCfHierro', [[0, '#5a5a62'], [1, '#26262c']])}`;
    let troncos = '';
    for (let y = 230; y < 1100; y += 62) troncos += `<rect x="-30" y="${y}" width="1060" height="58" rx="29" fill="url(#gCfTronco)" stroke="#120a06" stroke-width="3"/><path d="M${40 + (y % 120)} ${y + 20} q40 6 80 0 M${520 + (y % 90)} ${y + 34} q50 -6 100 0" stroke="#120a06" stroke-width="2.5" fill="none" opacity=".6"/>`;
    let carambanos = '';
    for (let x = 10; x < 1000; x += 34) carambanos += `<path d="M${x} 214 l10 ${(30 + azar() * 50).toFixed(0)} l10 ${-(30 + azar() * 50).toFixed(0)} Z" fill="#dff2ff" stroke="#a8d0ee" stroke-width="1.5"/>`;
    const fondo = `
      <rect width="1000" height="260" fill="#0a1430"/>${estrellas(30, 0, 180)}
      ${troncos}
      <path d="M-30 150 L1030 150 L1030 222 L-30 222 Z" fill="#1a120c"/>
      <path d="M-30 140 C200 120 400 150 600 130 C800 112 900 140 1030 128 L1030 170 L-30 176 Z" fill="#f4f8ff"/>
      ${carambanos}
      <g transform="translate(320 400)">
        <rect x="0" y="0" width="360" height="640" rx="20" fill="url(#gCfPuerta)" stroke="#0c0804" stroke-width="6"/>
        <path d="M90 0 V640 M180 0 V640 M270 0 V640" stroke="#0c0804" stroke-width="4" opacity=".7"/>
        <rect x="-10" y="90" width="380" height="34" fill="url(#gCfHierro)" stroke="#0c0804" stroke-width="3"/><rect x="-10" y="500" width="380" height="34" fill="url(#gCfHierro)" stroke="#0c0804" stroke-width="3"/>
        ${[30, 120, 210, 300].map(x => `<circle cx="${x}" cy="107" r="6" fill="#8a8a92"/><circle cx="${x}" cy="517" r="6" fill="#8a8a92"/>`).join('')}
        <rect x="130" y="150" width="100" height="56" rx="10" fill="#0a0604" stroke="url(#gCfHierro)" stroke-width="8"/>
        ${ojosBrillan('cabana-ojos', 180, 178, 1.2)}
        <g transform="translate(180 300)"><rect x="-58" y="-10" width="116" height="110" rx="20" fill="#3d6a1a" stroke="#0c0804" stroke-width="5"/><path d="M-36 -10 V-46 a36 36 0 0 1 72 0 V-10" fill="none" stroke="url(#gCfHierro)" stroke-width="14"/>
          ${['#f5c242', '#d62f3f', '#bfe3ff', '#1d7a55'].map((c, i) => `<circle cx="${-36 + i * 24}" cy="40" r="9" fill="${c}" stroke="#0c0804" stroke-width="2"/>`).join('')}</g>
      </g>
      <g transform="translate(770 420)"><rect x="0" y="0" width="170" height="150" fill="#0a0604" stroke="#120a06" stroke-width="8"/>
        <circle id="cabana-luz" class="aviva" cx="85" cy="75" r="110" fill="url(#gCfVerde)"/>
        <path d="M40 0 V150 M85 0 V150 M130 0 V150" stroke="#26262c" stroke-width="8"/></g>
      <g transform="translate(70 430) rotate(-6)"><rect x="0" y="0" width="200" height="110" rx="6" fill="#6a4a2e" stroke="#1a120c" stroke-width="4"/>
        <text x="100" y="48" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="900" font-size="26" fill="#d8ff8a">PROHIBIDA</text>
        <text x="100" y="84" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="900" font-size="26" fill="#d8ff8a">LA NAVIDAD</text></g>
      <path d="M0 260 q60 40 40 110 M0 300 q40 10 60 60 M0 330 q30 -10 50 10" stroke="#c8ccd8" stroke-width="2" fill="none" opacity=".5"/>`;
    const frente = `${montonNieve(1080)}${nevada(34)}`;
    return { defs, fondo, frente };
  };

  /* ---------------- La cabaña por dentro (escenas 7 y 8) ---------------- */
  A.cabanaDentro = function () {
    const defs = `
      ${lin('gCdPared', [[0, '#3a2c24'], [1, '#1c140e']])}
      ${lin('gCdTabla', [[0, '#4a382c'], [.5, '#3a2a20'], [1, '#2a1e16']], 0, 0, 1, 0)}
      ${rad('gCdLampara', [[0, '#ffe8a0', .8], [.35, '#ffcf6a', .3], [1, '#ffb030', 0]])}
      ${rad('gCdCalido', [[0, '#ffb45a', .55], [1, '#ff8a2a', 0]])}
      ${lin('gCdSaco', [[0, '#b89a6a'], [1, '#7a5f3a']])}
      ${lin('gCdSilla', [[0, '#6a4426'], [1, '#3a2412']], 0, 0, 1, 0)}`;
    let tablas = '';
    for (let x = 0; x < 1000; x += 90) tablas += `<rect x="${x}" y="0" width="90" height="1250" fill="url(#gCdTabla)" opacity=".7"/><path d="M${x} 0 V1250" stroke="#120a06" stroke-width="3" opacity=".7"/>`;
    const sobre = (x, y, r, c = '#f4ecd8') => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-40" y="-26" width="80" height="52" rx="4" fill="${c}" stroke="#8a7a5a" stroke-width="2.5"/><path d="M-40 -26 L0 6 L40 -26" fill="none" stroke="#8a7a5a" stroke-width="2.5"/><rect x="18" y="-20" width="14" height="16" fill="#d62f3f" opacity=".8"/></g>`;
    let monton = '';
    for (let i = 0; i < 38; i++) monton += sobre((azar() * 1080 - 40).toFixed(0), (1110 + azar() * 140).toFixed(0), (azar() * 70 - 35).toFixed(0), ['#f4ecd8', '#fff8e8', '#e8f0ff', '#ffe8e8'][i % 4]);
    const fondo = `
      <rect width="1000" height="1250" fill="url(#gCdPared)"/>${tablas}
      <g transform="translate(60 260)"><rect width="230" height="280" rx="8" fill="#0c1636" stroke="#1a120c" stroke-width="16"/>${estrellas(10, 270, 400)}<path d="M0 220 C60 200 140 214 230 196 V280 H0 Z" fill="#dfe9f6"/><path d="M115 0 V280 M0 140 H230" stroke="#1a120c" stroke-width="10"/></g>
      <path d="M500 0 V150" stroke="#1a120c" stroke-width="5"/>
      <circle id="cabana-lampara" class="aviva" cx="500" cy="190" r="300" fill="url(#gCdLampara)"/>
      <path d="M470 150 h60 l14 50 h-88 Z" fill="#2a2a30" stroke="#120a06" stroke-width="3"/><circle cx="500" cy="208" r="12" fill="#ffe8a0"/>
      <g transform="translate(880 840)"><path d="M-90 200 C-110 120 -90 30 -60 0 L60 0 C90 30 110 120 90 200 Z" fill="url(#gCdSaco)" stroke="#4a3a22" stroke-width="4"/><path d="M-60 0 C-40 -24 40 -24 60 0" fill="none" stroke="#4a3a22" stroke-width="6"/>
        <text x="0" y="110" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="900" font-size="26" fill="#4a3a22">CORREO</text><text x="0" y="140" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="800" font-size="18" fill="#4a3a22">POLO NORTE</text></g>
      ${sobre(820, 820, -20)}${sobre(950, 800, 16)}${sobre(880, 780, 4, '#fff8e8')}
      <g transform="translate(640 0)"><rect x="-120" y="760" width="22" height="440" fill="url(#gCdSilla)" stroke="#1a0c04" stroke-width="3"/><rect x="98" y="760" width="22" height="440" fill="url(#gCdSilla)" stroke="#1a0c04" stroke-width="3"/>
        <rect x="-126" y="760" width="252" height="40" rx="10" fill="url(#gCdSilla)" stroke="#1a0c04" stroke-width="3"/><rect x="-120" y="830" width="240" height="22" fill="url(#gCdSilla)" stroke="#1a0c04" stroke-width="3"/></g>`;
    return { defs, fondo, frente: monton };
  };
  // velos de luz de la cabaña (van encima de todo, también de los personajes)
  A.cabanaVelo = `<rect id="cabana-calido" x="-20" y="-20" width="1040" height="1290" fill="url(#gCdCalido)" opacity="0" pointer-events="none"/>
    <rect id="cabana-oscuro" x="-20" y="-20" width="1040" height="1290" fill="#050814" opacity=".35" pointer-events="none"/>`;
  // las cuerdas que atan a Papá Noel a la silla (x, y, escala de Papá Noel)
  A.cuerdas = (x, y, s) => {
    const vuelta = (yy, inc) => `<path d="M-236 ${yy} C-120 ${yy + 34 + inc} 120 ${yy + 34 - inc} 236 ${yy}" fill="none" stroke="#5a3a1a" stroke-width="30" stroke-linecap="round"/>
      <path d="M-236 ${yy} C-120 ${yy + 34 + inc} 120 ${yy + 34 - inc} 236 ${yy}" fill="none" stroke="#c8965a" stroke-width="20" stroke-linecap="round" stroke-dasharray="14 10"/>`;
    const nudo = (nx, ny) => `<g transform="translate(${nx} ${ny})"><circle r="22" fill="#a8763a" stroke="#4a2a10" stroke-width="5"/><path d="M-6 16 l-12 40 M6 16 l14 38" stroke="#a8763a" stroke-width="12" stroke-linecap="round"/></g>`;
    return `<g id="cuerdas" transform="translate(${x} ${y}) scale(${s})">${vuelta(-236, 6)}${vuelta(-150, -8)}${vuelta(-64, 4)}${nudo(-90, -210)}${nudo(110, -124)}${nudo(-30, -40)}</g>`;
  };
  // la mesa con el roscón de Reyes (escena 8): va entre los Reyes y los de delante
  A.mesaRoscon = () => {
    const fruta = [[-80, -8, '#d62f3f'], [-40, -22, '#1d9a55'], [10, -24, '#f08a24'], [60, -16, '#d62f3f'], [96, -2, '#1d9a55'], [-104, 6, '#f08a24'], [40, 14, '#d62f3f'], [-30, 16, '#1d9a55']];
    return `<g id="mesa-roscon">
      <path d="M110 880 H890 V1000 q-24 18 -48 0 q-24 18 -48 0 q-24 18 -48 0 q-24 18 -48 0 q-24 18 -48 0 q-24 18 -48 0 q-24 18 -48 0 q-24 18 -48 0 q-24 18 -48 0 q-24 18 -48 0 q-24 18 -48 0 q-24 18 -48 0 q-24 18 -48 0 q-24 18 -48 0 q-24 18 -48 0 q-24 18 -48 0 L110 1000 Z" fill="#f6efe2" stroke="#8a7a5a" stroke-width="4"/>
      <path d="M110 960 H890 V980 H110 Z" fill="#c8202f" opacity=".85"/>
      <ellipse cx="500" cy="882" rx="392" ry="16" fill="#fffaf0" stroke="#8a7a5a" stroke-width="3"/>
      <g transform="translate(500 862)">
        <ellipse cx="0" cy="14" rx="142" ry="30" fill="#000" opacity=".18"/>
        <ellipse rx="132" ry="40" fill="#c98a3a" stroke="#6a3a10" stroke-width="4"/>
        <ellipse cy="-6" rx="126" ry="34" fill="#e8a85a"/>
        <ellipse cy="-4" rx="50" ry="13" fill="#8a5420" stroke="#6a3a10" stroke-width="3"/>
        ${fruta.map(([x, y, c]) => `<ellipse cx="${x}" cy="${y}" rx="13" ry="7" fill="${c}" stroke="#3a1a06" stroke-width="1.5"/>`).join('')}
        ${[...Array(18)].map((_, i) => `<circle cx="${(Math.cos(i * 2.4) * 100).toFixed(0)}" cy="${(Math.sin(i * 2.4) * 22 - 6).toFixed(0)}" r="3.5" fill="#fff"/>`).join('')}
        <path d="M-34 -30 L-34 -74 L-17 -54 L0 -80 L17 -54 L34 -74 L34 -30 Z" fill="#f5c242" stroke="#8a5a06" stroke-width="3" stroke-linejoin="round"/>
      </g>
      <g transform="translate(260 870)"><path d="M-24 -30 H24 L20 10 H-20 Z" fill="#fff" stroke="#8a7a5a" stroke-width="3"/><path d="M24 -20 c16 0 16 20 0 20" fill="none" stroke="#8a7a5a" stroke-width="4"/></g>
      <g transform="translate(740 870)"><path d="M-24 -30 H24 L20 10 H-20 Z" fill="#fff" stroke="#8a7a5a" stroke-width="3"/><path d="M24 -20 c16 0 16 20 0 20" fill="none" stroke="#8a7a5a" stroke-width="4"/></g>
    </g>`;
  };
  // un montón de cuerda en el suelo (escena 8)
  A.cuerdaSuelta = (x, y) => `<g transform="translate(${x} ${y})"><ellipse rx="110" ry="30" fill="#000" opacity=".25"/>
    <path d="M-90 -6 C-60 -40 60 -40 90 -6 C60 20 -60 20 -80 -10 C-50 -30 50 -30 70 -6 C40 10 -40 10 -56 -10" fill="none" stroke="#5a3a1a" stroke-width="22" stroke-linecap="round"/>
    <path d="M-90 -6 C-60 -40 60 -40 90 -6 C60 20 -60 20 -80 -10 C-50 -30 50 -30 70 -6 C40 10 -40 10 -56 -10" fill="none" stroke="#c8965a" stroke-width="14" stroke-linecap="round" stroke-dasharray="12 9"/></g>`;

  /* ---------------- La puerta de la cabaña vista desde dentro (escena 7) ---------------- */
  A.umbral = function () {
    const defs = `${defsEx}
      ${lin('gUmCielo', [[0, '#081230'], [1, '#2a4676']])}
      ${lin('gUmPared', [[0, '#3a2c24'], [1, '#1c140e']])}
      ${rad('gUmLuz', [[0, '#ffcf7a', .45], [1, '#ffb030', 0]], .5, .8, .6)}`;
    let tablas = '';
    for (const x of [-30, 60, 860, 940]) tablas += `<path d="M${x} -20 V1270" stroke="#120a06" stroke-width="3" opacity=".7"/>`;
    for (let x = 150; x < 850; x += 90) tablas += `<path d="M${x} -20 V170" stroke="#120a06" stroke-width="3" opacity=".7"/>`;
    const fondo = `
      <rect width="1000" height="1250" fill="url(#gUmCielo)"/>${estrellas(40, 0, 700)}
      <circle cx="720" cy="230" r="46" fill="#fff6dc"/><circle cx="720" cy="230" r="80" fill="#fff6dc" opacity=".12"/>
      <path d="M-20 820 L160 560 L300 700 L460 520 L640 760 L800 600 L1020 820 Z" fill="#2c4270"/>
      ${pino(180, 900, .9)}${pino(820, 890, 1)}${pino(900, 920, .7)}
      <path d="M-20 900 C200 870 600 880 1020 900 L1020 1270 L-20 1270 Z" fill="url(#gExNieve)"/>${nevada(24)}`;
    const frente = `
      <path fill-rule="evenodd" d="M-20 -20 H1020 V1270 H-20 Z M150 170 H850 V1270 H150 Z" fill="url(#gUmPared)"/>
      ${tablas}
      <rect x="130" y="150" width="740" height="40" fill="#2a1c14" stroke="#120a06" stroke-width="4"/>
      <rect x="130" y="150" width="34" height="1120" fill="#2a1c14" stroke="#120a06" stroke-width="4"/><rect x="836" y="150" width="34" height="1120" fill="#2a1c14" stroke="#120a06" stroke-width="4"/>
      <rect x="-20" y="-20" width="1040" height="1290" fill="url(#gUmLuz)" pointer-events="none"/>`;
    return { defs, fondo, frente };
  };
})();
