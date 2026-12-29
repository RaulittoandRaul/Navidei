/* Misión Papá Noel — personajes dibujados en SVG (versión 3: muñecos tipo figurita).
   Cada personaje es de cuerpo entero, cabezón y con volumen suave, con el
   origen abajo en el centro (entre los pies). Las piezas que se animan llevan
   id: <id>-cabeza, -rasgos (ojos, nariz, boca: se desplazan al girar la
   cabeza), -orejas, -cejaI/-cejaD, -parpI/-parpD, -irisI/-irisD, -felizI/-felizD
   (ojos cerrados de risa), -boca, -dientes, -lengua, -mandibula, -bIzq/-bDer
   (brazo, desde el hombro), -aIzq/-aDer (antebrazo, desde el codo; se dibuja
   delante de la cabeza), -mIzq/-mDer (mano) y -cuerpo. */
(function () {
  const A = window.ARTE = window.ARTE || {};

  const st = s => s.map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}"${op != null ? ` stop-opacity="${op}"` : ''}/>`).join('');
  const lin = (id, s, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${st(s)}</linearGradient>`;
  const rad = (id, s, cx = .5, cy = .5, r = .5, fx = cx, fy = cy) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}" fx="${fx}" fy="${fy}">${st(s)}</radialGradient>`;
  A.lin = lin; A.rad = rad;

  const TINTA = '#2b1d1c';
  const ORO = ['#fff3b8', '#f6c648', '#c78d16', '#8a5a06'];

  /* ---------- piezas de cara comunes ---------- */
  // ojo «de cuenta»: una bolita oscura con brillo; al parpadear se aplasta
  const ojoCuenta = (id, lado, x, y = -10) => `
    <g transform="translate(${x} ${y})">
      <g id="${id}-iris${lado}">
        <g id="${id}-parp${lado}" data-cuenta="1">
          <ellipse rx="12.5" ry="16.5" fill="${TINTA}"/>
          <ellipse cx="-4" cy="-6.5" rx="4.6" ry="5.6" fill="#fff"/>
          <circle cx="4.6" cy="6.4" r="2.2" fill="#fff" opacity=".65"/>
        </g>
      </g>
      <path id="${id}-feliz${lado}" d="M-16 5 Q0 -17 16 5" fill="none" stroke="${TINTA}" stroke-width="6.5" stroke-linecap="round" opacity="0"/>
    </g>`;

  // la boca: el hueco oscuro, y dentro (recortados con su forma) los dientes
  // de arriba y la lengua; el borde se pinta encima con <use>
  function boca(id, c = {}, y = 66) {
    return `<g transform="translate(0 ${y})">
      <g fill="${c.fondo || '#5a1420'}"><path id="${id}-boca" d="M-22 0 C-12 -2 12 -2 22 0 C12 4 -12 4 -22 0 Z"/></g>
      <clipPath id="${id}-cb"><use href="#${id}-boca"/></clipPath>
      <g clip-path="url(#${id}-cb)">
        <ellipse id="${id}-lengua" cx="0" cy="12" rx="12" ry="7" fill="${c.lengua || '#e8707c'}"/>
        <path id="${id}-dientes" d="M0 0" fill="${c.dientes || '#fffaf2'}"/>
      </g>
      <use href="#${id}-boca" fill="none" stroke="${c.borde || '#3a0c14'}" stroke-width="${c.grosor || 2.4}" stroke-linejoin="round"/>
    </g>`;
  }
  // cejas por separado (cada una gira sobre su centro: enfado o preocupación)
  const cejasPar = (id, dI, dD, cx, cy, attrs) => `<g id="${id}-cejas">
      <g id="${id}-cejaI" data-c="${-cx} ${cy}"><path d="${dI}" ${attrs}/></g>
      <g id="${id}-cejaD" data-c="${cx} ${cy}"><path d="${dD}" ${attrs}/></g></g>`;
  A.cejasPar = cejasPar;
  const cejaGorda = (id, fill, borde) => cejasPar(id,
    'M-74 -44 C-66 -62 -38 -64 -28 -50 C-40 -54 -58 -50 -70 -38 C-75 -38 -76 -41 -74 -44 Z',
    'M74 -44 C66 -62 38 -64 28 -50 C40 -54 58 -50 70 -38 C75 -38 76 -41 74 -44 Z', 51, -50, `fill="${fill}" stroke="${borde}" stroke-width="1.6" stroke-linejoin="round"`);

  // brazos cortitos: el de arriba gira en el hombro; el antebrazo (con la mano)
  // gira en el codo y se pinta después de la cabeza
  function brazos(id, o) {
    const hx = o.hx || 104, hy = o.hy || -206, L = o.L || 56, w = o.w || 27, la = o.la || 44;
    const arriba = lado => {
      const s = lado === 'Izq' ? -1 : 1;
      return `<g id="${id}-b${lado}" data-l="${L}" transform="translate(${s * hx} ${hy}) rotate(${-s * 6})">
        <rect x="${-w}" y="${-w * .7}" width="${2 * w}" height="${L + w * 1.5}" rx="${w}" fill="url(#${id}-manga)" stroke="${o.borde}" stroke-width="2"/>
      </g>`;
    };
    const abajo = lado => {
      const s = lado === 'Izq' ? -1 : 1;
      return `<g id="${id}-a${lado}" transform="translate(${s * (hx + 6)} ${hy + L})">
        <rect x="${-w}" y="${-w * .8}" width="${2 * w}" height="${la + w * 1.2}" rx="${w}" fill="url(#${id}-manga)" stroke="${o.borde}" stroke-width="2"/>
        <rect x="${-w - 6}" y="${la - 6}" width="${2 * w + 12}" height="24" rx="12" fill="${o.puno}" stroke="${o.punoBorde}" stroke-width="2"/>
        <g id="${id}-m${lado}" transform="translate(0 ${la + 36})">
          <ellipse cx="${-s * 19}" cy="-2" rx="10" ry="13" fill="url(#${id}-mano)" stroke="${o.manoBorde}" stroke-width="2" transform="rotate(${s * 24} ${-s * 19} -2)"/>
          <ellipse rx="24" ry="25" fill="url(#${id}-mano)" stroke="${o.manoBorde}" stroke-width="2"/>
          <ellipse cx="-7" cy="-9" rx="8" ry="6" fill="#fff" opacity=".22"/>
        </g>
      </g>`;
    };
    return { arriba: arriba('Izq') + arriba('Der'), abajo: abajo('Izq') + abajo('Der') };
  }

  // cabeza redonda con mofletes; o = { piel, pelo, barba, bigote, cejas, tocado, extra }
  function cabeza(id, o) {
    const p = o.piel;
    const oreja = s => `<ellipse cx="${s * 128}" cy="8" rx="19" ry="25" fill="${p.piel}" stroke="${p.sombra}" stroke-width="2"/><ellipse cx="${s * 130}" cy="9" rx="9" ry="13" fill="${p.sombra}" opacity=".55"/>`;
    return `<g id="${id}-cabeza" transform="translate(0 -330)">
      <g id="${id}-orejas">${o.peloDetras || ''}${oreja(-1)}${oreja(1)}${o.pelo || ''}</g>
      <ellipse rx="132" ry="118" fill="url(#${id}-cara)" stroke="${p.sombra}" stroke-width="2"/>
      <g id="${id}-rasgos">
        <ellipse cx="-86" cy="30" rx="31" ry="21" fill="url(#${id}-rubor)"/><ellipse cx="86" cy="30" rx="31" ry="21" fill="url(#${id}-rubor)"/>
        ${ojoCuenta(id, 'I', -52)}${ojoCuenta(id, 'D', 52)}
        ${o.cejas}
        <g id="${id}-mandibula">${o.barba || ''}${boca(id, o.boca, 66)}</g>
        <g id="${id}-nariz">
          ${o.bigote || ''}
          <circle cx="0" cy="26" r="21" fill="url(#${id}-nar)" stroke="${p.narBorde}" stroke-width="1.6"/>
          <ellipse cx="-7" cy="18" rx="7" ry="5" fill="#fff" opacity=".55"/>
        </g>
        ${o.extra || ''}
      </g>
      <g id="${id}-tocado" data-c="0 -100">${o.tocado || ''}</g>
    </g>`;
  }
  const defsPiel = (id, p) => `
    ${rad(id + '-cara', [[0, p.claro], [.6, p.piel], [1, p.sombra]], .4, .32, .78)}
    ${rad(id + '-rubor', [[0, p.rubor, .75], [.6, p.rubor, .4], [1, p.rubor, 0]])}
    ${rad(id + '-nar', [[0, p.narClaro], [.7, p.nar], [1, p.narBorde]], .38, .32, .75)}`;
  const defsBlanco = id => `${rad(id + '-blanco', [[0, '#ffffff'], [.6, '#f2f5fa'], [1, '#cdd5e2']], .38, .28, .85)}
    ${lin(id + '-blancoV', [[0, '#ffffff'], [.55, '#f1f4f9'], [1, '#cfd6e3']])}`;
  const mechones = (lista, col, w = 3) => `<path d="${lista}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity=".7"/>`;
  const sombraSuelo = (rx = 150) => `<ellipse cx="0" cy="4" rx="${rx}" ry="20" fill="#000" opacity=".24"/>`;
  const CUERPO = 'M-92 -236 C-128 -170 -142 -90 -134 -38 Q-131 -20 -112 -20 L112 -20 Q131 -20 134 -38 C142 -90 128 -170 92 -236 C50 -256 -50 -256 -92 -236 Z';

  /* ---------- Papá Noel ---------- */
  A.papanoel = function () {
    const id = 'papanoel';
    const p = { claro: '#ffe9da', piel: '#fbd3bc', sombra: '#e5a98e', rubor: '#f58a8e', narClaro: '#ffc4bd', nar: '#f79a96', narBorde: '#e07a78' };
    const defs = `${defsPiel(id, p)}${defsBlanco(id)}
      ${rad(id + '-rojo', [[0, '#f4606a'], [.5, '#dc2b38'], [1, '#a01322']], .36, .3, .85)}
      ${lin(id + '-manga', [[0, '#a81624'], [.4, '#e53a45'], [1, '#b81b29']], 0, 0, 1, 0)}
      ${rad(id + '-gorro', [[0, '#f66a72'], [.55, '#dc2b38'], [1, '#a01322']], .35, .3, .85)}
      ${rad(id + '-mano', [[0, '#5a5356'], [1, '#2c2729']], .38, .32, .75)}
      ${lin(id + '-oro', [[0, ORO[0]], [.4, ORO[1]], [1, ORO[2]]])}
      ${rad(id + '-bota', [[0, '#5a5356'], [1, '#231f21']], .38, .3, .8)}`;
    const B = '#b9c2d1';
    const b = brazos(id, { borde: '#8e1220', puno: `url(#${id}-blancoV)`, punoBorde: B, manoBorde: '#1c181a' });
    const barba = `<path d="M-131 -6 C-152 52 -134 122 -94 152 C-84 172 -56 184 -40 172 C-26 192 26 192 40 172 C56 184 84 172 94 152 C134 122 152 52 131 -6 C120 30 96 52 60 56 C30 60 -30 60 -60 56 C-96 52 -120 30 -131 -6 Z" fill="url(#${id}-blanco)" stroke="${B}" stroke-width="2.4" stroke-linejoin="round"/>
      ${mechones('M-96 70 Q-88 112 -66 142 M-44 92 Q-38 132 -24 164 M44 92 Q38 132 24 164 M96 70 Q88 112 66 142 M0 104 V172', '#d3dae6')}`;
    const bigote = `<path d="M0 40 C-14 28 -54 28 -76 54 C-72 66 -44 70 -22 64 C-12 61 -4 56 0 50 C4 56 12 61 22 64 C44 70 72 66 76 54 C54 28 14 28 0 40 Z" fill="url(#${id}-blancoV)" stroke="${B}" stroke-width="2.2" stroke-linejoin="round"/>`;
    const tocado = `
      <path d="M-122 -92 C-116 -186 -36 -238 40 -234 C112 -230 166 -182 182 -104 C154 -150 112 -160 86 -150 C102 -130 114 -110 120 -92 Z" fill="url(#${id}-gorro)" stroke="#8e1220" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M-40 -214 C0 -226 60 -220 100 -196" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".22"/>
      <g id="${id}-pompon"><circle cx="184" cy="-98" r="31" fill="url(#${id}-blanco)" stroke="${B}" stroke-width="2.4"/></g>
      <rect x="-142" y="-120" width="284" height="52" rx="26" fill="url(#${id}-blancoV)" stroke="${B}" stroke-width="2.4"/>`;
    const pelo = `<circle cx="-126" cy="36" r="24" fill="url(#${id}-blanco)" stroke="${B}" stroke-width="2"/><circle cx="126" cy="36" r="24" fill="url(#${id}-blanco)" stroke="${B}" stroke-width="2"/>`;
    const svg = `
    <g id="${id}" class="pj" data-cara="330">
      ${sombraSuelo()}
      <g id="${id}-cuerpo">
        <ellipse cx="-58" cy="-12" rx="50" ry="23" fill="url(#${id}-bota)" stroke="#161214" stroke-width="2"/><ellipse cx="58" cy="-12" rx="50" ry="23" fill="url(#${id}-bota)" stroke="#161214" stroke-width="2"/>
        <path d="${CUERPO}" fill="url(#${id}-rojo)" stroke="#8e1220" stroke-width="2.4"/>
        <rect x="-17" y="-244" width="34" height="210" rx="15" fill="url(#${id}-blancoV)" stroke="${B}" stroke-width="2"/>
        <rect x="-142" y="-58" width="284" height="42" rx="21" fill="url(#${id}-blancoV)" stroke="${B}" stroke-width="2.4"/>
        <rect x="-139" y="-130" width="278" height="31" rx="8" fill="#2c2729" stroke="#161214" stroke-width="2"/>
        <rect x="-27" y="-139" width="54" height="49" rx="9" fill="url(#${id}-oro)" stroke="${ORO[3]}" stroke-width="2.4"/>
        <rect x="-13" y="-126" width="26" height="23" rx="4" fill="#2c2729"/>
      </g>
      ${b.arriba}
      ${cabeza(id, { piel: p, pelo, barba, bigote, tocado, cejas: cejaGorda(id, '#ffffff', B) })}
      ${b.abajo}
    </g>`;
    return { defs, svg };
  };

  /* ---------- un Rey Mago ---------- */
  A.rey = function (o) {
    const id = o.id, p = o.piel, t = o.tunica, c = o.capa, pe = o.pelo;
    const defs = `${defsPiel(id, p)}${defsBlanco(id)}
      ${rad(id + '-tun', [[0, t[0]], [.5, t[1]], [1, t[2]]], .36, .28, .9)}
      ${lin(id + '-capa', [[0, c[2]], [.3, c[1]], [.5, c[0]], [.7, c[1]], [1, c[2]]], 0, 0, 1, 0)}
      ${lin(id + '-manga', [[0, t[2]], [.4, t[0]], [1, t[1]]], 0, 0, 1, 0)}
      ${rad(id + '-mano', [[0, p.claro], [1, p.piel]], .38, .32, .75)}
      ${lin(id + '-oro', [[0, ORO[0]], [.4, ORO[1]], [1, ORO[2]]])}
      ${lin(id + '-oroH', [[0, ORO[2]], [.3, ORO[1]], [.5, ORO[0]], [.7, ORO[1]], [1, ORO[2]]], 0, 0, 1, 0)}
      ${rad(id + '-pelo', [[0, pe[0]], [.6, pe[1]], [1, pe[2]]], .4, .28, .85)}
      ${rad(id + '-gorra', [[0, o.gorra[0]], [1, o.gorra[1]]], .4, .3, .8)}
      ${rad(id + '-zap', [[0, '#8a5a36'], [1, '#4a2c16']], .38, .3, .8)}`;
    const b = brazos(id, { borde: t[2], puno: `url(#${id}-oroH)`, punoBorde: ORO[3], manoBorde: p.sombra });
    const gema = (x, y, col, r = 8) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.15}" fill="${col}" stroke="${ORO[3]}" stroke-width="1.8"/><ellipse cx="${x - r * .3}" cy="${y - r * .4}" rx="${r * .32}" ry="${r * .4}" fill="#fff" opacity=".8"/>`;
    const bola = (x, y) => `<circle cx="${x}" cy="${y}" r="8" fill="url(#${id}-oro)" stroke="${ORO[3]}" stroke-width="1.8"/>`;

    /* --- tocado --- */
    let tocado = '';
    if (o.tocado === 'corona') tocado = `
      <ellipse cx="0" cy="-128" rx="92" ry="52" fill="url(#${id}-gorra)" stroke="${o.gorra[1]}" stroke-width="2"/>
      <path d="M-100 -108 L-108 -184 L-64 -150 L-35 -198 L0 -154 L35 -198 L64 -150 L108 -184 L100 -108 Z" fill="url(#${id}-oro)" stroke="${ORO[3]}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M-94 -116 L-100 -168 L-64 -138" fill="none" stroke="#fff8d0" stroke-width="3" opacity=".6" stroke-linejoin="round"/>
      ${bola(-108, -188)}${bola(-35, -203)}${bola(35, -203)}${bola(108, -188)}
      ${gema(-35, -160, o.joyas[1], 6)}${gema(35, -160, o.joyas[2], 6)}
      <rect x="-104" y="-124" width="208" height="34" rx="12" fill="url(#${id}-oroH)" stroke="${ORO[3]}" stroke-width="2.4"/>
      ${gema(-62, -107, o.joyas[1])}${gema(0, -107, o.joyas[0], 9.5)}${gema(62, -107, o.joyas[2])}
      ${[-31, 31].map(x => `<circle cx="${x}" cy="-107" r="3.6" fill="#fff8d0" stroke="${ORO[3]}" stroke-width="1"/>`).join('')}`;
    if (o.tocado === 'turbante') tocado = `
      <path d="M-134 -58 C-156 -132 -104 -216 0 -218 C104 -216 156 -132 134 -58 C92 -82 -92 -82 -134 -58 Z" fill="url(#${id}-gorra)" stroke="${o.gorra[1]}" stroke-width="2.4"/>
      <path d="M-100 -176 C-50 -206 50 -206 100 -176" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".2"/>
      <g id="${id}-pluma" data-c="6 -150">
        <path d="M2 -150 C-10 -214 14 -268 44 -292 C56 -250 44 -196 22 -150 Z" fill="url(#${id}-blanco)" stroke="#b9c2d1" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M12 -156 C12 -206 24 -246 40 -278" fill="none" stroke="#c6cedb" stroke-width="2.4" stroke-linecap="round"/>
      </g>
      <path d="M-136 -58 C-92 -84 92 -84 136 -58 C142 -84 140 -108 130 -128 C80 -150 -80 -150 -130 -128 C-140 -108 -142 -84 -136 -58 Z" fill="url(#${id}-oroH)" stroke="${ORO[3]}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M-128 -96 C-70 -120 40 -124 132 -100 M-110 -132 C-50 -108 60 -92 134 -72" fill="none" stroke="${ORO[3]}" stroke-width="2.6" opacity=".55" stroke-linecap="round"/>
      <circle cx="0" cy="-124" r="21" fill="url(#${id}-oro)" stroke="${ORO[3]}" stroke-width="2.4"/>
      ${gema(0, -124, o.joyas[0], 11)}`;

    /* --- barba, bigote y pelo --- */
    const F = `fill="url(#${id}-pelo)" stroke="${pe[2]}" stroke-width="2.4" stroke-linejoin="round"`;
    const barbas = {
      larga: `<path d="M-131 -6 C-154 60 -138 142 -100 180 C-82 206 -52 216 -34 202 C-16 222 16 222 34 202 C52 216 82 206 100 180 C138 142 154 60 131 -6 C120 30 96 52 60 56 C30 60 -30 60 -60 56 C-96 52 -120 30 -131 -6 Z" ${F}/>
        ${mechones('M-100 76 Q-92 130 -68 168 M-46 96 Q-40 150 -24 194 M46 96 Q40 150 24 194 M100 76 Q92 130 68 168 M0 108 V200', pe[3])}`,
      media: `<path d="M-131 -6 C-150 50 -132 116 -92 146 C-78 166 -52 172 -36 160 C-20 176 20 176 36 160 C52 172 78 166 92 146 C132 116 150 50 131 -6 C120 30 96 52 60 56 C30 60 -30 60 -60 56 C-96 52 -120 30 -131 -6 Z" ${F}/>
        ${mechones('M-96 70 Q-88 108 -64 136 M-42 92 Q-36 128 -22 152 M42 92 Q36 128 22 152 M96 70 Q88 108 64 136', pe[3])}`,
      corta: `<path d="M-130 0 C-144 46 -126 98 -90 120 C-84 132 -64 138 -54 130 C-44 144 -16 146 -6 136 C0 142 6 142 6 136 C16 146 44 144 54 130 C64 138 84 132 90 120 C126 98 144 46 130 0 C120 34 96 54 60 58 C30 62 -30 62 -60 58 C-96 54 -120 34 -130 0 Z" ${F}/>
        ${[[-104, 70], [-78, 98], [-46, 112], [-14, 118], [18, 118], [50, 110], [80, 96], [106, 68]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="${pe[3]}" stroke-width="2.4" opacity=".6"/>`).join('')}`
    };
    const bigote = `<path d="M0 40 C-14 28 -52 30 -72 54 C-68 64 -44 68 -22 62 C-12 59 -4 55 0 50 C4 55 12 59 22 62 C44 68 68 64 72 54 C52 30 14 28 0 40 Z" ${F}/>`;
    let pelo = '', peloDetras = '';
    if (o.melena === 'canosa') pelo = `<path d="M-112 -78 C-158 -50 -168 30 -140 84 C-132 50 -126 4 -112 -40 Z" ${F}/><path d="M112 -78 C158 -50 168 30 140 84 C132 50 126 4 112 -40 Z" ${F}/>`;
    if (o.melena === 'larga') {
      peloDetras = `<path d="M-120 -80 C-176 -40 -178 70 -150 130 C-120 140 -100 110 -104 60 Z" ${F}/><path d="M120 -80 C176 -40 178 70 150 130 C120 140 100 110 104 60 Z" ${F}/>`;
      pelo = `<path d="M-112 -82 C-150 -56 -160 10 -146 60 C-134 30 -124 -6 -110 -44 Z" ${F}/><path d="M112 -82 C150 -56 160 10 146 60 C134 30 124 -6 110 -44 Z" ${F}/>`;
    }
    if (o.melena === 'corta') pelo = `<path d="M-118 -50 C-140 -30 -142 10 -134 34 C-128 12 -124 -12 -114 -34 Z" ${F}/><path d="M118 -50 C140 -30 142 10 134 34 C128 12 124 -12 114 -34 Z" ${F}/>`;

    const svg = `
    <g id="${id}" class="pj" data-cara="330">
      ${sombraSuelo(158)}
      <g id="${id}-cuerpo">
        <ellipse cx="-56" cy="-10" rx="46" ry="20" fill="url(#${id}-zap)" stroke="#3a2010" stroke-width="2"/><ellipse cx="56" cy="-10" rx="46" ry="20" fill="url(#${id}-zap)" stroke="#3a2010" stroke-width="2"/>
        <path d="M-102 -240 C-172 -170 -180 -84 -164 -26 Q-160 -16 -146 -16 L146 -16 Q160 -16 164 -26 C180 -84 172 -170 102 -240 Z" fill="url(#${id}-capa)" stroke="${c[2]}" stroke-width="2.4"/>
        <path d="${CUERPO}" fill="url(#${id}-tun)" stroke="${t[2]}" stroke-width="2.4"/>
        ${o.ropa(id)}
      </g>
      ${b.arriba}
      ${cabeza(id, { piel: p, pelo, peloDetras, barba: barbas[o.barba], bigote, tocado, cejas: cejaGorda(id, pe[1], pe[2]), extra: o.extra || '' })}
      ${b.abajo}
    </g>`;
    return { defs, svg };
  };

  /* ---------- los tres Reyes ---------- */
  const galon = (id, y, h = 22) => `<path d="M-134 ${y} C-60 ${y + 12} 60 ${y + 12} 134 ${y} L133 ${y + h} C60 ${y + h + 12} -60 ${y + h + 12} -133 ${y + h} Z" fill="url(#${id}-oroH)" stroke="${ORO[3]}" stroke-width="2"/>`;
  A.melchor = () => A.rey({
    id: 'melchor', barba: 'larga', melena: 'canosa', tocado: 'corona',
    piel: { claro: '#ffe9da', piel: '#fbd3bc', sombra: '#e5a98e', rubor: '#f58a8e', narClaro: '#ffcabf', nar: '#f7a79c', narBorde: '#e08a7c' },
    pelo: ['#ffffff', '#f2f5fa', '#b9c2d1', '#d3dae6'], gorra: ['#9a62d8', '#5b2d9c'], joyas: ['#e2334b', '#3d8fe0', '#2fae6b'],
    tunica: ['#8f98f2', '#5560cc', '#333a94'], capa: ['#9a62d8', '#6a3ab0', '#3e1c78'],
    ropa: id => `
      <rect x="-15" y="-244" width="30" height="208" rx="10" fill="url(#${id}-oroH)" stroke="${ORO[3]}" stroke-width="2"/>
      ${galon(id, -62)}
      ${[-148, 148].map(x => `<rect x="${x - 19}" y="-222" width="38" height="200" rx="19" fill="url(#${id}-blancoV)" stroke="#b9c2d1" stroke-width="2" transform="rotate(${x < 0 ? 9 : -9} ${x} -122)"/>`).join('')}
      ${[[-140, -180], [-152, -130], [-158, -78], [140, -180], [152, -130], [158, -78], [-146, -40], [146, -40]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="6.5" fill="#2b1d1c"/>`).join('')}`
  });
  A.gaspar = () => A.rey({
    id: 'gaspar', barba: 'media', melena: 'larga', tocado: 'corona',
    piel: { claro: '#ffe6d2', piel: '#f8cdb0', sombra: '#de9f80', rubor: '#f58a80', narClaro: '#ffc6b4', nar: '#f4a08c', narBorde: '#d98470' },
    pelo: ['#c98a52', '#96592a', '#5c3212', '#b87840'], gorra: ['#3fbf85', '#136a45'], joyas: ['#2fae6b', '#e2334b', '#3d8fe0'],
    tunica: ['#4fd09a', '#1f9163', '#0f5c3c'], capa: ['#2fa878', '#157050', '#0a4530'],
    ropa: id => `
      <path d="M-34 -244 L34 -244 L46 -22 L-46 -22 Z" fill="#e58a2c" stroke="#a85a10" stroke-width="2"/>
      <path d="M-34 -244 L-46 -22 M34 -244 L46 -22" stroke="url(#${id}-oro)" stroke-width="9" stroke-linecap="round"/>
      ${[-170, -130, -90].map(y => `<path d="M-14 ${y} q14 -14 28 0 q-14 14 -28 0 Z" fill="none" stroke="#ffd98a" stroke-width="3" opacity=".8"/>`).join('')}
      ${galon(id, -62)}`
  });
  A.baltasar = () => A.rey({
    id: 'baltasar', barba: 'corta', melena: 'corta', tocado: 'turbante',
    piel: { claro: '#a8744e', piel: '#8a5a38', sombra: '#5c381e', rubor: '#c4583e', narClaro: '#9c6844', nar: '#7c4e2e', narBorde: '#5c381e' },
    pelo: ['#4e4650', '#2b262c', '#121014', '#5c5460'], gorra: ['#a86ae0', '#5e2a9e'], joyas: ['#e2334b', '#3d8fe0', '#2fae6b'],
    tunica: ['#e2609a', '#b02a66', '#701444'], capa: ['#9a5ad6', '#6a34ac', '#3c1a72'],
    extra: `<circle cx="134" cy="40" r="9" fill="none" stroke="#f6c648" stroke-width="4.5"/>`,
    ropa: id => `
      <rect x="-15" y="-244" width="30" height="208" rx="10" fill="url(#${id}-oroH)" stroke="${ORO[3]}" stroke-width="2"/>
      <path d="M-137 -128 C-60 -116 60 -116 137 -128 L137 -98 C60 -86 -60 -86 -137 -98 Z" fill="url(#${id}-oroH)" stroke="${ORO[3]}" stroke-width="2"/>
      <path d="M-24 -100 l-10 54 l14 -6 l8 10 l10 -52 Z" fill="url(#${id}-oro)" stroke="${ORO[3]}" stroke-width="2" stroke-linejoin="round"/>
      ${galon(id, -62)}`
  });

  /* ---------- el Grinch (dibujo propio, inspirado en el de la película de animación) ---------- */
  A.grinch = function () {
    const id = 'grinch';
    const V = { claro: '#d4ec6a', medio: '#a2cc3e', oscuro: '#6e9c26', linea: '#3f6a14' };
    const defs = `
      ${rad(id + '-pelo', [[0, V.claro], [.6, V.medio], [1, V.oscuro]], .4, .3, .8)}
      ${lin(id + '-cuerpoG', [[0, V.oscuro], [.35, V.medio], [.55, V.claro], [.75, V.medio], [1, V.oscuro]], 0, 0, 1, 0)}
      ${lin(id + '-manga', [[0, V.oscuro], [.45, V.claro], [1, V.medio]], 0, 0, 1, 0)}
      ${rad(id + '-blanco', [[0, '#ffffff'], [.7, '#fbfbec'], [1, '#d8dcc0']], .42, .36, .7)}
      ${rad(id + '-iris', [[0, '#f2f56a'], [.6, '#b4cf2e'], [1, '#55780e']], .45, .4, .62)}
      ${rad(id + '-mano', [[0, V.claro], [1, V.oscuro]], .4, .35, .75)}
      ${lin(id + '-buf', [[0, '#f0525a'], [1, '#a8141f']])}`;
    const F = `stroke="${V.linea}" stroke-width="2.4" stroke-linejoin="round"`;
    const ojo = (lado, x) => `<g transform="translate(${x} -22)">
        <circle r="34" cy="2" fill="${V.oscuro}" opacity=".6"/>
        <clipPath id="${id}-co${lado}"><circle r="30"/></clipPath>
        <g clip-path="url(#${id}-co${lado})">
          <circle r="30" fill="url(#${id}-blanco)"/>
          <g id="${id}-iris${lado}" data-k="2.1"><circle r="15.5" fill="url(#${id}-iris)" stroke="#4a6a10" stroke-width="1.6"/><circle r="7.6" fill="#141a08"/><circle cx="5" cy="-6" r="4.6" fill="#fff"/><circle cx="-5" cy="5" r="1.9" fill="#fff" opacity=".7"/></g>
          <g id="${id}-parp${lado}" data-h="30" transform="translate(0 -30) scale(1 .46)"><rect x="-32" y="0" width="64" height="60" fill="${V.medio}"/><rect x="-32" y="55" width="64" height="6" fill="${V.linea}"/></g>
        </g>
        <circle r="30" fill="none" stroke="${V.linea}" stroke-width="2.6"/>
      </g>`;
    const brazoArr = lado => {
      const s = lado === 'Izq' ? -1 : 1;
      return `<g id="${id}-b${lado}" data-l="60" transform="translate(${s * 70} -214) rotate(${-s * 8})">
        <rect x="-16" y="-12" width="32" height="86" rx="16" fill="url(#${id}-manga)" ${F}/></g>`;
    };
    const brazoAb = lado => {
      const s = lado === 'Izq' ? -1 : 1;
      return `<g id="${id}-a${lado}" transform="translate(${s * 78} -154)">
        <rect x="-15" y="-12" width="30" height="74" rx="15" fill="url(#${id}-manga)" ${F}/>
        <path d="M-15 22 l-9 8 l9 2 M15 38 l9 8 l-9 2" fill="${V.medio}" ${F}/>
        <g id="${id}-m${lado}" transform="translate(0 70)">
          <path d="M-20 -14 C-29 0 -27 18 -17 25 L-21 48 L-9 31 L-3 54 L5 31 L15 50 L15 25 C27 16 29 -2 20 -14 C9 -23 -9 -23 -20 -14 Z" fill="url(#${id}-mano)" ${F}/>
        </g>
      </g>`;
    };
    const svg = `
    <g id="${id}" class="pj" data-cara="372">
      ${sombraSuelo(130)}
      <g id="${id}-cuerpo">
        <path d="M-44 -96 C-46 -70 -46 -45 -50 -22 L-20 -22 C-18 -45 -16 -70 -12 -96 Z" fill="url(#${id}-cuerpoG)" ${F}/>
        <path d="M44 -96 C46 -70 46 -45 50 -22 L20 -22 C18 -45 16 -70 12 -96 Z" fill="url(#${id}-cuerpoG)" ${F}/>
        <path d="M-88 -8 C-90 -34 -56 -42 -26 -32 C-10 -27 -8 -8 -22 -2 C-44 5 -80 5 -88 -8 Z" fill="url(#${id}-pelo)" ${F}/>
        <path d="M88 -8 C90 -34 56 -42 26 -32 C10 -27 8 -8 22 -2 C44 5 80 5 88 -8 Z" fill="url(#${id}-pelo)" ${F}/>
        <path d="M-58 -240 C-80 -214 -90 -190 -100 -168 L-90 -162 C-108 -138 -112 -110 -102 -92 C-90 -68 -52 -60 0 -60 C52 -60 90 -68 102 -92 C112 -110 108 -138 90 -162 L100 -168 C90 -190 80 -214 58 -240 C26 -252 -26 -252 -58 -240 Z" fill="url(#${id}-cuerpoG)" ${F}/>
        <ellipse cx="0" cy="-120" rx="52" ry="44" fill="${V.claro}" opacity=".35"/>
        <path d="M-44 -170 l8 20 l7 -18 M34 -134 l8 20 l7 -18 M-14 -104 l8 20 l7 -18" fill="none" stroke="${V.oscuro}" stroke-width="2.6" stroke-linecap="round"/>
        <rect x="-20" y="-286" width="40" height="54" fill="url(#${id}-cuerpoG)" ${F}/>
        <path d="M26 -252 C46 -240 50 -196 44 -148 L74 -152 C80 -200 72 -244 52 -264 Z" fill="url(#${id}-buf)" stroke="#7a0a16" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M47 -160 l-2 13 M56 -161 l-1 13 M65 -162 l0 13" stroke="#7a0a16" stroke-width="3" stroke-linecap="round"/>
        <path d="M48 -226 L74 -230 M48 -196 L76 -200" stroke="#7a0a16" stroke-width="3" opacity=".6"/>
        <rect x="-48" y="-270" width="96" height="38" rx="19" fill="url(#${id}-buf)" stroke="#7a0a16" stroke-width="2.4"/>
        <path d="M-24 -270 V-232 M0 -270 V-232 M24 -270 V-232" stroke="#7a0a16" stroke-width="3" opacity=".6"/>
      </g>
      ${brazoArr('Izq')}${brazoArr('Der')}
      <g id="${id}-cabeza" transform="translate(0 -372)"><g transform="scale(1.26)">
        <g id="${id}-mecha" data-c="0 -108">
          <path d="M-10 -106 C-22 -140 -8 -168 16 -180 C4 -160 4 -134 12 -108 Z" fill="url(#${id}-pelo)" ${F}/>
          <path d="M2 -108 C6 -134 22 -150 42 -152 C28 -140 22 -124 22 -106 Z" fill="url(#${id}-pelo)" ${F}/>
          <path d="M-18 -104 C-34 -122 -40 -138 -34 -152 C-28 -136 -18 -122 -4 -108 Z" fill="url(#${id}-pelo)" ${F}/>
        </g>
        <g id="${id}-orejas">
          <path d="M-106 20 L-134 6 L-116 34 L-138 44 L-110 56 Z" fill="url(#${id}-pelo)" ${F}/>
          <path d="M106 20 L134 6 L116 34 L138 44 L110 56 Z" fill="url(#${id}-pelo)" ${F}/>
        </g>
        <path d="M0 -112 C48 -112 78 -86 84 -44 C88 -18 114 4 116 40 C118 76 70 98 0 98 C-70 98 -118 76 -116 40 C-114 4 -88 -18 -84 -44 C-78 -86 -48 -112 0 -112 Z" fill="url(#${id}-pelo)" ${F}/>
        <ellipse cx="0" cy="52" rx="74" ry="36" fill="${V.claro}" opacity=".3"/>
        <path d="M-30 -86 l5 13 l5 -13 M16 -92 l5 13 l5 -13" fill="none" stroke="${V.oscuro}" stroke-width="2.4" stroke-linecap="round"/>
        <g id="${id}-rasgos">
          ${ojo('I', -37)}${ojo('D', 37)}
          ${cejasPar(id, 'M-78 -62 C-62 -84 -26 -80 -6 -54 C-28 -64 -52 -64 -76 -50 Z', 'M78 -62 C62 -84 26 -80 6 -54 C28 -64 52 -64 76 -50 Z', 40, -66, `fill="${V.linea}" stroke="#2a480a" stroke-width="1.6" stroke-linejoin="round"`)}
          <g id="${id}-mandibula">
            ${boca(id, { fondo: '#3a1206', dientes: '#f4f0c4', lengua: '#c8424a', borde: '#2a480a', grosor: 3 }, 40)}
            <path d="M-62 30 C-68 38 -64 48 -56 48 M62 30 C68 38 64 48 56 48" fill="none" stroke="${V.linea}" stroke-width="3" stroke-linecap="round"/>
          </g>
          <g id="${id}-nariz">
            <path d="M0 24 V34" stroke="${V.linea}" stroke-width="2.6" stroke-linecap="round"/>
            <path d="M-11 8 C-13 18 -7 24 0 24 C7 24 13 18 11 8 C5 4 -5 4 -11 8 Z" fill="${V.oscuro}" ${F}/>
          </g>
        </g>
      </g></g>
      ${brazoAb('Izq')}${brazoAb('Der')}
    </g>`;
    return { defs, svg };
  };

  /* ---------- la sombra misteriosa (el villano sin revelar, en la ventana) ---------- */
  A.sombra = function () {
    const svg = `<g id="sombra" class="pj">
      <g fill="#05060c" opacity=".93">
        <path d="M-46 -302 C-70 -270 -98 -200 -92 -150 C-90 -80 -70 -30 -60 0 L60 0 C70 -30 90 -80 92 -150 C98 -200 70 -270 46 -302 Z"/>
        <rect x="-18" y="-346" width="36" height="54"/>
        <path d="M0 -530 C40 -530 66 -502 72 -462 C78 -436 112 -416 114 -378 C116 -342 70 -320 0 -320 C-70 -320 -116 -342 -114 -378 C-112 -416 -78 -436 -72 -462 C-66 -502 -40 -530 0 -530 Z"/>
        <path d="M-10 -524 C-22 -558 -8 -586 16 -598 C4 -578 4 -552 12 -526 Z M-106 -398 L-136 -412 L-116 -384 Z M106 -398 L136 -412 L116 -384 Z"/>
      </g>
      <g id="sombra-ojos">
        <ellipse cx="-36" cy="-440" rx="19" ry="12" fill="#f3e05a"/><ellipse cx="36" cy="-440" rx="19" ry="12" fill="#f3e05a"/>
        <circle cx="-32" cy="-440" r="6" fill="#3a2a06"/><circle cx="40" cy="-440" r="6" fill="#3a2a06"/>
      </g>
      <path d="M-44 -386 Q0 -360 44 -386" fill="none" stroke="#f3e05a" stroke-width="4" opacity=".7" stroke-linecap="round"/>
    </g>`;
    return { defs: '', svg };
  };
})();
