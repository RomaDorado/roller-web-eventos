/* Portada, versión 3. El parallax de scroll está en portada-3.css; aquí va lo que necesita código. */

/* Cabecera: transparente arriba, con fondo cuando el titular llega a ella y clara cuando el inicio deja de estar detrás.
   Se mide el scroll: dentro de un marco los márgenes de IntersectionObserver no cuentan y al volver arriba se quedaba con fondo */
{
  const cab = document.querySelector('.cab'), ini = document.querySelector('.hero'), h1 = document.querySelector('h1');
  let pend = 0;
  const mirar = () => {
    pend = 0;
    const t = h1.getBoundingClientRect().top, f = ini.getBoundingClientRect().bottom;
    cab.classList.toggle('baja', scrollY > 8 && t < 76);
    cab.classList.toggle('clara', f < 72);
  };
  const pedir = () => { pend ||= requestAnimationFrame(mirar); };
  addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); addEventListener('load', pedir); mirar();
}
{
  const menu = document.querySelector('.menu');
  menu.addEventListener('click', e => { if (e.target.closest('a')) menu.hidePopover(); });
}

/* Portada: el menú señala la sección que se está viendo (en las demás páginas ya viene marcada en el HTML).
   Al pulsar, se marca el destino y no parpadea por las secciones de paso. Los artistas de las salas cuentan como «Salas» */
if (document.body.dataset.pagina === 'portada-3') {
  const secc = [...document.querySelectorAll('main > section')], enl = document.querySelectorAll('.cab nav a, .menu a');
  let pend = 0, fijo = 0, ahora = null;
  const marcar = id => {
    if (id === ahora) return; ahora = id;
    enl.forEach(a => a.getAttribute('href') === '#' + id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  };
  const mirar = () => {
    pend = 0; if (performance.now() < fijo) return;
    const v = secc.findLast(s => s.getBoundingClientRect().top < innerHeight * .4);
    marcar(v ? (v.id === 'artistas' ? 'espacios' : v.id) : '');
  };
  const pedir = () => { pend ||= requestAnimationFrame(mirar); };
  enl.forEach(a => a.addEventListener('click', () => {
    const h = a.getAttribute('href'); if (h[0] !== '#') return;
    fijo = performance.now() + 1500; marcar(h.slice(1)); setTimeout(pedir, 1520);
  }));
  for (const g of ['wheel', 'touchstart']) addEventListener(g, () => { fijo = 0; pedir(); }, { passive: true });
  addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); addEventListener('load', pedir); mirar();
}

/* Relleno de los botones: una copia con los colores cambiados que se descubre de izquierda a derecha (portada-3.css, .capa) */
if (matchMedia('(hover:hover) and (pointer:fine)').matches) document.querySelectorAll('.pil,.aro,.contorno,.bola').forEach(b => {
  const c = document.createElement('span'); c.className = 'capa'; c.setAttribute('aria-hidden', 'true');
  c.append(...[...b.childNodes].map(n => n.cloneNode(true))); b.append(c);
});

/* Ventana «¿Qué quieres organizar?»: la misma al pulsar cualquier [data-elegir] y al llegar al final de la portada, los servicios y las salas (body data-final).
   Crece desde el botón y vuelve a él al cerrarse */
const dlg = document.querySelector('dialog.elegir');
if (dlg) {
  const pil = document.querySelector('.cab .pil'), dentro = dlg.querySelector('.elegir-in'), copia = dlg.querySelector('.elegir-pil');
  const menu = document.querySelector('.menu');
  let origen = pil, alFinal = false, porScroll = false, cerrada = false;
  const recorte = (r, radio) => {
    const m = dlg.getBoundingClientRect();
    return `inset(${r.top}px ${m.width - r.right}px ${m.height - r.bottom}px ${r.left}px round ${radio})`;
  };
  // Medida del botón. Si no está a la vista, se usa el hueco de arriba, donde vive la cabecera
  const medir = () => {
    let r = origen.getBoundingClientRect();
    if (r.bottom <= 0 || r.top >= innerHeight) { const b = pil.getBoundingClientRect(); r = new DOMRect(b.left, 14, b.width, b.height); }
    dlg.style.setProperty('--de', recorte(r, Math.min(r.height / 2, parseFloat(getComputedStyle(origen).borderRadius) || 0) + 'px'));
    copia.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;background:${copia.dataset.fondo};color:${copia.dataset.letra}`;
  };
  const encajar = () => dlg.style.setProperty('--a', recorte(dentro.getBoundingClientRect(), getComputedStyle(dentro).borderRadius));
  const abrir = (boton, final) => {
    if (dlg.open) return;
    origen = boton; alFinal = final; porScroll = false;
    const e = getComputedStyle(boton);
    const encima = boton === pil && pil.matches(':hover');
    copia.textContent = boton === pil ? pil.firstChild.textContent : '';
    copia.dataset.fondo = boton === pil ? encima ? e.getPropertyValue('--barre') || 'var(--rojo)' : e.backgroundColor : 'var(--rojo)'; copia.dataset.letra = encima ? e.getPropertyValue('--sobre') || '#fff' : e.color;
    dlg.classList.remove('lista'); dlg.classList.toggle('fija', !final);
    dlg.showModal(); medir(); encajar(); void dlg.offsetWidth;
    dlg.classList.add('lista'); if (boton === pil) pil.classList.add('fuera');
  };
  // Antes que zona.js, que la abriría sin crecer
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-elegir]');
    if (b) { e.preventDefault(); e.stopPropagation(); abrir(b, false); }
  }, true);
  dlg.addEventListener('close', () => { pil.classList.remove('fuera'); if (alFinal && !porScroll) cerrada = true; });
  addEventListener('resize', () => { if (dlg.open) { medir(); encajar(); } });

  // Final de la portada: se abre a menos de 90 px y se recoge al subir más de 320. Se mide el scroll en vez de usar un observador:
  // dentro de un marco los márgenes del observador no cuentan y con el zoom de Windows no saltaba
  if (document.body.dataset.pagina === 'portada-3' || 'final' in document.body.dataset) {
    let pend = 0;
    const mirar = () => {
      pend = 0;
      const d = document.documentElement, queda = d.scrollHeight - innerHeight - scrollY;
      if (queda < 90 && scrollY > 200) { if (!cerrada && !dlg.open && !menu.matches(':popover-open')) abrir(pil, true); }
      else if (dlg.open && alFinal) { medir(); if (queda > 320) { porScroll = true; dlg.close(); } }
    };
    const pedir = () => { pend ||= requestAnimationFrame(mirar); };
    addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); addEventListener('load', pedir);
  }
}

/* Inicio: con ratón, las capas se separan un poco siguiendo el puntero, con muelle para que tengan peso */
if (matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)').matches) {
  const hero = document.querySelector('.hero'), capas = [...hero.querySelectorAll('[data-hondo]')];
  let mx = 0, my = 0, x = 0, y = 0, vx = 0, vy = 0, t = 0, marcha = 0;
  const paso = ahora => {
    const dt = Math.min((ahora - t) / 1000, 1 / 30); t = ahora;
    vx += ((mx - x) * 60 - vx * 15) * dt; vy += ((my - y) * 60 - vy * 15) * dt;
    x += vx * dt; y += vy * dt;
    for (const c of capas) c.style.translate = `${(-x * c.dataset.hondo).toFixed(2)}px ${(-y * c.dataset.hondo * .5).toFixed(2)}px`;
    marcha = Math.abs(mx - x) + Math.abs(my - y) + Math.abs(vx) + Math.abs(vy) > .002 ? requestAnimationFrame(paso) : 0;
  };
  const ir = (a, b) => { mx = a; my = b; if (!marcha) { t = performance.now(); marcha = requestAnimationFrame(paso); } };
  hero.addEventListener('pointermove', e => ir(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1));
  hero.addEventListener('pointerleave', () => ir(0, 0));
}

/* Artistas: la tira avanza sola, una foto cada 4 s y sin fin. Se para con el ratón encima, el foco o el dedo,
   fuera de pantalla y con el botón; con «reducir movimiento» empieza parada. Cada foto abre la ficha */
const tira = document.querySelector('.tira');
if (tira) {
  const CADA = 4000, quieto = matchMedia('(prefers-reduced-motion:reduce)');
  const originales = [...tira.children], n = originales.length, giro = document.querySelector('.giro');
  // Copias a continuación de la última: al llegar a ellas se vuelve al principio sin que se note
  for (const li of originales.slice(0, 5)) {
    const c = li.cloneNode(true);
    c.setAttribute('aria-hidden', 'true'); c.querySelector('a').tabIndex = -1;
    tira.append(c);
  }
  const paso = () => originales[1].offsetLeft - originales[0].offsetLeft;
  const salto = d => { tira.style.scrollSnapType = 'none'; tira.scrollTo({ left: tira.scrollLeft + d, behavior: 'instant' }); tira.style.scrollSnapType = ''; };
  const mover = d => {
    const i = Math.round(tira.scrollLeft / paso());
    if (d > 0 && i >= n) salto(-n * paso());
    if (d < 0 && i <= 0) salto(n * paso());
    tira.scrollTo({ left: (Math.round(tira.scrollLeft / paso()) + d) * paso(), behavior: quieto.matches ? 'instant' : 'smooth' });
  };
  let parada = quieto.matches, encima = false, foco = false, dedo = false, vista = false, reloj = 0;
  const pausa = giro.querySelector('[data-pausa]');
  const seguir = () => {
    clearTimeout(reloj);
    giro.classList.toggle('quieta', parada);
    pausa.setAttribute('aria-label', parada ? 'Reanudar la rotación' : 'Pausar la rotación');
    if (!parada && !encima && !foco && !dedo && vista && !document.hidden) reloj = setTimeout(() => { mover(1); seguir(); }, CADA);
  };
  pausa.addEventListener('click', () => { parada = !parada; seguir(); });
  giro.querySelector('[data-ant]').addEventListener('click', () => { mover(-1); seguir(); });
  giro.querySelector('[data-sig]').addEventListener('click', () => { mover(1); seguir(); });
  tira.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { encima = true; seguir(); } });
  tira.addEventListener('pointerleave', () => { encima = false; seguir(); });
  tira.addEventListener('focusin', e => { foco = e.target.matches(':focus-visible'); seguir(); });
  tira.addEventListener('focusout', () => { foco = false; seguir(); });
  tira.addEventListener('touchstart', () => { dedo = true; seguir(); }, { passive: true });
  for (const f of ['touchend', 'touchcancel']) tira.addEventListener(f, () => { dedo = false; seguir(); }, { passive: true });
  document.addEventListener('visibilitychange', seguir);
  new IntersectionObserver(([e]) => { vista = e.isIntersecting; seguir(); }, { threshold: .4 }).observe(tira);
}

/* Fotos de las salas, la ventana y las tarjetas de las páginas interiores: con ratón, cada una lleva encima su gemela en color (assets/color y color3, mismo encuadre), que aparece al pasar por ella (portada-3.css, .gemela) */
if (matchMedia('(hover:hover) and (pointer:fine)').matches) document.querySelectorAll('.sala .foto img,.dos img,.obra>img,.retrato>.fondo,.ficha-foto img,.tira img[src*="/ar-"]').forEach(i => {
  const g = i.cloneNode(); g.src = i.getAttribute('src').replace('/v3/', '/color/').replace('/serv3/ar-', '/artistas/').replace('/serv3/', '/color3/'); g.alt = ''; g.loading = 'lazy'; g.classList.add('gemela'); i.after(g);
});

/* Servicios. Con ratón y pantalla ancha (abanico): se abre el que tiene el ratón encima o el foco.
   En táctil: el desplazamiento es el del navegador; aquí se marca la tarjeta central, flechas y arrastre con ratón */
if (document.querySelector('.pista')) {
  const pista = document.querySelector('.pista'), cartas = [...pista.children];
  const [ant, sig] = document.querySelectorAll('.mandos button');
  const suave = () => matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth';
  let activa = -1, pend = 0;
  const abanico = matchMedia('(min-width:1001px) and (hover:hover) and (pointer:fine)');
  const paso = () => cartas[1].offsetLeft - cartas[0].offsetLeft;
  const cerca = x => Math.max(0, Math.min(cartas.length - 1, Math.round(x / paso())));
  const marcar = () => {
    pend = 0;
    if (!abanico.matches) poner(cerca(pista.scrollLeft));
  };
  const poner = i => {
    if (i === activa) return;
    activa = i;
    cartas.forEach((c, k) => c.classList.toggle('on', k === i));
    ant.disabled = i === 0; sig.disabled = i === cartas.length - 1;
    mover();
  };
  const ir = (i, behavior = suave()) => pista.scrollTo({ left: Math.max(0, Math.min(cartas.length - 1, i)) * paso(), behavior });
  pista.addEventListener('scroll', () => { pend ||= requestAnimationFrame(marcar); }, { passive: true });
  ant.addEventListener('click', () => ir(activa - 1));
  sig.addEventListener('click', () => ir(activa + 1));
  // Al cambiar el ancho se conserva la tarjeta que se estaba viendo
  let ancho = 0;
  new ResizeObserver(() => { if (pista.clientWidth !== ancho) { ancho = pista.clientWidth; const i = activa < 0 ? 1 : activa; if (abanico.matches) poner(i); else { ir(i, 'instant'); marcar(); } } }).observe(pista);

  // Abanico: cada pieza tiene una apertura de 0 a 1 y entre todas suman 1. Un muelle sin rebote las lleva a su sitio
  // desde donde estén, así que se puede cambiar de idea a mitad y los huecos no se mueven. La foto acompaña al ratón
  const calma = matchMedia('(prefers-reduced-motion:reduce)');
  const piezas = cartas.map(el => ({ el, fotos: el.querySelectorAll('.caja>img'), a: 0, v: 0 }));
  let mx = 0, my = 0, px = 0, py = 0, cuadro = 0, antes = 0, medidas = null;
  const medirAbanico = () => {
    const o = cartas[0].offsetWidth, W = pista.clientWidth, g = parseFloat(getComputedStyle(pista).columnGap);
    medidas = { o, g, c: (W - o) / (cartas.length - 1) - g, r: getComputedStyle(cartas[0].querySelector('.caja')).getPropertyValue('--r') };
  };
  const pintar = () => {
    const { o, g, c, r } = medidas; let x = 0;
    for (const { el, fotos, a } of piezas) {
      const v = c + a * (o - c), corte = (o - v) / 2;
      el.style.transform = `translateX(${(x - corte).toFixed(2)}px)`;
      el.style.clipPath = `inset(0 ${corte.toFixed(2)}px round ${r})`;
      for (const f of fotos) { f.style.translate = `${(px * a).toFixed(2)}px ${(py * a).toFixed(2)}px`; f.style.scale = (1.14 - .14 * a).toFixed(4); }
      x += v + g;
    }
  };
  const paso1 = t => {
    const dt = Math.min(.032, (t - antes) / 1000 || .016); antes = t;
    let vivo = false;
    piezas.forEach((p, i) => {
      const d = (i === activa ? 1 : 0) - p.a, W = 11.5;
      if (calma.matches) { p.a += d; p.v = 0; return; }
      // muelle crítico, solución exacta: no depende de los hercios de la pantalla
      const e = Math.exp(-W * dt), k = p.v - W * d;
      p.a = p.a + d + (-d + k * dt) * e; p.v = (p.v - W * k * dt) * e;
      if (Math.abs(d) > .0004 || Math.abs(p.v) > .004) vivo = true; else { p.a = i === activa ? 1 : 0; p.v = 0; }
    });
    const s = 1 - Math.exp(-dt * 6);
    px += (mx - px) * s; py += (my - py) * s;
    if (Math.abs(mx - px) + Math.abs(my - py) > .1) vivo = true;
    pintar();
    cuadro = vivo ? requestAnimationFrame(paso1) : 0;
  };
  const mover = () => { if (abanico.matches && medidas && !cuadro) { antes = 0; cuadro = requestAnimationFrame(paso1); } };
  const montar = () => {
    if (abanico.matches) { if (activa < 0) poner(1); medirAbanico(); piezas.forEach((p, i) => { p.a = i === activa ? 1 : 0; p.v = 0; }); pintar(); return; }
    cancelAnimationFrame(cuadro); cuadro = 0; medidas = null;
    piezas.forEach(({ el, fotos }) => { el.style.transform = el.style.clipPath = ''; fotos.forEach(f => { f.style.translate = f.style.scale = ''; }); });
  };
  new ResizeObserver(montar).observe(pista);
  abanico.addEventListener('change', () => { montar(); if (!abanico.matches) ir(activa, 'instant'); });
  pista.addEventListener('pointermove', e => {
    if (!abanico.matches || e.pointerType === 'touch') return;
    const c = e.target.closest('.carta');
    if (c) poner(cartas.indexOf(c));
    if (calma.matches) return;
    const r = pista.getBoundingClientRect();
    mx = (.5 - (e.clientX - r.left) / r.width) * 44; my = (.5 - (e.clientY - r.top) / r.height) * 20;
    mover();
  });
  pista.addEventListener('pointerleave', () => { mx = my = 0; if (!calma.matches) mover(); });
  pista.addEventListener('focusin', e => { if (abanico.matches && e.target.matches(':focus-visible')) poner(cartas.indexOf(e.target.closest('.carta'))); });

  // Arrastre con ratón: 1:1 mientras se arrastra; al soltar, va donde apuntaba el impulso
  let x0 = null, s0 = 0, movido = false, hist = [];
  pista.addEventListener('pointerdown', e => {
    if (abanico.matches || e.pointerType !== 'mouse' || e.button) return;
    x0 = e.clientX; s0 = pista.scrollLeft; movido = false; hist = [[e.timeStamp, e.clientX]];
  });
  addEventListener('pointermove', e => {
    if (x0 === null) return;
    if (!movido && Math.abs(e.clientX - x0) < 8) return;
    if (!movido) { movido = true; pista.classList.add('arrastra'); }
    pista.scrollLeft = s0 - (e.clientX - x0);
    hist.push([e.timeStamp, e.clientX]); if (hist.length > 6) hist.shift();
  });
  const soltar = e => {
    if (x0 === null) return;
    x0 = null;
    if (!movido) return;
    const [t, x] = hist[0], v = e.timeStamp - t < 160 ? (e.clientX - x) / Math.max(1, e.timeStamp - t) : 0;
    const destino = cerca(pista.scrollLeft - v * 220);
    ir(destino);
    // el enganche vuelve cuando ha llegado; si se quita antes, el navegador da un salto
    const fin = () => { if (x0 === null) pista.classList.remove('arrastra'); };
    'onscrollend' in window ? pista.addEventListener('scrollend', fin, { once: true }) : setTimeout(fin, 700);
    setTimeout(fin, 900);
  };
  addEventListener('pointerup', soltar); addEventListener('pointercancel', soltar);
  pista.addEventListener('click', e => {
    const i = cartas.indexOf(e.target.closest('.carta'));
    if (movido) { e.preventDefault(); movido = false; return; }
    // Un clic en una tarjeta lateral la trae al centro; en la central, abre el servicio. Con teclado, siempre abre
    if (e.detail && i >= 0 && i !== activa) { e.preventDefault(); abanico.matches ? poner(i) : ir(i); }
  });
}
