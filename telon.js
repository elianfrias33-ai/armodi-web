/* Telón de tubos y borlas: la invitación a diseñar. */
(function () {
  "use strict";
  const C = window.ARMODI, M = window.Motor, quieto = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const tl = document.querySelector("#telon"), puerta = document.querySelector(".puerta-a"), tx = tl.getContext("2d"), TONOS = ["cibao", "jakono", "jolu"];
  let tubos = [], tono = "cibao", t0 = 0, vivo = false, dprT = 1, anchoPrev = 0;
  function sprite(i, w, h, L, pal) {
    const r = M.rng(i * 131 + pal.length * 17 + pal[2].length), m = w * .3, c = M.lienzo((w + 2 * m) * dprT, (h + L + 8) * dprT), x = c.getContext("2d"); x.scale(dprT, dprT);
    const bl = []; let a = 0, prev = -1; while (a < 1) { const b = Math.min(1, a + (.7 + r() * 1.5) * w / h); let k; do k = Math.floor(r() * pal.length); while (k === prev); prev = k; bl.push({ a, b: 1 - b < .06 ? 1 : b, color: M.hex(pal[k]) }); a = bl[bl.length - 1].b; }
    const bd = []; bl.forEach(b => { bd.push({ ...b, mat: "hilaza" }); bd.push({ a: Math.max(b.a, b.b - .2 * w / h), b: b.b, color: M.hex("arena"), mat: "yute" }); });
    M.borla(x, m + w / 2, h, w * .86, L, M.hex("arena"), M.hex(pal[2]), i + 2); M.tubo(x, m, 0, w, h, bd, Math.max(3, w * .062));
    return { c, m };
  }
  /* Los tubos se dibujan de uno en uno y solo cuando nadie está deslizando, para no trabar el scroll */
  let guardados = {}, cola = [], reloj = 0, ultimo = 0;
  addEventListener("scroll", () => { ultimo = performance.now(); }, { passive: true });
  const hecho = k => (guardados[k] || []).filter(Boolean).length === tubos.length;
  function preparar() { clearTimeout(reloj); if (cola.length) reloj = setTimeout(paso, 24); }
  function paso() {
    if (!cola.length) return;
    const falta = !hecho(tono) && puerta.getBoundingClientRect().top < innerHeight * .9;
    if (!falta && performance.now() - ultimo < 260) { reloj = setTimeout(paso, 160); return; }
    const [k, q] = cola.shift(); (guardados[k] = guardados[k] || [])[q.i] = sprite(q.i, q.w * .94, q.h, q.L, C.paletas[k].c);
    if (k === tono) { q.s = guardados[k][q.i]; mover(); }
    preparar();
  }
  function armarTelon() {
    const W = tl.clientWidth, H = tl.clientHeight; if (!W) return; anchoPrev = W;
    dprT = Math.min(2, devicePixelRatio || 1); tl.width = W * dprT; tl.height = H * dprT;
    const n = Math.max(8, Math.round(W / Math.min(92, Math.max(44, W / 17)))), w = W / n;
    tubos = Array.from({ length: n }, (_, i) => {
      const u = i / (n - 1), L = Math.min(w * 1.75, H * .3), alto = (H - L - 26) * (.6 + .4 * Math.abs(Math.sin(u * 4.1 + .5)) - (i % 2) * .05);
      return { i, x: i * w, w, h: alto, L, a: 0, v: 0, s: null, s2: null, t: 0 };
    });
    guardados = {}; cola = TONOS.flatMap(k => tubos.map(q => [k, q])); preparar();
  }
  function cuadroTelon(t) {
    const W = tl.clientWidth, H = tl.clientHeight; let activo = false; tx.setTransform(dprT, 0, 0, dprT, 0, 0); tx.clearRect(0, 0, W, H);
    for (const q of tubos) {
      if (!q.s) continue;
      let k = quieto ? 1 : Math.min(1, Math.max(0, (t - t0 - q.i * 34) / 900)); if (k < 1) activo = true; k = 1 - Math.pow(1 - k, 4);
      q.v += -q.a * .035; q.v *= .94; q.a += q.v; if (Math.abs(q.a) + Math.abs(q.v) > .0004) activo = true; else q.a = q.v = 0;
      const y = -(q.h + q.L + 20) * (1 - k);
      const pon = (s, al, desde) => { tx.globalAlpha = al; const c = s.c, hh = c.height * desde; if (hh > 0) tx.drawImage(c, 0, 0, c.width, hh, -q.w * .47 - s.m, 0, c.width / dprT, hh / dprT); tx.globalAlpha = 1; };
      tx.save(); tx.translate(q.x + q.w / 2, y); tx.rotate(q.a);
      const sm = tx.createLinearGradient(0, 0, 0, q.h); sm.addColorStop(0, "rgba(0,0,0,.55)"); sm.addColorStop(1, "rgba(0,0,0,.4)"); tx.fillStyle = sm; tx.fillRect(-q.w * .47 + 7, 0, q.w * .94, q.h + 7);
      pon(q.s, 1, 1);
      if (q.s2) { let c = quieto ? 1 : Math.min(1, Math.max(0, (t - q.t) / 520)); c = 1 - Math.pow(1 - c, 3); pon(q.s2, 1, c); if (c >= 1) { q.s = q.s2; q.s2 = null; } activo = true; }
      tx.restore();
    }
    if (activo && visible) requestAnimationFrame(cuadroTelon); else vivo = false;
  }
  const mover = () => { if (!vivo) { vivo = true; requestAnimationFrame(cuadroTelon); } };
  function cambiarTono(k) { if (!hecho(k) || performance.now() - ultimo < 400) return false; tono = k; const now = performance.now(); tubos.forEach(q => { if (q.s2) q.s = q.s2; q.s2 = guardados[k][q.i]; q.t = now + q.i * 36; }); mover(); return true; }
  let ux = null;
  if (!quieto) puerta.addEventListener("pointermove", ev => { const x = ev.clientX, d = ux === null ? 0 : x - ux; ux = x; tubos.forEach(q => { if (Math.abs(q.x + q.w / 2 - x) < q.w) q.v -= Math.max(-.012, Math.min(.012, d * .0009)); }); mover(); });
  // Ya está colgado al llegar; mientras se ve, va cambiando de paleta.
  let visible = false, cayo = false, n = 0;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) mover(); }, { rootMargin: "100px" }).observe(puerta);
  setTimeout(() => { cayo = true; t0 = -1e6; armarTelon(); }, 900);
  if (!quieto) setInterval(() => { if (visible && !document.hidden) if (cambiarTono(TONOS[(n + 1) % TONOS.length])) n++; }, 4200);
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (cayo && tl.clientWidth !== anchoPrev) { armarTelon(); mover(); } }, 150); });
})();
