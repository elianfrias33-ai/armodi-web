/* Motor de dibujo: tubos envueltos en fibra, borlas, marcos y pared. */
(function () {
  "use strict";
  const C = window.ARMODI, TAU = Math.PI * 2;
  const hex = k => (C.colores[k] || C.colores.crudo)[1];

  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function lienzo(w, h) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
  function mezcla(h, f) { // f<0 oscurece, f>0 aclara
    const n = parseInt(h.slice(1), 16), t = f < 0 ? 0 : 255, p = Math.abs(f);
    return "rgb(" + [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round((t - v) * p + v)).join(",") + ")";
  }

  /* ---- Texturas de hilo: una por material y grosor ---- */
  const cache = {};
  function textura(tipo, paso) {
    paso = Math.max(2, Math.round(paso));
    const k = tipo + paso; if (cache[k]) return cache[k];
    const r = rng(tipo === "yute" ? 91 : 17), W = 128, filas = 32, c = lienzo(W, paso * filas), x = c.getContext("2d");
    for (let i = 0; i < filas; i++) {
      const y = i * paso, v = r();
      if (tipo === "yute") {
        x.fillStyle = `rgba(40,22,8,${.1 + v * .26})`; x.fillRect(0, y, W, paso);
        x.fillStyle = "rgba(25,14,5,.42)"; x.fillRect(0, y + paso - 1, W, 1);
        for (let j = 0; j < 26; j++) {
          x.fillStyle = r() > .5 ? `rgba(255,238,205,${r() * .34})` : `rgba(45,25,8,${r() * .34})`;
          x.fillRect(r() * W, y + r() * paso, 3 + r() * 14, 1);
        }
      } else {
        x.fillStyle = `rgba(0,0,0,${v * .07})`; x.fillRect(0, y, W, paso);
        x.fillStyle = "rgba(255,255,255,.17)"; x.fillRect(0, y, W, Math.max(1, paso * .3));
        x.fillStyle = "rgba(20,12,6,.27)"; x.fillRect(0, y + paso - 1, W, 1);
      }
    }
    return (cache[k] = c);
  }

  /* ---- Tubo: bloques = [{a,b,color,mat}] con a..b en 0..1 ---- */
  function tubo(x, X, Y, w, h, bloques, paso) {
    const comba = w * .07;
    x.save();
    for (const b of bloques) {
      const y0 = Y + b.a * h, y1 = Y + b.b * h, saliente = b.mat === "yute" ? w * .012 : 0;
      x.save(); x.beginPath();
      x.moveTo(X - saliente, y0); x.quadraticCurveTo(X + w / 2, y0 + comba, X + w + saliente, y0);
      x.lineTo(X + w + saliente, y1); x.quadraticCurveTo(X + w / 2, y1 + comba, X - saliente, y1); x.closePath();
      x.fillStyle = b.color; x.fill(); x.clip();
      const p = x.createPattern(textura(b.mat, paso), "repeat");
      x.translate(X, y0); x.fillStyle = p; x.fillRect(-2, -2, w + 4, y1 - y0 + comba + 4);
      x.fillStyle = "rgba(20,10,4,.28)"; x.fillRect(-2, 0, w + 4, Math.max(1, paso * .35));
      x.restore();
    }
    const g = x.createLinearGradient(X, 0, X + w, 0);
    g.addColorStop(0, "rgba(18,10,5,.62)"); g.addColorStop(.16, "rgba(18,10,5,.2)");
    g.addColorStop(.36, "rgba(255,248,235,.2)"); g.addColorStop(.52, "rgba(255,248,235,.04)");
    g.addColorStop(.8, "rgba(18,10,5,.26)"); g.addColorStop(1, "rgba(18,10,5,.68)");
    x.fillStyle = g; x.beginPath();
    x.moveTo(X - 1, Y); x.quadraticCurveTo(X + w / 2, Y + comba, X + w + 1, Y);
    x.lineTo(X + w + 1, Y + h); x.quadraticCurveTo(X + w / 2, Y + h + comba, X - 1, Y + h); x.fill();
    x.restore();
  }

  /* ---- Borla: cuelga desde (cx, y), alto total L ---- */
  function borla(x, cx, y, w, L, color, faja, semilla) {
    const r = rng(semilla || 5), cab = w * .3, hc = Math.min(L * .3, w * .85), yf = y + L * .05, base = y + L, ancho = w * .5;
    x.save();
    x.strokeStyle = mezcla(color, -.3); x.lineWidth = Math.max(1, w * .07);
    x.beginPath(); x.moveTo(cx, y - 1); x.lineTo(cx, yf + 2); x.stroke();
    // falda
    const yc = yf + hc;
    x.beginPath(); x.moveTo(cx - cab * .78, yc);
    x.bezierCurveTo(cx - cab, yc + L * .12, cx - ancho, base - L * .3, cx - ancho, base);
    for (let i = 0; i <= 10; i++) x.lineTo(cx - ancho + ancho * 2 * i / 10, base + (r() - .5) * L * .035);
    x.bezierCurveTo(cx + ancho, base - L * .3, cx + cab, yc + L * .12, cx + cab * .78, yc); x.closePath();
    let g = x.createLinearGradient(cx - ancho, 0, cx + ancho, 0);
    g.addColorStop(0, mezcla(color, -.42)); g.addColorStop(.35, mezcla(color, .1)); g.addColorStop(.6, color); g.addColorStop(1, mezcla(color, -.5));
    x.fillStyle = g; x.fill(); x.save(); x.clip();
    const n = Math.max(7, Math.min(34, Math.round(w / 2.2)));
    x.lineWidth = Math.max(.6, w * .018);
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1) * 2 - 1, j = (r() - .5) * .08;
      x.strokeStyle = r() > .45 ? `rgba(20,10,4,${.14 + r() * .24})` : `rgba(255,246,228,${.08 + r() * .2})`;
      x.beginPath(); x.moveTo(cx + t * cab * .75, yc); x.quadraticCurveTo(cx + t * ancho * .82, yc + L * .2, cx + (t + j) * ancho, base + 2); x.stroke();
    }
    g = x.createLinearGradient(0, yc, 0, yc + L * .2); g.addColorStop(0, "rgba(20,10,4,.42)"); g.addColorStop(1, "rgba(20,10,4,0)");
    x.fillStyle = g; x.fillRect(cx - w, yc, w * 2, L * .2); x.restore();
    // cabeza y amarre
    g = x.createRadialGradient(cx - cab * .3, yf + hc * .3, 1, cx, yf + hc * .45, cab * 1.25);
    g.addColorStop(0, mezcla(color, .2)); g.addColorStop(.6, color); g.addColorStop(1, mezcla(color, -.45));
    x.fillStyle = g; x.beginPath(); x.ellipse(cx, yf + hc * .45, cab * .92, hc * .5, 0, 0, TAU); x.fill();
    const hf = hc * .3, yy = yc - hf * .55;
    tubo(x, cx - cab * .78, yy, cab * 1.56, hf, [{ a: 0, b: 1, color: faja, mat: "hilaza" }], Math.max(2, w * .05));
    x.restore();
  }

  /* ---- Composición: decide los bloques de cada tubo ---- */
  function componer(e, innerW, innerH, redondo) {
    const r = rng(e.seed * 7919 + 13), pal = e.pal, N = pal.length;
    const paso = Math.max(5.6, Math.min(9.4, innerW / 9 > 9.4 ? 9.4 : innerW / 9));
    let n = Math.max(5, Math.round(innerW / paso)); if (n % 2 === 0) n++;
    const pitch = innerW / n, d = e.dis, tubos = [];
    const filas = d === "jolu" ? Math.max(8, Math.round(innerH / 9)) : d === "cibao" ? (Math.max(7, Math.round(innerH / 7.5)) | 1) : d === "horizonte" ? Math.max(7, Math.round(innerH / 8)) : Math.max(4, Math.round(innerH / 13));
    const horiz = []; for (let j = 0; j < filas; j++) { let k; do k = Math.floor(r() * N); while (N > 1 && j && k === horiz[j - 1]); horiz.push(k); }
    for (let i = 0; i < n; i++) {
      const pesos = []; let suma = 0;
      for (let j = 0; j < filas; j++) { const p = d === "jakono" ? .55 + r() * .95 : d === "jolu" ? .4 + r() * 1.4 : 1; pesos.push(p); suma += p; }
      let a = 0, prev = -1; const bl = [];
      for (let j = 0; j < filas; j++) {
        const b = a + pesos[j] / suma; let k;
        if (d === "cibao") {
          const ci = (n - 1) / 2, cj = (filas - 1) / 2, dist = Math.abs(i - ci) / ci * 1.06 + Math.abs(j - cj) / cj;
          k = Math.floor(dist * 2.55 + (e.seed % 4) * .001) % N; if (dist > 1.62) k = (i + j) % 2 ? 0 : N - 1;
          k = (k + e.seed) % N;
        } else if (d === "horizonte") k = horiz[(j + (i % 2 && r() > .6 ? 1 : 0)) % filas];
        else { let q = 0; do k = Math.floor(r() * N); while (N > 1 && k === prev && q++ < 9); }
        prev = k;
        const color = e.pint[i + "-" + j] || pal[k];
        bl.push({ a, b, j, k: color, color: hex(color) }); a = b;
      }
      const desfase = d === "jolu" ? (r() - .5) * .13 : d === "jakono" ? (r() - .5) * .025 : 0;
      tubos.push({ i, bl, desfase });
    }
    return { n, pitch, tubos };
  }
  function bandas(bl, fibra) {
    const out = [], mat = fibra === "yute" ? "yute" : "hilaza", s = .1;
    bl.forEach(b => {
      const t = (b.b - b.a) * s; // anillo de unión
      out.push({ a: b.a, b: b.b, color: b.color, mat });
      out.push({ a: b.b - t * 1.6, b: b.b, color: fibra === "hilaza" ? hex("crudo") : hex("arena"), mat: fibra === "hilaza" ? "hilaza" : "yute" });
    });
    return out;
  }

  /* ---- Cuadro completo. X,Y,s = esquina y px por cm. Devuelve zonas tocables ---- */
  const MARCOS = { negro: "#1D1B19", nogal: "#64402B", natural: "#C09A6C" };
  function cuadro(x, e, X, Y, s, sombra) {
    const W = e.w * s, H = e.h * s, red = e.forma === "redondo", gm = e.marco === "ninguno" ? 0 : 2.6 * s, zonas = [];
    const cx = X + W / 2, cy = Y + H / 2, R = W / 2;
    const fig = m => { x.beginPath(); red ? x.arc(cx, cy, Math.max(1, R - m), 0, TAU) : x.rect(X + m, Y + m, W - 2 * m, H - 2 * m); };
    if (sombra !== false) {
      x.save(); x.shadowColor = "rgba(20,12,6,.5)"; x.shadowBlur = 9 * s; x.shadowOffsetX = 2 * s; x.shadowOffsetY = 5 * s; x.fillStyle = "#333"; fig(0); x.fill(); x.restore();
    }
    // fondo de lino
    x.save(); fig(0); x.clip(); x.fillStyle = "#DCD5C8"; x.fillRect(X, Y, W, H);
    x.globalAlpha = .14; x.fillStyle = x.createPattern(textura("yute", 2), "repeat"); x.fillRect(X, Y, W, H); x.globalAlpha = 1; x.restore();

    const mx = red ? W * .07 + gm : Math.max(6 * s, W * .085) + gm, my = red ? mx : Math.max(6 * s, H * .1) + gm;
    const iw = e.w - 2 * mx / s, ih = e.h - 2 * my / s, comp = componer(e, iw, ih, red), tw = comp.pitch * s;
    const lb = e.borlas === "largas" ? .34 : e.borlas === "cortas" ? .2 : 0, hilo = Math.max(2, Math.min(7, .62 * s));
    const colB = hex(e.colB || "arena"), rr = R - mx;
    comp.tubos.forEach(t => {
      const tx = X + mx + t.i * tw; let y0 = Y + my, h = H - 2 * my;
      if (red) { const dx = Math.abs(tx + tw / 2 - cx), m = Math.sqrt(Math.max(0, rr * rr - dx * dx)); h = Math.max(tw * 1.6, m * 2); y0 = cy - h / 2; }
      let Lb = lb * Math.min(H - 2 * my, red ? h : 1e9); if (lb) Lb = Math.max(Lb, Math.min(tw * 1.5, h * .4));
      const ht = (h - Lb) * (e.dis === "jolu" ? .9 : .97), dy = t.desfase * ht + (e.dis === "jolu" ? (h - Lb) * .05 : 0);
      x.save(); x.shadowColor = "rgba(20,12,6,.55)"; x.shadowBlur = 2.6 * s; x.shadowOffsetX = 1.3 * s; x.shadowOffsetY = 1.8 * s;
      x.fillStyle = "#54402f"; x.fillRect(tx + tw * .07, y0 + dy + 1, tw * .86, ht - 2); x.restore();
      if (lb) { x.save(); x.shadowColor = "rgba(20,12,6,.45)"; x.shadowBlur = 2 * s; x.shadowOffsetX = s; x.shadowOffsetY = 1.4 * s;
        borla(x, tx + tw / 2, y0 + dy + ht, tw * .78, h - ht - dy - (red ? 1.5 * s : 0), colB, hex(e.pal[Math.min(e.pal.length - 1, 2)]), t.i + 3); x.restore(); }
      tubo(x, tx + tw * .04, y0 + dy, tw * .92, ht, bandas(t.bl, e.fibra), hilo);
      t.bl.forEach(b => zonas.push({ id: t.i + "-" + b.j, x: tx, y: y0 + dy + b.a * ht, w: tw, h: (b.b - b.a) * ht }));
    });
    if (gm) {
      const col = MARCOS[e.marco];
      x.save(); x.lineWidth = gm; x.strokeStyle = col; x.shadowColor = "rgba(20,12,6,.45)"; x.shadowBlur = 3 * s; x.shadowOffsetX = s; x.shadowOffsetY = 1.5 * s;
      x.save(); fig(0); x.clip(); fig(gm / 2); x.stroke(); x.restore(); x.shadowColor = "transparent";
      x.lineWidth = Math.max(.7, gm * .12); x.strokeStyle = mezcla(col, .28); fig(gm * .1); x.stroke();
      x.strokeStyle = mezcla(col, -.45); fig(gm * .95); x.stroke(); x.restore();
    }
    return zonas;
  }

  /* ---- Juego de borlas decorativas (aro, cuentas y borla) ---- */
  function esfera(x, cx, cy, r, color) {
    const p = Math.max(2, r * .13);
    x.save(); x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fillStyle = color; x.fill(); x.clip();
    x.translate(cx - r, cy - r); x.fillStyle = x.createPattern(textura("hilaza", p), "repeat"); x.fillRect(0, 0, 2 * r, 2 * r); x.translate(r - cx, r - cy);
    const g = x.createRadialGradient(cx - r * .35, cy - r * .4, r * .05, cx, cy, r * 1.05);
    g.addColorStop(0, "rgba(255,248,235,.32)"); g.addColorStop(.5, "rgba(255,248,235,0)"); g.addColorStop(1, "rgba(15,8,3,.62)");
    x.fillStyle = g; x.fillRect(cx - r, cy - r, 2 * r, 2 * r); x.restore();
  }
  function juego(x, e, X, Y, s) {
    const L = e.largo * s, aro = 11 * s, sep = 34 * s, zonas = [];
    for (let i = 0; i < e.cant; i++) {
      const cx = X + 13 * s + i * sep, yA = Y + aro, k = hex(e.cAro), alt = e.ritmo === "intercalado" && i % 2;
      const y1 = Y + aro * 2 - 2 * s, yB = Y + L * .66, cu = yB - y1;
      const g = document.createElement("canvas"); g.width = x.canvas.width; g.height = x.canvas.height;
      const q = g.getContext("2d"); q.setTransform(x.getTransform());
      q.lineWidth = 4 * s; q.strokeStyle = k; q.beginPath(); q.arc(cx, yA, aro - 2 * s, 0, TAU); q.stroke();
      q.lineWidth = 1.1 * s; q.strokeStyle = mezcla(k, .35); q.beginPath(); q.arc(cx, yA, aro - 1.6 * s, 2.6, 5.2); q.stroke();
      q.strokeStyle = mezcla(k, -.4); q.beginPath(); q.arc(cx, yA, aro - .5 * s, -.3, 1.9); q.stroke();
      tubo(q, cx - 2.6 * s, y1, 5.2 * s, cu, [{ a: 0, b: 1, color: hex(e.cHilo), mat: "hilaza" }], Math.max(2, .7 * s));
      tubo(q, cx - 4 * s, y1 - 3 * s, 8 * s, 8 * s, [{ a: 0, b: 1, color: hex(e.cCuenta), mat: "hilaza" }], Math.max(2, .7 * s));
      (alt ? [[.36, 5], [.58, 6.6], [.8, 5]] : [[.28, 5], [.55, 6.6], [.84, 5]]).forEach(b => esfera(q, cx, y1 + b[0] * cu, b[1] * s, hex(e.cCuenta)));
      borla(q, cx, yB - 2 * s, 12 * s, L - (yB - Y) + 2 * s, hex(e.cBorla), hex(e.cBorla), i + 4);
      x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.shadowColor = "rgba(20,12,6,.5)"; x.shadowBlur = 5 * s; x.shadowOffsetX = 4 * s; x.shadowOffsetY = 4 * s; x.drawImage(g, 0, 0); x.restore();
      zonas.push({ parte: "cAro", x: cx - aro, y: Y, w: 2 * aro, h: 2 * aro }, { parte: "cCuenta", x: cx - 7 * s, y: y1, w: 14 * s, h: cu }, { parte: "cBorla", x: cx - 7 * s, y: yB, w: 14 * s, h: Y + L - yB });
    }
    return zonas;
  }

  /* ---- Pared con luz y sofá a escala ---- */
  function pared(x, W, H, s, color, sofa) {
    x.fillStyle = color; x.fillRect(0, 0, W, H);
    let g = x.createRadialGradient(W * .5, -H * .1, 0, W * .5, H * .2, Math.max(W, H) * .85);
    g.addColorStop(0, "rgba(255,246,228,.5)"); g.addColorStop(.45, "rgba(255,246,228,.08)"); g.addColorStop(1, "rgba(25,16,8,.4)");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    if (!sofa) return;
    const w = 230 * s, h = 46 * s, X = W / 2 - w / 2, Y = H - h + 4 * s, col = "#4E5340";
    x.save(); x.shadowColor = "rgba(15,8,3,.55)"; x.shadowBlur = 14 * s; x.shadowOffsetY = -2 * s; x.fillStyle = col;
    const caja = (a, b, c, d, r) => { x.beginPath(); x.roundRect(a, b, c, d, r); };
    caja(X, Y + 4 * s, w, h + 40 * s, 9 * s); x.fill(); x.restore();
    [0, 1].forEach(i => {
      const cx = X + 12 * s + i * (w - 24 * s) / 2, cw = (w - 26 * s) / 2; caja(cx, Y, cw, h + 40 * s, 8 * s);
      const g = x.createLinearGradient(0, Y, 0, Y + h); g.addColorStop(0, "#6C7259"); g.addColorStop(.25, "#5A5F48"); g.addColorStop(1, "#3F4433"); x.fillStyle = g; x.fill();
      x.strokeStyle = "rgba(20,20,10,.45)"; x.lineWidth = Math.max(1, .7 * s); x.stroke();
    });
    const cojin = (cx, cy, l, a, c1, c2) => {
      x.save(); x.translate(cx, cy); x.rotate(a); x.beginPath(); const q = l / 2;
      x.moveTo(-q, -q); x.quadraticCurveTo(0, -q * .84, q, -q); x.quadraticCurveTo(q * .86, 0, q, q); x.quadraticCurveTo(0, q * .86, -q, q); x.quadraticCurveTo(-q * .86, 0, -q, -q);
      const g = x.createLinearGradient(-q, -q, q, q); g.addColorStop(0, c1); g.addColorStop(1, c2);
      x.shadowColor = "rgba(15,8,3,.5)"; x.shadowBlur = 6 * s; x.fillStyle = g; x.fill(); x.restore();
    };
    cojin(X + 32 * s, H - 14 * s, 40 * s, -.16, "#B5583A", "#7E3520"); cojin(X + w - 32 * s, H - 13 * s, 38 * s, .18, "#E7DFCF", "#B3A791");
  }

  window.Motor = { hex, rng, lienzo, tubo, borla, bandas, cuadro, juego, pared, mezcla };
})();
