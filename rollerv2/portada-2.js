/* Qué hacemos: al elegir un círculo, una luz sale del anterior, recorre la estela encendiendo los que
   cruza y, al llegar, la escena nueva se abre desde él. Se puede cambiar de idea a mitad de camino. */
let encender = () => {}; // la define la estela, más abajo
{
  const zona = document.querySelector('.hace'), escena = zona.querySelector('.hace-escena'), tira = zona.querySelector('.hace-tira');
  const cuentas = [...tira.querySelectorAll('button')], textos = [...zona.querySelectorAll('.hace-item')];
  const quieto = matchMedia('(prefers-reduced-motion:reduce)');
  let actual = 0, espera, llegada, x0 = 0, y0 = 0;

  // La foto nueva se pone encima de lo que haya; al terminar se retiran las de debajo
  const abrir = i => {
    const f = cuentas[i].querySelector('img').cloneNode();
    f.className = 'hace-foto'; f.loading = 'eager'; f.decoding = 'sync';
    escena.append(f);
    const e = escena.getBoundingClientRect(), c = cuentas[i].querySelector('i').getBoundingClientRect();
    const x = c.left + c.width / 2 - e.left, y = c.top + c.height / 2 - e.top, r = Math.hypot(Math.max(x, e.width - x), Math.max(y, e.height - y));
    const pasos = quieto.matches ? { opacity: [0, 1] }
      : { clipPath: [`circle(${c.width / 2}px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`], transform: ['scale(1.08)', 'none'] };
    f.animate(pasos, { duration: quieto.matches ? 200 : 950, easing: 'cubic-bezier(.45,.05,.2,1)' }).onfinish = () => {
      while (f.previousElementSibling) f.previousElementSibling.remove();
    };
    textos.forEach((t, k) => t.classList.toggle('on', k === i));
  };

  const ver = i => {
    clearTimeout(espera);
    if (i === actual) return;
    clearTimeout(llegada);
    const de = actual, n = Math.abs(i - de), viaje = quieto.matches ? 0 : Math.min(320 + 70 * (n - 1), 600);
    actual = i;
    tira.style.setProperty('--viaje', viaje * .8 + 'ms');
    cuentas.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    if (viaje) {
      encender(de, i, viaje);
      for (let k = 1; k < n; k++) cuentas[de + k * Math.sign(i - de)].querySelector('i').animate(
        { boxShadow: ['0 0 0 2px #ff3247', '0 0 0 3px #fff,0 0 26px 3px rgba(255,50,71,.75)', '0 0 0 2px #ff3247'] }, { duration: 420, delay: Math.max(0, viaje * k / n - 120) });
    }
    llegada = setTimeout(abrir, viaje * .7, i);
  };

  cuentas.forEach((b, i) => {
    // un respiro antes de cambiar, para que cruzar la fila con el ratón no dispare todas
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { clearTimeout(espera); espera = setTimeout(ver, 90, i); } });
    b.addEventListener('pointerleave', () => clearTimeout(espera));
    b.addEventListener('focus', () => ver(i));
    b.addEventListener('click', () => ver(i));
  });
  zona.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  zona.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 50 && Math.abs(dx) > 2 * Math.abs(dy)) ver((actual + (dx < 0 ? 1 : 6)) % 7);
  }, { passive: true });
}

/* Cartel de artistas: al pasar el ratón, enfocar o tocar un nombre, se ve su foto */
{
  const nombres = [...document.querySelectorAll('.cartel button')], fotos = [...document.querySelectorAll('.cartel-fotos img')];
  const ver = i => {
    nombres.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    fotos.forEach((f, k) => f.classList.toggle('on', k === i));
  };
  nombres.forEach((b, i) => {
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') ver(i); });
    b.addEventListener('focus', () => ver(i));
    b.addEventListener('click', () => ver(i));
  });
}

/* Estela roja: una sola línea de luz que recorre la portada por detrás de las secciones.
   Pasa por puntos fijados respecto a cada una y se recalcula cuando cambia el tamaño. */
{
  const main = document.querySelector('main'), svg = main.querySelector('.estela');
  // [selector, posición vertical dentro de la sección (0-1), posición horizontal (0-1)]
  // y, si hace falta, otra horizontal para móvil. Sin horizontal, pasa por el centro del elemento.
  // Va por los huecos: nunca por detrás de un texto.
  const PASO = [['.puertas', .5, 1.06], ['.puertas', .97, .85], ['.hace-escena', .1, .62, .8], ['.hace-escena', .45, -.1],
    ...[1, 2, 3, 4, 5, 6, 7].map(n => [`.hace-tira button:nth-child(${n}) i`, .5]), ['.hace-tira', .75, 1.06], ['.abre-intro', .55, .93, 1.08],
    ['.sala', .08, .95, 1.04], ['.sala', .4, .6], ['.sala', .68, 1.06], ['.lado', .1, 1.05], ['.lado', .5, .7, .98], ['.lado', .9, .93, 1.06], ['.cartel', .045, .5], ['.cartel', .1, -.06],
    ['.cartel', .9, -.06], ['.cartel', .965, .35], ['.cierre', .04, .74], ['.cierre', .4, 1.08]];
  const CUENTA = PASO.findIndex(([s]) => s.startsWith('.hace-tira button'));
  svg.innerHTML = '<g></g><g></g>';
  const [fija, chispa] = svg.children;
  let puntos = [], tramos = []; // tramos[i] une puntos[i] con puntos[i + 1]
  const trazar = () => {
    const W = main.clientWidth, movil = W <= 860, y0 = main.getBoundingClientRect().top;
    const p = puntos = PASO.map(([s, v, u, m]) => { const r = main.querySelector(s).getBoundingClientRect(); return [u === undefined ? r.left + r.width / 2 : (movil && m || u) * W, r.top - y0 + v * r.height]; });
    tramos = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
      tramos.push('C' + [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(n => n.toFixed(1)));
    }
    const d = 'M' + p[0] + tramos.join('');
    // El resplandor son trazos cada vez más finos y opacos: un filtro de desenfoque a esta altura iría lento
    fija.innerHTML = [[46, .025], [30, .04], [18, .07], [9, .16], [4, .5], [1.6, 1]].map(([w, o]) => `<path d="${d}" stroke-width="${w}" stroke-opacity="${o}"${w < 2 ? ' style="stroke:#ffc2c8"' : ''}/>`).join('');
  };
  // Destello que va del círculo «de» al «a» siguiendo la curva exacta de la estela
  encender = (de, a, ms) => {
    const i = CUENTA + Math.min(de, a), f = CUENTA + Math.max(de, a), d = 'M' + puntos[i] + tramos.slice(i, f).join('');
    chispa.innerHTML = [[22, .22], [11, .5], [4.5, 1]].map(([w, o]) => `<path d="${d}" pathLength="100" stroke-width="${w}" stroke-opacity="${o}" stroke-dasharray="34 300" stroke-dashoffset="40"${w < 5 ? ' style="stroke:#fff"' : ''}/>`).join('');
    const va = a > de ? [40, -106] : [-106, 40];
    for (const t of chispa.children) t.animate({ strokeDashoffset: va }, { duration: ms, easing: 'cubic-bezier(.4,0,.5,1)' });
    chispa.lastChild.getAnimations()[0].onfinish = () => { chispa.innerHTML = ''; };
  };
  new ResizeObserver(trazar).observe(main);
}
