/* Zona de eventos y alquiler · Roller Group
   - Medición: todo pasa por medir(), que deja el evento en dataLayer y, si GA4 está
     cargado (solo con consentimiento, como ya hace rollergroup.es), lo manda con gtag.
   - Formularios: rellena los campos ocultos (UTM, página y sala de origen), marca el
     espacio si se llega desde una página de sala, valida y envía.
   - PROTOTIPO: fuera de rollergroup.es no se envía nada; se va directo a la página de gracias. */
{
  const EN_WEB = /(^|\.)rollergroup\.es$/.test(location.hostname);
  const ENDPOINT = '/api/contacto'; // o /api/solicitudes: lo decide Contre (campo «tipo» = promotora | empresa)

  const ss = {
    get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  };

  function medir(evento, datos) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(Object.assign({ event: evento }, datos || {}));
    if (typeof window.gtag === 'function') window.gtag('event', evento, datos || {});
    // Meta (fbq) y LinkedIn (lintrk) se añaden aquí, bajo el mismo permiso, cuando estén instalados.
  }

  function aviso(texto) {
    const d = document.createElement('div');
    d.className = 'aviso'; d.setAttribute('role', 'status'); d.textContent = texto;
    document.body.appendChild(d);
    // Sale con un fundido hacia abajo y se quita cuando termina (o a los 400 ms, por si no hay transición)
    setTimeout(() => {
      d.classList.add('fuera');
      d.addEventListener('transitionend', () => d.remove(), { once: true });
      setTimeout(() => d.remove(), 400);
    }, 3200);
  }

  // UTM de la primera página de la visita, guardadas para toda la sesión
  const q = new URLSearchParams(location.search);
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(k => {
    if (q.get(k)) ss.set(k, q.get(k));
  });
  if (q.get('sala')) ss.set('sala_origen', q.get('sala'));

  // Elección de puerta
  const dlg = document.querySelector('dialog.elegir');
  document.querySelectorAll('[data-elegir]').forEach(b => b.addEventListener('click', e => {
    if (!dlg || typeof dlg.showModal !== 'function') return;
    e.preventDefault(); dlg.showModal();
  }));
  if (dlg) {
    dlg.querySelector('.cerrar').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  }

  // Clics que se miden
  document.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a) return;
    if (a.dataset.puerta) {
      medir('clic_puerta', { puerta: a.dataset.puerta, pagina: document.body.dataset.pagina });
      if (a.dataset.sala) ss.set('sala_origen', a.dataset.sala);
    }
    if (a.dataset.descarga) {
      medir('file_download', { archivo: a.dataset.descarga, sala: a.dataset.sala || '' });
      if (!EN_WEB) { e.preventDefault(); aviso('Aquí se descargará el PDF cuando esté subido al panel.'); }
    }
    if (a.href && a.href.startsWith('mailto:')) medir('clic_email', { pagina: document.body.dataset.pagina });
  });

  // Formularios
  document.querySelectorAll('form.solicitud').forEach(f => {
    const tipo = f.dataset.tipo;
    const oculto = (n, v) => { const i = f.querySelector(`[name="${n}"]`); if (i) i.value = v || ''; };
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(k => oculto(k, ss.get(k)));
    oculto('pagina_origen', document.referrer || location.href);
    const sala = q.get('sala') || ss.get('sala_origen') || '';
    oculto('sala_origen', sala);
    const esp = f.querySelector('[name="espacio"]');
    if (esp && sala && [...esp.options].some(o => o.value === sala)) esp.value = sala;

    let empezado = false;
    f.addEventListener('input', () => {
      if (!empezado) { empezado = true; medir('form_start', { tipo }); }
    });

    f.addEventListener('submit', async e => {
      e.preventDefault();
      let primero = null;
      f.querySelectorAll('.campo').forEach(c => {
        const el = c.querySelector('input,select,textarea');
        const err = c.querySelector('.error');
        if (!el || !err) return;
        const ok = el.checkValidity();
        c.classList.toggle('mal', !ok);
        err.textContent = ok ? '' : (el.validity.typeMismatch ? 'Revisa el formato.' : 'Este campo hace falta.');
        if (!ok && !primero) primero = el;
      });
      const acepto = f.querySelector('[name="consentimiento"]');
      if (!acepto.checked && !primero) { primero = acepto; aviso('Falta aceptar la política de privacidad.'); }
      if (primero) { primero.focus(); return; }
      if (f.querySelector('[name="web"]').value) return; // campo trampa: un robot lo ha rellenado

      const datos = Object.fromEntries(new FormData(f));
      datos.tipo = tipo;
      datos.necesidades = [...f.querySelectorAll('[name="necesidades"]:checked')].map(i => i.value).join(', ');
      const boton = f.querySelector('button[type=submit]');
      boton.disabled = true; boton.textContent = 'Enviando…';

      if (EN_WEB) {
        try {
          const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) });
          if (!r.ok) throw new Error(r.status);
        } catch (err) {
          boton.disabled = false; boton.textContent = 'Enviar solicitud';
          aviso('No se ha podido enviar. Escríbenos a eventos@rollergroup.es');
          return;
        }
      }
      ss.set('lead', JSON.stringify({ tipo, sala: datos.sala_origen || datos.espacio || '', detalle: datos.genero || datos.tipo_evento || '' }));
      location.href = f.dataset.gracias;
    });
  });

  // Páginas de gracias: conversión principal
  if (document.body.dataset.pagina && document.body.dataset.pagina.startsWith('gracias')) {
    let l = {};
    try { l = JSON.parse(ss.get('lead') || '{}'); } catch (e) {}
    medir('generate_lead', { tipo: l.tipo || document.body.dataset.tipo, sala_origen: l.sala || '', detalle: l.detalle || '' });
  }

  // Fotos reales de rollergroup.es: si no cargan (prototipo), se queda un hueco con su nombre
  document.querySelectorAll('img[data-hueco]').forEach(im => {
    const poner = () => {
      if (im.dataset.reserva && im.src.indexOf(im.dataset.reserva) < 0) { im.src = im.dataset.reserva; return; }
      const d = document.createElement('div');
      d.className = im.className + ' hueco'; d.textContent = im.dataset.hueco;
      im.replaceWith(d);
    };
    if (im.complete && !im.naturalWidth) poner(); else im.addEventListener('error', poner);
  });

  // «Qué hacemos»: tarjetas que se abren hasta llenar la sección, con pase automático
  document.querySelectorAll('.abre').forEach(z => {
    const fotos = [...z.querySelectorAll('.abre-foto')], cartas = [...z.querySelectorAll('.abre-carta')];
    const textos = [...z.querySelectorAll('.abre-item')], num = z.querySelector('.abre-num');
    const pausa = z.querySelector('[data-pausa]'), nav = z.querySelector('.abre-nav');
    const n = fotos.length, reducido = matchMedia('(prefers-reduced-motion: reduce)');
    const ABRIR = 900, ESPERA = 6000; // ms: lo que tarda en abrirse y lo que se queda cada servicio
    let act = 0, alto = n, fin = 0, detras = new Set(); // detras: fotos ya abiertas que siguen debajo de la nueva
    z.classList.add('viva');

    // Coloca una tarjeta en su puesto de la cola (0 = abierta, a toda la sección)
    const poner = (i, puesto) => {
      const W = z.clientWidth, H = z.clientHeight, e = getComputedStyle(z), v = k => parseFloat(e.getPropertyValue(k));
      const w = v('--cw'), h = v('--ch'), g = v('--cg'), movil = innerWidth <= 860;
      const margen = parseFloat(getComputedStyle(z.querySelector('.wrap')).paddingLeft);
      const x0 = movil ? margen : Math.round(W * .54), y = H - h - (movil ? 92 : 124);
      nav.style.setProperty('--nx', x0 + 'px');
      const x = x0 + Math.max(puesto - 1, 0) * (w + g), f = fotos[i].style, s = puesto ? Math.max(w / W, h / H) : 1;
      const r = puesto ? [y, W - x - w, H - y - h, x] : [0, 0, 0, 0];
      ['--it', '--ir', '--ib', '--il'].forEach((k, q) => f.setProperty(k, r[q] + 'px'));
      f.setProperty('--fx', (puesto ? x + (w - W * s) / 2 : 0) + 'px');
      f.setProperty('--fy', (puesto ? y + (h - H * s) / 2 : 0) + 'px');
      f.setProperty('--fs', s);
      cartas[i].style.setProperty('--cx', x + 'px'); cartas[i].style.setProperty('--cy', y + 'px');
    };
    const puestoDe = i => (i - act + n) % n;
    // Cambia algo sin que se vea el movimiento
    const sinMover = (is, hacer) => {
      const els = is.flatMap(i => [fotos[i], cartas[i]]);
      els.forEach(el => el.classList.add('quieta')); hacer(); void z.offsetWidth;
      els.forEach(el => el.classList.remove('quieta'));
    };
    const asentar = () => {
      const is = [...detras]; detras.clear();
      sinMover(is, () => is.forEach(i => { poner(i, puestoDe(i)); fotos[i].classList.remove('on'); fotos[i].classList.add('fuera'); cartas[i].classList.add('fuera'); }));
      fotos.forEach((f, i) => { f.style.zIndex = i === act ? 0 : 1000; f.classList.remove('fuera'); cartas[i].classList.remove('fuera'); });
      alto = 1;
    };
    const marcar = () => {
      [cartas, textos].forEach(l => l.forEach((el, i) => el.classList.toggle('on', i === act)));
      fotos.forEach((f, i) => f.classList.toggle('on', i === act || detras.has(i))); // las de debajo siguen oscurecidas
      textos.forEach((t, i) => { t.inert = i !== act; });
      num.textContent = (act + 1) + ' / ' + n;
    };
    const ir = (i, atras) => {
      if (i === act) return;
      const antes = act, saltadas = [];
      cartas[antes].classList.add('fuera'); // su rótulo vuelve cuando la foto llega a la cola
      if (atras) {
        // La anterior ya está abierta debajo y la actual se encoge hasta la cola
        if (!detras.delete(i)) sinMover([i], () => { act = i; poner(i, 0); fotos[i].classList.add('on'); fotos[i].style.zIndex = -1; });
      } else {
        // Si la elegida aún no había vuelto a la cola, vuelve antes de abrirse
        if (detras.delete(i)) sinMover([i], () => poner(i, puestoDe(i)));
        for (let k = puestoDe(i) - 1; k > 0; k--) saltadas.push((act + k) % n);
        detras.add(antes); fotos[i].style.zIndex = ++alto;
        saltadas.forEach(k => { fotos[k].classList.add('fuera'); cartas[k].classList.add('fuera'); detras.add(k); });
      }
      act = i; marcar();
      fotos.forEach((f, k) => { if (!detras.has(k)) poner(k, puestoDe(k)); });
      clearTimeout(fin); fin = setTimeout(asentar, reducido.matches ? 220 : ABRIR + 40);
      contar();
    };

    // Pase automático: la línea se llena y pasa a la siguiente. Se detiene con el botón, con el
    // ratón o el foco encima de tarjetas y textos, fuera de pantalla y con movimiento reducido.
    const linea = z.querySelector('.abre-linea i');
    let reloj = null, parado = reducido.matches, encima = false, foco = false, visto = false;
    const correr = () => {
      z.classList.toggle('parada', parado);
      pausa.setAttribute('aria-label', parado ? 'Reanudar el pase automático' : 'Pausar el pase automático');
      if (reloj) (parado || encima || foco || !visto) ? reloj.pause() : reloj.play();
    };
    const contar = () => {
      if (reloj) { reloj.onfinish = null; reloj.cancel(); }
      reloj = linea.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: ESPERA, fill: 'both' });
      reloj.onfinish = () => ir((act + 1) % n);
      correr();
    };
    pausa.addEventListener('click', () => { parado = !parado; correr(); });
    z.querySelectorAll('.abre-carta,.abre-item').forEach(el => {
      el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { encima = true; correr(); } });
      el.addEventListener('pointerleave', () => { encima = false; correr(); });
    });
    z.addEventListener('focusin', e => { foco = e.target !== pausa && e.target.matches(':focus-visible'); correr(); });
    z.addEventListener('focusout', () => { foco = false; correr(); });
    new IntersectionObserver(([e]) => { visto = e.isIntersecting; correr(); }, { threshold: .35 }).observe(z);

    const sig = () => ir((act + 1) % n), ant = () => ir((act - 1 + n) % n, true);
    cartas.forEach((c, i) => c.addEventListener('click', () => { encima = false; ir(i); }));
    z.querySelector('[data-sig]').addEventListener('click', sig);
    z.querySelector('[data-ant]').addEventListener('click', ant);
    z.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); sig(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); ant(); }
    });
    let t0 = null;
    z.addEventListener('touchstart', e => { t0 = e.touches[0]; }, { passive: true });
    z.addEventListener('touchend', e => {
      if (!t0) return;
      const dx = e.changedTouches[0].clientX - t0.clientX, dy = e.changedTouches[0].clientY - t0.clientY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) dx < 0 ? sig() : ant();
      t0 = null;
    });

    const todas = fotos.map((_, i) => i);
    const recolocar = () => { clearTimeout(fin); detras.clear(); sinMover(todas, () => todas.forEach(i => poner(i, puestoDe(i)))); asentar(); };
    marcar(); recolocar(); contar();
    new ResizeObserver(recolocar).observe(z);
  });

  // Carrusel de artistas
  document.querySelectorAll('.carrusel').forEach(c => {
    const cartas = [...c.querySelectorAll('.art')];
    const cuenta = c.querySelector('.carr-nav span');
    const n = cartas.length;
    let act = Math.floor(n / 2);
    const pintar = () => {
      cartas.forEach((el, i) => {
        let d = i - act;
        if (d > n / 2) d -= n;
        if (d < -n / 2) d += n;
        const ad = Math.abs(d);
        // Separación: media tarjeta de cada lado, según su escala, más un hueco
        const w = el.offsetWidth, esc = k => 1 - Math.min(k, 3) * .15;
        let x = 0;
        for (let k = 1; k <= ad; k++) x += w * esc(k - 1) / 2 + w * esc(k) / 2 + w * .06;
        el.style.setProperty('--x', (d < 0 ? -x : x) + 'px');
        el.style.setProperty('--d', d);
        el.style.setProperty('--ad', Math.min(ad, 3));
        el.hidden = ad > 3;
        el.classList.toggle('on', d === 0);
        el.setAttribute('aria-current', d === 0 ? 'true' : 'false');
      });
      if (cuenta) cuenta.textContent = (act + 1) + ' / ' + n;
    };
    const ir = i => { act = (i + n) % n; pintar(); };
    cartas.forEach((el, i) => {
      // Cambia solo si el ratón se queda un momento en la tarjeta, para que no salte al pasar por encima
      let espera;
      el.addEventListener('mouseenter', () => {
        if (!matchMedia('(hover: hover)').matches) return;
        clearTimeout(espera);
        espera = setTimeout(() => ir(i), 220);
      });
      el.addEventListener('mouseleave', () => clearTimeout(espera));
      el.addEventListener('click', () => ir(i));
    });
    c.querySelector('[data-ant]').addEventListener('click', () => ir(act - 1));
    c.querySelector('[data-sig]').addEventListener('click', () => ir(act + 1));
    c.querySelector('.carr-pista').addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); ir(act - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); ir(act + 1); }
    });
    // Deslizar con el dedo en el móvil
    let x0 = null;
    c.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    c.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) ir(act + (dx < 0 ? 1 : -1));
      x0 = null;
    });
    pintar();
    addEventListener('resize', pintar);
  });

  // Portada: el menú marca en qué sección estás mientras haces scroll
  if (document.body.dataset.pagina === 'portada') {
    const enlaces = [...document.querySelectorAll('.cab-izq a')];
    const porHash = h => enlaces.find(a => (a.getAttribute('href') || '').endsWith(h));
    const inicio = enlaces.find(a => a.getAttribute('href') === 'index.html');
    // sección → enlace del menú (las que no tienen enlace propio mantienen el anterior)
    // «Organizamos tu evento» y «Qué hacemos» cuentan como la misma sección: Servicios
    const mapa = [['main > section:first-child', inicio], ['#puertas', porHash('#puertas')],
                  ['#servicios', porHash('#puertas')], ['#espacios', porHash('#espacios')], ['#nosotros', porHash('#nosotros')]];
    const secciones = mapa.map(([sel, a]) => [document.querySelector(sel), a]).filter(([el, a]) => el && a);
    let actual = null, pendiente = false;
    const marcar = () => {
      pendiente = false;
      const linea = innerHeight * 0.35;
      let elegido = secciones[0][1];
      for (const [el, a] of secciones) if (el.getBoundingClientRect().top <= linea) elegido = a;
      if (elegido === actual) return;
      actual = elegido;
      enlaces.forEach(a => a === elegido ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    };
    addEventListener('scroll', () => { if (!pendiente) { pendiente = true; requestAnimationFrame(marcar); } }, { passive: true });
    marcar();
  }
}
