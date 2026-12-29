/* Misión Papá Noel (versión 3) — recorrido de cada QR, con una sola caja:
   portada → candado (desde el QR 2) → historia → abrir el regalo → juego → combinación.
   La historia va en tres vídeos (QR 1, QR 5 y el final del QR 7); en los demás
   QR se cuenta con una tarjeta corta para leer. El QR 7 termina con el vídeo
   final y la pista de la carta de verdad. */
(function () {
  const $ = id => document.getElementById(id);
  const pag = $('pag'), chip = $('chip');
  const MIS = window.MISION || {};

  // las cuerdas de Papá Noel en la tarjeta del QR 7
  const vuelta = (y, c) => `<path d="M-146 ${y} C-70 ${y + c} 70 ${y + c} 146 ${y}" fill="none" stroke="#5a3a1a" stroke-width="24" stroke-linecap="round"/><path d="M-146 ${y} C-70 ${y + c} 70 ${y + c} 146 ${y}" fill="none" stroke="#c8965a" stroke-width="15" stroke-linecap="round" stroke-dasharray="13 9"/>`;
  const CUERDAS = `${vuelta(-196, 22)}${vuelta(-152, 26)}${vuelta(-84, 20)}<g transform="translate(46 -128)"><circle r="19" fill="#a8763a" stroke="#4a2a10" stroke-width="5"/><path d="M-5 14 l-10 30 M6 14 l12 28" stroke="#a8763a" stroke-width="10" stroke-linecap="round"/></g>`;

  /* ---------- el recorrido ---------- */
  const QR = {
    1: { video: 'v1', juego: 'luces', titulo: 'La carta a medias',
      premio: { codigo: '2512', fecha: true, texto: 'Las luces han dibujado un número en la pared del taller.', donde: 'Abre la caja y busca el regalo con el <b>QR número 2</b>.' } },
    2: { juego: 'lago', entrada: '2512', titulo: 'Pelos verdes', regalo: ['¡Abre el regalo de este QR!', 'Te lo has ganado. Los Reyes esperan… pero no mucho.'],
      historia: { pj: 'baltasar', pose: { gesto: 'senalaI', mira: [-1, -.2], cejas: .8 }, parrafos: [
        'Con las luces encendidas, el taller ha empezado a contar lo que pasó. En la ventana hay pelos. Pelos verdes. Muy verdes. <b>Demasiado verdes.</b>',
        'Gaspar cree que son de un duende que no se ducha desde el verano. Pero en la nieve hay huellas grandes y peludas… y van directas al <b>lago helado</b>.',
        'Cuidado al cruzarlo: el hielo resbala, y cuando empiezas a deslizarte… ya no paras.'] },
      premio: { codigo: '0601', fecha: true, texto: 'Al otro lado del lago, grabado en el hielo, había un número.', donde: 'Busca el regalo con el <b>QR número 3</b>.' } },
    3: { juego: 'cifrado', entrada: '0601', titulo: 'La nota que huele a calcetín', regalo: ['¡Abre el regalo de este QR!', 'Gaspar se tapa la nariz. Tú, a lo tuyo.'],
      historia: { pj: 'gaspar', pose: { gesto: 'miedo', cejas: 1.1, parpado: .6 }, parrafos: [
        'Al otro lado del lago, clavada en un abeto, hay una nota. No es de Papá Noel: está escrita con símbolos rarísimos… y huele a <b>calcetín sudado</b>.',
        'El villano se ríe desde los arbustos: «Si sois tan listos… leedla».',
        'Es un código secreto: cada símbolo es siempre la misma letra. Los Reyes conocen unas pocas. El resto, Natalia, lo tendrás que adivinar tú.'] },
      premio: { codigo: '2024', texto: 'El villano ha sido tan chulo que ha escrito la clave en su nota.', donde: 'Busca el regalo con el <b>QR número 4</b>.' } },
    4: { juego: 'estrella', entrada: '2024', titulo: 'La estrella', regalo: ['¡Abre el regalo de este QR!', 'Y después, a seguir la estrella.'],
      historia: { pj: 'melchor', pose: { gesto: 'senala', mira: [.6, -1], sonrisa: .5 }, parrafos: [
        'La nota dice que Papá Noel está en la <b>montaña perdida</b>. Una montaña que no sale en ningún mapa.',
        'Hace muchos, muchos años, una estrella guio a los Reyes por el desierto. Esta noche puede volver a guiarlos… pero su luz rebota en el hielo y se va por donde quiere.',
        'Gira los cristales hasta que marque el camino. Y cuando la estrella hable, escucha bien: dirá algo que solo tú entiendes.'] },
      premio: { codigo: '2306', fecha: true, texto: 'La estrella ha dibujado una fecha en el cielo. Raulitto dice que tú sabes muy bien por qué.', donde: 'Busca el regalo con el <b>QR número 5</b>.' } },
    5: { video: 'v2', juego: 'trineo', entrada: '2306', titulo: 'La montaña perdida', regalo: ['¡Abre el regalo de este QR!', 'Y después, al trineo: conduces tú.'],
      premio: { codigo: '3112', fecha: true, texto: 'En la puerta del cobertizo de la cabaña hay un número pintado.', donde: 'Busca el regalo con el <b>QR número 6</b>.' } },
    6: { juego: 'cerradura', entrada: '3112', titulo: 'La puerta del villano', regalo: ['¡Abre el regalo de este QR!', 'Para coger fuerzas antes de la cerradura.'],
      historia: { pj: 'gaspar', pose: { gesto: 'hombros', cejas: .9, parpado: .7, inclina: -6 }, parrafos: [
        'La cabaña. Madera oscura, ventanas sucias y un silencio que da frío. Por la mirilla asoman dos ojos amarillos.',
        '«Habéis llegado lejos, majestades. Pero esta cerradura <b>no la abre nadie</b>».',
        'Gaspar ya se volvía a Oriente (tiene el camello aparcado en doble fila), pero Baltasar lo tiene claro: nadie no. <b>Natalia, sí.</b>',
        'Cuatro símbolos, ninguno repetido, y muy pocos intentos.'] },
      premio: { codigo: '2412', fecha: true, texto: 'Dentro de la cerradura había una etiqueta con un número.', donde: 'Busca el regalo con el <b>QR número 7</b>: el último.' } },
    7: { juego: 'nudos', tituloJuego: 'Los nudos del villano', entrada: '2412', titulo: 'Dentro de la cabaña', regalo: ['¡Abre el último regalo!', 'Y después, a desatar a Papá Noel.'],
      historia: { pj: 'papanoel', pose: { gesto: 'atado', cejas: 1, sonrisa: .6, encima: CUERDAS }, parrafos: [
        'La puerta se abre con un chirrido larguísimo. Dentro, atado a una silla, está <b>Papá Noel</b>. ¡Sabía que vendrías!',
        'Del secuestrador solo queda un cartel: «Lo he atado con mil nudos. ¡Nadie podrá desatarlo!».',
        'Desata las cuerdas sin que se crucen. Y date prisa: el villano puede volver en cualquier momento…'] },
      final: 'v3' }
  };
  // El QR 5 era la tapa de la segunda caja y no llevaba regalo. Con una sola caja va en una
  // tarjeta suelta, salvo que en js/config.js se diga que ahora también lleva regalo.
  if (!MIS.qr5ConRegalo) { delete QR[5].regalo; QR[4].premio.donde = 'Busca en la caja la tarjeta con el <b>QR número 5</b>.'; }
  const tieneVideo = q => q.video || q.final;

  /* ---------- memoria de este móvil (si el navegador la deja) ---------- */
  const CLAVE = 'mpn-v3';
  const vacia = () => ({ abiertos: {}, ganados: {}, codigos: {}, vistos: {} });
  let mem = vacia();
  try { const g = JSON.parse(localStorage.getItem(CLAVE) || 'null'); if (g) mem = Object.assign(mem, g); } catch (e) {}
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(mem)); } catch (e) {} };

  /* ---------- sonidos cortos ---------- */
  let ac = null;
  function tono(f, d = 0, tipo = 'triangle', v = .12, dur = .35) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const t = ac.currentTime + d, o = ac.createOscillator(), g = ac.createGain();
      o.type = tipo; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + .05);
    } catch (e) {}
  }
  const SON = {
    toque: () => tono(700, 0, 'sine', .07, .12), paso: () => tono(440, 0, 'sine', .05, .1), clic: () => tono(1300, 0, 'square', .035, .05),
    bien: () => { tono(784); tono(1047, .1); }, mal: () => tono(170, 0, 'square', .07, .28),
    gana: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tono(f, i * .1))
  };

  /* ---------- confeti ---------- */
  const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function confeti(n = 200) {
    if (calma) return;
    const c = $('fx'), x = c.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1);
    c.width = innerWidth * dpr; c.height = innerHeight * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cols = ['#f5c242', '#d62f3f', '#ffffff', '#1d7a55', '#bfe3ff'];
    const P = Array.from({ length: n }, () => ({ x: innerWidth / 2 + (Math.random() - .5) * 260, y: innerHeight * .35, vx: (Math.random() - .5) * 15, vy: -Math.random() * 15 - 4, r: Math.random() * 6, c: cols[Math.random() * 5 | 0], w: 6 + Math.random() * 7, s: Math.random() * .3 }));
    const t0 = performance.now();
    (function f(t) {
      x.clearRect(0, 0, innerWidth, innerHeight);
      P.forEach(p => { p.vy += .32; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.s; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.w / 2, -3, p.w, 6); x.restore(); });
      if (t - t0 < 4500) requestAnimationFrame(f); else x.clearRect(0, 0, innerWidth, innerHeight);
    })(t0);
  }

  /* ---------- nieve de fondo ---------- */
  (function () {
    let s = '';
    for (let i = 0; i < 30; i++) { const z = 3 + Math.random() * 6; s += `<i style="left:${(Math.random() * 100).toFixed(1)}%;width:${z.toFixed(1)}px;height:${z.toFixed(1)}px;animation-duration:${(9 + Math.random() * 10).toFixed(1)}s;animation-delay:${(-Math.random() * 18).toFixed(1)}s"></i>`; }
    $('nevada').innerHTML = s;
  })();

  /* ---------- dibujos de la página ---------- */
  const ICO_VOL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z" fill="#17132b"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="#17132b" stroke-width="2" stroke-linecap="round"/></svg>';
  const GORRO = `<svg class="ilus" viewBox="0 0 240 200" aria-hidden="true"><defs><linearGradient id="pg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f04650"/><stop offset="1" stop-color="#a5121f"/></linearGradient></defs>
    <ellipse cx="120" cy="188" rx="90" ry="10" fill="#000" opacity=".25"/>
    <path d="M40 150 C46 80 100 30 160 26 C196 24 220 50 226 84 C206 66 186 64 170 72 C180 100 186 126 186 150 Z" fill="url(#pg1)" stroke="#17132b" stroke-width="5"/>
    <circle cx="224" cy="92" r="16" fill="#fff" stroke="#17132b" stroke-width="5"/>
    <path d="M28 142 C70 126 160 126 200 142 C206 154 204 170 198 176 C160 164 70 164 34 176 C26 170 24 156 28 142 Z" fill="#fff" stroke="#17132b" stroke-width="5"/></svg>`;
  const CANDADO = `<svg class="cand-svg" viewBox="-10 -60 220 290" aria-hidden="true"><defs><linearGradient id="pgOro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a0"/><stop offset=".5" stop-color="#f5c242"/><stop offset="1" stop-color="#c98d14"/></linearGradient></defs>
    <ellipse cx="100" cy="222" rx="74" ry="9" fill="#000" opacity=".3"/>
    <g class="arco"><path d="M52 104V66a48 48 0 0 1 96 0v38" fill="none" stroke="#17132b" stroke-width="32" stroke-linecap="round"/><path d="M52 104V66a48 48 0 0 1 96 0v38" fill="none" stroke="#c3cbd8" stroke-width="20" stroke-linecap="round"/></g>
    <rect x="12" y="92" width="176" height="128" rx="28" fill="url(#pgOro)" stroke="#17132b" stroke-width="6"/>
    <path d="M36 112h128" stroke="#fff2b0" stroke-width="9" stroke-linecap="round"/>
    <circle cx="100" cy="150" r="17" fill="#17132b"/><path d="M91 158h18l6 36H85z" fill="#17132b"/>
    <path d="M150 196 l8 -16 l8 16 l-16 -10 h16 z" fill="#fff" opacity=".8"/></svg>`;
  const REGALO = `<svg viewBox="0 0 200 200" aria-hidden="true"><ellipse cx="100" cy="190" rx="70" ry="8" fill="#000" opacity=".3"/><g class="salta">
    <rect x="30" y="80" width="140" height="104" rx="10" fill="#d62f3f" stroke="#17132b" stroke-width="5"/>
    <rect x="22" y="60" width="156" height="34" rx="8" fill="#e8454f" stroke="#17132b" stroke-width="5"/>
    <rect x="88" y="60" width="24" height="124" fill="#f5c242" stroke="#17132b" stroke-width="5"/>
    <path d="M100 60 C70 20 40 40 60 58 C70 66 90 62 100 60 C110 62 130 66 140 58 C160 40 130 20 100 60 Z" fill="#f5c242" stroke="#17132b" stroke-width="5"/></g></svg>`;

  /* ---------- utilidades de pantalla ---------- */
  function pantalla(html) { pag.innerHTML = html; scrollTo({ top: 0, behavior: calma ? 'auto' : 'smooth' }); return pag.firstElementChild; }
  const fmt = (c, fecha) => fecha ? `<span>${c[0]}</span><span>${c[1]}</span><em>·</em><span>${c[2]}</span><span>${c[3]}</span>` : [...c].map(d => `<span>${d}</span>`).join('');
  let wl = null;
  const despierta = () => { try { navigator.wakeLock && navigator.wakeLock.request('screen').then(w => { wl = w; }).catch(() => {}); } catch (e) {} };

  /* ---------- pasos ---------- */
  function portada(n, sig) {
    const q = QR[n];
    const intro = n === 1
      ? `<h2>Natalia, ¿estás lista?</h2><p class="sub">Esta caja guarda una misión secreta. Hay siete códigos QR numerados: síguelos en orden y no te saltes ninguno.</p>`
      : `<h2>Parte ${n} de 7</h2><p class="sub">${q.titulo}</p>`;
    const aviso = q.video ? 'Sube el volumen y quita el modo silencio: los Reyes tienen mucho que contarte.'
      : q.final ? 'Sube el volumen y quita el modo silencio: al final hay sorpresa.' : '';
    pantalla(`<section class="tarjeta portada paso">${GORRO}${intro}
      ${aviso ? `<div class="aviso">${ICO_VOL}<span>${aviso}</span></div>` : ''}
      <button class="btn" type="button" id="empezar">Empezar</button></section>`);
    $('empezar').addEventListener('click', () => { SON.toque(); despierta(); sig(); });
  }

  function candado(n, sig) {
    const q = QR[n], val = [0, 0, 0, 0];
    let fallos = 0;
    pantalla(`<section class="tarjeta candado paso" id="cand">${CANDADO}
      <h2>Este QR está cerrado con candado</h2>
      <p class="sub">Pon la combinación que conseguiste en la parte anterior.</p>
      <div class="ruedas">${val.map((v, i) => `<div class="rueda" data-i="${i}"><button type="button" data-d="1" aria-label="Subir la cifra ${i + 1}">▲</button><div class="digito" data-i="${i}"><span>0</span></div><button type="button" data-d="-1" aria-label="Bajar la cifra ${i + 1}">▼</button></div>`).join('')}</div>
      <div class="bocadillo" id="cand-msg"></div>
      <button class="btn" type="button" id="abrir">Abrir el candado</button>
      <button class="enlace" type="button" id="olvido">He olvidado la combinación</button></section>`);
    const msg = $('cand-msg'), cand = $('cand');
    const pon = (i, d) => {
      val[i] = (val[i] + d + 10) % 10;
      const el = cand.querySelector(`.digito[data-i="${i}"]`);
      el.innerHTML = `<span>${val[i]}</span>`; el.style.setProperty('--de', d > 0 ? '60%' : '-60%');
      el.classList.remove('gira'); void el.offsetWidth; el.classList.add('gira'); SON.clic();
    };
    cand.querySelectorAll('.rueda button').forEach(b => b.addEventListener('click', () => pon(+b.parentNode.dataset.i, +b.dataset.d)));
    cand.querySelectorAll('.digito').forEach(el => {
      let y0 = null;
      el.addEventListener('pointerdown', e => { y0 = e.clientY; try { el.setPointerCapture(e.pointerId); } catch (_) {} });
      el.addEventListener('pointermove', e => { if (y0 == null) return; const dy = e.clientY - y0; if (Math.abs(dy) > 26) { pon(+el.dataset.i, dy < 0 ? 1 : -1); y0 = e.clientY; } });
      el.addEventListener('pointerup', () => { y0 = null; });
      el.addEventListener('pointercancel', () => { y0 = null; });
    });
    const FRASES = ['Mmm… no. El candado ni se inmuta.', 'Casi… o no. Prueba otra vez.', 'Gaspar dice que él lo abriría con turrón. Pero no funciona así.', 'Baltasar te recuerda: es el número que te dio el juego de la parte anterior.'];
    $('abrir').addEventListener('click', () => {
      if (val.join('') === q.entrada) {
        cand.classList.add('abierto'); SON.gana(); confeti(90);
        msg.innerHTML = '<b>¡Clac!</b> Candado abierto. ¡Bien hecho, Natalia!';
        mem.abiertos[n] = true; guardar();
        $('abrir').disabled = true; $('olvido').hidden = true;
        setTimeout(sig, 1500);
      } else {
        fallos++; SON.mal();
        const s = cand.querySelector('.cand-svg'); s.classList.remove('sacude'); void s.getBoundingClientRect(); s.classList.add('sacude');
        msg.textContent = fallos >= 3 ? `Pista: es el número que te dio el juego del QR número ${n - 1}, al final.` : FRASES[(fallos - 1) % FRASES.length];
      }
    });
    $('olvido').addEventListener('click', () => {
      const c = mem.codigos[n];
      if (c) {
        msg.innerHTML = `En este móvil está apuntada: <b>${c}</b>. <button class="btn oro peq" type="button" id="poner">Ponerla</button>`;
        $('poner').addEventListener('click', () => { [...c].forEach((d, i) => { val[i] = (+d + 9) % 10; pon(i, 1); }); });
      } else msg.innerHTML = `No pasa nada: vuelve a escanear el <b>QR número ${n - 1}</b>. Al final te la vuelve a enseñar.`;
    });
  }

  function video(esc, sig, textoBoton = 'Continuar') {
    pantalla(`<section class="paso"><div id="video"></div><div class="fila" style="justify-content:center;margin-top:12px"><button class="btn verde" type="button" id="seguir" hidden>${textoBoton} →</button></div></section>`);
    const seguir = $('seguir');
    const r = window.MOTOR.crear($('video'), esc, {
      alTerminar: () => { mem.vistos[esc] = true; guardar(); seguir.hidden = false; seguir.scrollIntoView({ block: 'nearest', behavior: calma ? 'auto' : 'smooth' }); }
    });
    r.saltable(!!mem.vistos[esc]);
    window.__rep = r;
    $('video').querySelector('.vid-play').addEventListener('click', despierta);
    seguir.addEventListener('click', () => { r.destruir(); SON.toque(); sig(); });
    return r;
  }

  // la historia de los QR sin vídeo: una tarjeta para leer, con uno de los personajes
  function historia(n, sig, textoBoton = 'Seguir') {
    const q = QR[n], h = q.historia;
    pantalla(`<section class="tarjeta historia paso">
      <div class="hist-pj" id="hist-pj"></div>
      <div class="hist-tit"><small>Parte ${n} de 7</small><h2>${q.titulo}</h2></div>
      ${h.parrafos.map((p, i) => `<p class="hist-p" style="animation-delay:${(.25 + i * .35).toFixed(2)}s">${p}</p>`).join('')}
      <button class="btn" type="button" id="seguir">${textoBoton} →</button></section>`);
    window.MOTOR.retrato($('hist-pj'), h.pj, h.pose || {});
    $('seguir').addEventListener('click', () => { SON.toque(); sig(); });
  }

  function regalo(n, sig) {
    const [h, p] = QR[n].regalo;
    pantalla(`<section class="tarjeta regalo paso">${REGALO}<h2>${h}</h2><p class="sub">${p}</p>
      <button class="btn verde" type="button" id="hecho">¡Ya está!</button></section>`);
    SON.bien();
    $('hecho').addEventListener('click', () => { SON.toque(); sig(); });
  }

  function juego(n, sig) {
    const q = QR[n], J = window.JUEGOS && window.JUEGOS[q.juego];
    if (!J) {
      pantalla(`<section class="tarjeta paso"><h2>Este juego todavía se está preparando</h2><p class="sub">(${q.juego})</p><button class="btn" type="button" id="sal">Seguir</button></section>`);
      $('sal').addEventListener('click', sig); return;
    }
    pantalla(`<section class="tarjeta paso">
      <div class="cab-juego"><span class="n">${n}</span><div><small>Misión ${n} de 7</small><h2>${q.tituloJuego || J.titulo}</h2></div></div>
      <p class="sub">${J.reglas}</p>
      <div class="bocadillo" id="boc"></div>
      <div class="fila" id="intro"><button class="btn" type="button" id="va">¡A por ello!</button></div>
      <div class="juego" id="caja"></div>
      <div class="rescate" id="rescate" hidden><button class="enlace" type="button" id="res">¿Atascada? Los Reyes te echan una mano</button></div>
    </section>`);
    let ganado = false, desmontar = null, tRes = null, avisado = false;
    const api = {
      ganar() {
        if (ganado) return; ganado = true; clearTimeout(tRes);
        SON.gana(); confeti(160);
        setTimeout(() => { try { desmontar && desmontar(); } catch (e) {} sig(); }, 1700);
      },
      sonido(nm) { (SON[nm] || SON.toque)(); },
      decir(t) { $('boc').textContent = t; },
      calma, prueba: false
    };
    $('va').addEventListener('click', () => {
      $('intro').remove(); SON.toque();
      desmontar = J.montar($('caja'), api);
      tRes = setTimeout(() => { $('rescate').hidden = false; }, 6 * 60 * 1000);
    });
    $('res').addEventListener('click', () => {
      if (!avisado) { avisado = true; api.decir('¿Seguro? Si vuelves a pulsar, Melchor lo resuelve por ti en un plis plas.'); $('res').textContent = 'Sí, que lo resuelva Melchor'; return; }
      api.decir('Melchor se coloca las gafas… ¡y listo!'); api.ganar();
    });
  }

  function premio(n) {
    const p = QR[n].premio;
    mem.ganados[n] = true; mem.codigos[n + 1] = p.codigo; guardar();
    pantalla(`<section class="tarjeta premio paso">
      <h2>¡Misión ${n} superada!</h2>
      <p class="sub">${p.texto}</p>
      <div class="codigo">${fmt(p.codigo, p.fecha)}</div>
      <p class="donde">Es la combinación del siguiente candado. ${p.donde}</p>
      <p class="mini">Apúntala o recuérdala. Si se te olvida, vuelve a escanear este QR.</p>
      <div class="fila" style="justify-content:center"><button class="enlace" type="button" id="otra">Volver a jugar esta misión</button></div>
    </section>`);
    $('otra').addEventListener('click', () => juego(n, () => premio(n)));
  }

  // puente entre los nudos y el vídeo final (el villano vuelve…)
  function antesDelFinal(sig) {
    pantalla(`<section class="tarjeta portada paso">
      <div class="hist-pj" id="hist-pj"></div>
      <h2>¡Papá Noel está libre!</h2>
      <p class="sub">Pero… ¿has oído eso? Alguien viene hacia la cabaña.</p>
      <div class="aviso">${ICO_VOL}<span>Sube el volumen: este vídeo no te lo puedes perder.</span></div>
      <button class="btn" type="button" id="seguir">Ver qué pasa →</button></section>`);
    window.MOTOR.retrato($('hist-pj'), 'papanoel', { gesto: 'arriba', sonrisa: 1, feliz: 1 });
    $('seguir').addEventListener('click', () => { SON.toque(); despierta(); sig(); });
  }

  function final(guardarlo = true) {
    if (guardarlo) { mem.ganados[7] = true; guardar(); }
    const foto = [['melchor', { gesto: 'saludo', sonrisa: 1, feliz: 1 }], ['gaspar', { gesto: 'arriba', sonrisa: 1, feliz: 1 }], ['papanoel', { gesto: 'abre', sonrisa: 1, feliz: 1 }], ['baltasar', { gesto: 'arriba', sonrisa: 1, feliz: 1 }], ['grinch', { gesto: 'saludo', sonrisa: .8 }]];
    pantalla(`<section class="tarjeta fin paso">
      <h2>¡Misión cumplida, Natalia!</h2>
      <div class="foto-fin">${foto.map((_, i) => `<div id="ff${i}"></div>`).join('')}</div>
      <p class="sub">Papá Noel está a salvo. Y te ha dejado una nota:</p>
      <div class="carta-papel">${MIS.fraseCarta || 'La verdadera carta se esconde debajo de la caja. Quita el papel de regalo con cuidado.'}</div>
      <p class="sub">Feliz día de Reyes, de parte de Melchor, Gaspar, Baltasar… y de un Grinch arrepentido.</p>
      <div class="fila" style="justify-content:center"><button class="enlace" type="button" id="otra">Ver otra vez el final</button></div>
    </section>`);
    foto.forEach(([id, pose], i) => window.MOTOR.retrato($('ff' + i), id, pose));
    SON.gana(); confeti(260); setTimeout(() => confeti(160), 900);
    $('otra').addEventListener('click', () => video('v3', () => final(guardarlo), 'Terminar'));
  }

  function repaso(n) {
    const q = QR[n], v = tieneVideo(q);
    pantalla(`<section class="tarjeta premio paso"><h2>Esta parte ya la superaste</h2>
      ${q.premio ? `<p class="sub">La combinación que conseguiste:</p><div class="codigo">${fmt(q.premio.codigo, q.premio.fecha)}</div><p class="donde">${q.premio.donde}</p>` : `<p class="sub">Papá Noel ya está a salvo.</p>`}
      <div class="fila" style="justify-content:center">
        ${v ? '<button class="btn claro" type="button" id="vv">Ver el vídeo otra vez</button>' : ''}
        ${q.historia ? '<button class="btn claro" type="button" id="hh">Leer la historia otra vez</button>' : ''}
        <button class="btn claro" type="button" id="jj">Jugar otra vez</button>
        ${q.final ? '<button class="btn claro" type="button" id="ff">Ver la nota de Papá Noel</button>' : ''}</div></section>`);
    if (v) $('vv').addEventListener('click', () => video(v, () => repaso(n), 'Volver'));
    if (q.historia) $('hh').addEventListener('click', () => historia(n, () => repaso(n), 'Volver'));
    if (q.final) $('ff').addEventListener('click', () => final());
    $('jj').addEventListener('click', () => juego(n, () => q.premio ? premio(n) : repaso(n)));
  }

  function iniciarQR(n) {
    const q = QR[n];
    chip.hidden = false; chip.innerHTML = `QR <b>${n}</b> de 7`;
    document.title = `Parte ${n} · Misión: rescatar a Papá Noel`;
    if (mem.ganados[n]) return repaso(n);
    const trasJuego = () => q.premio ? premio(n) : antesDelFinal(() => video(q.final, final, 'Terminar'));
    const trasRegalo = () => juego(n, trasJuego);
    const trasCuento = () => q.regalo ? regalo(n, trasRegalo) : trasRegalo();
    const trasCandado = () => q.video ? video(q.video, trasCuento) : q.historia ? historia(n, trasCuento) : trasCuento();
    portada(n, () => (n > 1 && !mem.abiertos[n]) ? candado(n, trasCandado) : trasCandado());
  }

  /* ---------- QR bonus: Papá Noel anuncia la segunda parte del regalo ---------- */
  function bonus() {
    chip.hidden = false; chip.innerHTML = 'QR <b>★</b> bonus';
    document.title = 'Bonus · Misión: rescatar a Papá Noel';
    pantalla(`<section class="tarjeta portada paso">${GORRO}<h2>¡QR bonus!</h2>
      <p class="sub">La misión ha terminado… o casi. Papá Noel tiene algo más que decirte.</p>
      <div class="aviso">${ICO_VOL}<span>Sube el volumen y quita el modo silencio.</span></div>
      <button class="btn" type="button" id="empezar">Ver el mensaje</button></section>`);
    $('empezar').addEventListener('click', () => { SON.toque(); despierta(); video('bonus', bonusFin, 'Seguir'); });
  }
  function bonusFin() {
    mem.bonus = true; guardar();
    pantalla(`<section class="tarjeta premio paso">
      <h2>Apunta esta fecha</h2>
      <p class="sub">La segunda parte de tu regalo llega el…</p>
      <div class="codigo"><span>2</span><span>3</span><em>·</em><span>0</span><span>1</span></div>
      <p class="donde"><b>23 de enero de 2027.</b> Abrígate bien: hará frío.</p>
      <div class="fila" style="justify-content:center"><button class="enlace" type="button" id="otra">Ver otra vez el mensaje</button></div>
    </section>`);
    SON.gana(); confeti(220);
    $('otra').addEventListener('click', () => video('bonus', bonusFin, 'Seguir'));
  }

  function bienvenida() {
    chip.hidden = true;
    pantalla(`<section class="tarjeta portada paso">${GORRO}<h2>Escanea el QR número 1</h2><p class="sub">Está en la tapa de la caja, encima de Papá Noel.</p></section>`);
  }

  function indice() {
    chip.hidden = true;
    const filas = Object.entries(QR).map(([n, q]) => `<tr><td><a href="#qr${n}">QR ${n}</a></td><td>${q.entrada || '—'}</td><td>${q.premio ? q.premio.codigo : 'final'}</td>
      <td>${q.video ? `<a href="#video-${q.video}"><b>vídeo ${q.video.slice(1)}</b></a>` : `<a href="#historia-${n}">tarjeta</a>`}${q.final ? ` · <a href="#video-${q.final}"><b>vídeo ${q.final.slice(1)}</b></a> · <a href="#fin">pantalla final</a>` : ''}</td>
      <td><a href="#juego-${n}">${q.juego}</a></td></tr>`).join('')
      + `<tr><td><a href="#bonus">Bonus ★</a></td><td>—</td><td>23·01</td><td><a href="#video-bonus">vídeo bonus</a></td><td>—</td></tr>`;
    pantalla(`<section class="tarjeta indice paso"><h2>Índice de pruebas</h2>
      <p class="sub">Solo para ti, Raulitto. Natalia no debería ver esta página. · Versión 3 (una caja, 3 vídeos, muñecos nuevos)</p>
      <table><thead><tr><th>QR</th><th>Candado</th><th>Da</th><th>Historia</th><th>Juego</th></tr></thead><tbody>${filas}</tbody></table>
      <button class="btn claro peq" type="button" id="borra">Borrar el progreso de este móvil</button><p class="mini" id="bm"></p></section>`);
    $('borra').addEventListener('click', () => { mem = vacia(); guardar(); $('bm').textContent = 'Progreso borrado.'; });
  }

  function ruta() {
    const h = location.hash.slice(1);
    const alIndice = () => { location.hash = 'indice'; };
    let m;
    if (window.__rep) { try { window.__rep.destruir(); } catch (e) {} window.__rep = null; }
    if ((m = /^qr([1-7])$/.exec(h))) return iniciarQR(+m[1]);
    if (h === 'indice') return indice();
    if (h === 'bonus') return bonus();
    if (h === 'fin') { chip.hidden = true; return final(false); } // solo para ver la pantalla final (no guarda nada)
    if ((m = /^video-(v[1-3]|bonus)$/.exec(h))) { chip.hidden = true; return video(m[1], alIndice, 'Volver al índice'); }
    if ((m = /^historia-([23467])$/.exec(h))) { chip.hidden = true; return historia(+m[1], alIndice, 'Volver al índice'); }
    if ((m = /^foto-(v[1-3]|bonus)-([\d.]+)$/.exec(h))) { // un fotograma suelto de un vídeo, para revisar el dibujo
      chip.hidden = true; const r = video(m[1], alIndice, 'Volver al índice'); $('video').querySelector('.vid-play').hidden = true; r.ir(+m[2]); r.pintar(+m[2]); return;
    }
    if ((m = /^juego-([1-7])$/.exec(h))) { // solo para probar un juego suelto (no guarda nada)
      chip.hidden = true;
      return juego(+m[1], () => pantalla(`<section class="tarjeta premio paso"><h2>Juego superado</h2><p class="sub">Así lo verá Natalia. Esta prueba no guarda nada.</p><div class="fila" style="justify-content:center"><a class="btn claro" href="#indice">Volver al índice</a></div></section>`));
    }
    bienvenida();
  }
  addEventListener('hashchange', ruta);
  ruta();
})();
