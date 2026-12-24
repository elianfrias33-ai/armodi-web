(function () {
  "use strict";
  const C = window.ARMODI, M = window.Motor, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const quieto = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const nom = k => C.colores[k][0];
  const wa = window.waLink;

  /* ================= DISEÑADOR ================= */
  const DISENOS = { jakono: ["Ritmo", "Como el Jakono"], jolu: ["Escalonado", "Como el Jolu"], cibao: ["Rombo", "Como el Cibao"], horizonte: ["Horizonte", "Franjas, ejemplo"] };
  const FIBRAS = { mixto: ["Hilaza y yute", "Como el Jakono"], hilaza: ["Solo hilaza", "Ejemplo"], yute: ["Solo yute", "Ejemplo"] };
  const MARCO = { negro: ["Negro"], nogal: ["Nogal", "Ejemplo"], natural: ["Natural", "Ejemplo"], ninguno: ["Sin marco", "Ejemplo"] };
  const BORLAS = { cortas: "Cortas", largas: "Largas", ninguna: "Sin borlas" };
  const PARTES = { cAro: "Aro", cHilo: "Cordón", cCuenta: "Cuentas", cBorla: "Borla" };
  const MUROS = { "#C9C4BA": "Yeso", "#E6E1D7": "Blanco cálido", "#8A8C78": "Verde salvia", "#A9785F": "Barro", "#6F665C": "Topo oscuro" };

  const base = () => ({ pieza: "cuadro", forma: "horizontal", w: 180, h: 90, dis: "jakono", seed: 4, fibra: "mixto", pal: [...C.paletas.jakono.c], pint: {}, marco: "negro", borlas: "cortas", colB: "arena",
    cant: 4, largo: 152, ritmo: "intercalado", cAro: "crudo", cHilo: "crudo", cCuenta: "negro", cBorla: "negro", muro: "#C9C4BA" });
  const PRESET = {
    jakono: {}, jolu: { forma: "vertical", w: 91, h: 152, dis: "jolu", seed: 6, pal: [...C.paletas.jolu.c], borlas: "ninguna" },
    cibao: { forma: "vertical", w: 75, h: 120, dis: "cibao", seed: 0, pal: [...C.paletas.cibao.c], borlas: "largas" }, vilma: { pieza: "borlas" }
  };
  let e = base(), paso = 0, ver = "pared", brocha = null, parte = "cCuenta", foto = null, pos = { x: .5, y: .42, z: 1 }, zonas = [];

  /* ---- enlace con el diseño guardado ---- */
  const claves = Object.keys(base());
  const codigo = () => btoa(JSON.stringify(claves.map(k => e[k]))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  function leer() {
    const m = location.hash.match(/^#d=([\w-]+)$/); if (!m) return;
    try {
      const v = JSON.parse(atob(m[1].replace(/-/g, "+").replace(/_/g, "/"))), n = base();
      claves.forEach((k, i) => { if (typeof v[i] === typeof n[k]) n[k] = v[i]; });
      const col = k => Object.hasOwn(C.colores, k), esta = (o, k) => Object.hasOwn(o, k);
      const ok = esta(C.formas, n.forma) && C.formas[n.forma].tam.some(t => t.w === n.w && t.h === n.h) && esta(DISENOS, n.dis) && esta(FIBRAS, n.fibra) && esta(MARCO, n.marco) && esta(BORLAS, n.borlas)
        && esta(MUROS, n.muro) && Array.isArray(n.pal) && n.pal.length > 0 && n.pal.length < 7 && n.pal.every(col) && [n.colB, n.cAro, n.cHilo, n.cCuenta, n.cBorla].every(col)
        && [1, 2, 3, 4].includes(n.cant) && C.largosBorla.some(l => l.cm === n.largo) && ["intercalado", "igual"].includes(n.ritmo) && ["cuadro", "borlas"].includes(n.pieza)
        && Number.isInteger(n.seed) && n.pint && Object.entries(n.pint).every(([k, c]) => /^\d+-\d+$/.test(k) && col(c));
      if (ok) { e = n; }
    } catch (_) { /* enlace dañado: se usa el diseño inicial */ }
  }

  /* ---- vista previa ---- */
  const cv = $("#vista"), cx = cv.getContext("2d");
  const medidas = () => e.pieza === "cuadro" ? [e.w, e.h] : [26 + (e.cant - 1) * 34, e.largo];
  function pintar(ctx, W, H, dpr, limpio) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const [w, h] = medidas(); let s, X, Y;
    if (foto) {
      const k = Math.max(W / foto.width, H / foto.height); ctx.drawImage(foto, (W - foto.width * k) / 2, (H - foto.height * k) / 2, foto.width * k, foto.height * k);
      s = Math.min(W / 260, H / 235) * pos.z; X = pos.x * W - w * s / 2; Y = pos.y * H - h * s / 2;
    } else if (ver === "cerca") {
      s = Math.min(W * .93 / w, (H - 128) / h); M.pared(ctx, W, H, s, e.muro, false); X = (W - w * s) / 2; Y = 64 + (H - 128 - h * s) / 2;
    } else {
      s = Math.min(W / 215, H / 232, (H - (limpio ? 20 : 70)) / (h + 50)); M.pared(ctx, W, H, s, e.muro, true);
      const libre = H - 42 * s, sup = limpio ? 10 : Math.min(60, libre * .2); X = (W - w * s) / 2; Y = Math.max(8, Math.min(sup + (libre - sup - h * s) * .5, libre - h * s - 6 * s));
    }
    return e.pieza === "cuadro" ? M.cuadro(ctx, e, X, Y, s) : M.juego(ctx, e, X, Y, s);
  }
  let pend = 0;
  function dibujar() {
    if (pend) return;
    pend = requestAnimationFrame(() => {
      pend = 0; const W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
      if (!W) return;
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      zonas = pintar(cx, W, H, dpr);
    });
  }

  /* ---- textos ---- */
  const lista = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " y " + a[a.length - 1];
  const tamTxt = (f, t) => f === "redondo" ? `Ø ${t.w} cm` : `${t.w} × ${t.h} cm`;
  function detalles() {
    if (e.pieza === "borlas") {
      const l = C.largosBorla.find(l => l.cm === e.largo);
      return [["Pieza", e.cant === 1 ? "1 borla" : `Juego de ${e.cant} borlas`], ["Largo", `${l.nombre} (${l.cm} cm)`], ["Cuentas", e.ritmo === "igual" || e.cant === 1 ? "Todas iguales" : "Intercaladas"],
        ["Colores", Object.keys(PARTES).map(k => `${PARTES[k].toLowerCase()} ${nom(e[k]).toLowerCase()}`).join(", ")]];
    }
    const np = Object.keys(e.pint).length;
    return [["Pieza", `Cuadro ${C.formas[e.forma].nombre.toLowerCase()}`], ["Medida", tamTxt(e.forma, e)], ["Diseño", DISENOS[e.dis][0]], ["Fibra", FIBRAS[e.fibra][0]],
      ["Colores", lista([...new Set(e.pal)].map(nom)) + (np ? `; ${np} ${np === 1 ? "bloque pintado" : "bloques pintados"} a mano en ${lista([...new Set(Object.values(e.pint))].map(c => nom(c).toLowerCase()))}` : "")],
      ["Marco", MARCO[e.marco][0]], ["Borlas", e.borlas === "ninguna" ? "Sin borlas" : `${BORLAS[e.borlas]}, color ${nom(e.colB).toLowerCase()}`]];
  }
  function precio() {
    const p = C.precios, red = n => Math.round(n / p.redondeo) * p.redondeo;
    if (e.pieza === "borlas") return red(e.cant * e.largo / 100 * p.borlaPorMetro);
    const area = e.w * e.h / 1e4 * (e.forma === "redondo" ? Math.PI / 4 : 1);
    return red(p.cuadroBase + area * p.cuadroPorM2 + p.fibra[e.fibra] + p.marco[e.marco] + p.borlas[e.borlas]);
  }
  const pesos = () => C.precios.moneda + precio().toLocaleString("en-US");
  function mensaje() {
    const t = ["Hola, ARMODI. Diseñé esta pieza en su página web:", "", ...detalles().map(([a, b]) => `• ${a}: ${b}`), "", `Precio estimado (de ejemplo): ${pesos()}`];
    if (foto) t.push("Probé el diseño en una foto de mi pared; se la adjunto aquí.");
    if (/^https?:$/.test(location.protocol) && !/^(localhost|127\.|\[::1)/.test(location.hostname)) t.push("", "Ver mi diseño: " + location.origin + location.pathname + "#d=" + codigo());
    t.push("", "¿Me confirman precio y tiempo de entrega?"); return t.join("\n");
  }

  /* ---- controles ---- */
  const op = (k, v, on, t, sub) => `<button type="button" class="op" data-k="${k}" data-v="${v}" aria-pressed="${on}">${t}${sub ? `<small>${sub}</small>` : ""}</button>`;
  const gr = (t, h, cl = "ops") => `<fieldset class="gr-op"><legend>${t}</legend><div class="${cl}">${h}</div></fieldset>`;
  const mu = (k, c, on) => `<button type="button" class="mu" data-k="${k}" data-v="${c}" aria-pressed="${on}" aria-label="${nom(c)}" title="${nom(c)}" style="background-color:${M.hex(c)}"></button>`;
  const carta = (k, sel) => Object.keys(C.colores).map(c => mu(k, c, c === sel)).join("");
  const P = {
    forma: ["Forma", () => gr("Forma", Object.entries(C.formas).map(([k, f]) => op("forma", k, e.forma === k, f.nombre)).join("")) +
      gr("Tamaño", C.formas[e.forma].tam.map((t, i) => op("tam", i, e.w === t.w && e.h === t.h, tamTxt(e.forma, t), t.real || "Ejemplo")).join(""))],
    dis: ["Diseño", () => gr("Cómo se ordenan los bloques", Object.entries(DISENOS).map(([k, d]) => op("dis", k, e.dis === k, d[0], d[1])).join("")) +
      gr("Fibra", Object.entries(FIBRAS).map(([k, d]) => op("fibra", k, e.fibra === k, d[0], d[1])).join(""))],
    color: ["Colores", () => gr("Paleta", Object.entries(C.paletas).map(([k, p]) => `<button type="button" class="op pal" data-k="paleta" data-v="${k}" aria-pressed="${p.c.join() === e.pal.join()}"><span>${p.c.map(c => `<i style="background:${M.hex(c)}"></i>`).join("")}</span>${p.nombre}</button>`).join("")) +
      gr("Tus colores: toca uno para cambiarlo", e.pal.map((c, i) => `<button type="button" class="mu" style="width:56px;background-color:${M.hex(c)}" data-k="ranura" data-v="${i}" aria-pressed="${brocha && brocha.r === i}" aria-label="Color ${i + 1}: ${nom(c)}" title="${nom(c)}"></button>`).join("")) +
      gr(brocha && brocha.r >= 0 ? `Cambiar ${nom(e.pal[brocha.r]).toLowerCase()} por` : "O pinta bloque a bloque: elige un color y toca el cuadro", carta("carta", brocha && brocha.r < 0 ? brocha.c : ""), "carta") +
      (Object.keys(e.pint).length ? `<button type="button" class="lig" data-k="borrar" data-v="1">Quitar lo pintado a mano</button>` : "")],
    acab: ["Acabado", () => gr("Marco", Object.entries(MARCO).map(([k, d]) => op("marco", k, e.marco === k, d[0], d[1])).join("")) + gr("Borlas", Object.entries(BORLAS).map(([k, d]) => op("borlas", k, e.borlas === k, d)).join("")) +
      (e.borlas !== "ninguna" ? gr("Color de las borlas", carta("colB", e.colB), "carta") : "")],
    juego: ["Juego", () => gr("Cantidad", [1, 2, 3, 4].map(n => op("cant", n, e.cant === n, n, n === 4 ? "Como las Vilma" : "")).join("")) + gr("Largo", C.largosBorla.map(l => op("largo", l.cm, e.largo === l.cm, `${l.nombre} · ${l.cm} cm`, l.real || "Ejemplo")).join("")) +
      gr("Cuentas", op("ritmo", "intercalado", e.ritmo === "intercalado", "Intercaladas", "Como las Vilma") + op("ritmo", "igual", e.ritmo === "igual", "Todas iguales", "Ejemplo"))],
    cbor: ["Colores", () => gr("Parte", Object.entries(PARTES).map(([k, n]) => op("parte", k, parte === k, n, nom(e[k]))).join("")) + gr(`Color: ${PARTES[parte].toLowerCase()}`, carta("cparte", e[parte]), "carta")],
    pared: ["Tu pared", () => `<p class="ay">Sube una foto de frente a tu pared, arrastra la pieza a su lugar y ajusta el tamaño. La foto se queda en tu teléfono: no se envía a ningún sitio.</p>
      <div class="ops"><input type="file" id="foto" accept="image/*"><label for="foto" class="btn vid">${foto ? "Cambiar foto" : "Subir foto de mi pared"}</label>${foto ? `<button type="button" class="lig" data-k="sinfoto" data-v="1">Quitar foto</button>` : ""}</div><br>` +
      (foto ? gr("Tamaño en la foto", `<input type="range" id="zoom" min="0.25" max="2.2" step="0.01" value="${pos.z}" aria-label="Tamaño de la pieza en la foto">`, "") : gr("O prueba un color de pared", Object.entries(MUROS).map(([h, n]) => op("muro", h, e.muro === h, `<span style="display:inline-block;width:18px;height:18px;vertical-align:-3px;margin-right:8px;border:1px solid #0003;background:${h}"></span>${n}`)).join("")))]
  };
  const FLUJO = { cuadro: ["forma", "dis", "color", "acab", "pared"], borlas: ["juego", "cbor", "pared"] };

  function pista() {
    const k = FLUJO[e.pieza][paso];
    $("#pista").textContent = foto && k === "pared" ? "Arrastra la pieza para colocarla" : k === "color" && brocha && brocha.r < 0 ? `Toca los bloques para pintarlos de ${nom(brocha.c).toLowerCase()}` : "";
  }
  function pintarUI(foco) {
    const fl = FLUJO[e.pieza];
    $("#que").textContent = e.pieza === "borlas" ? "tus borlas" : "tu cuadro";
    $$("[data-pieza]").forEach(b => b.setAttribute("aria-pressed", b.dataset.pieza === e.pieza));
    $$("[data-ver]").forEach(b => b.setAttribute("aria-pressed", b.dataset.ver === ver));
    $(".ver").style.visibility = foto ? "hidden" : ""; $("#mezclar").hidden = e.pieza !== "cuadro";
    $("#pasos").innerHTML = fl.map((k, i) => `<button type="button" role="tab" id="t${i}" data-paso="${i}" aria-controls="paso" aria-selected="${i === paso}">${P[k][0]}</button>`).join("");
    const act = document.activeElement, rec = act && act.closest("#paso") && act.dataset.k ? [act.dataset.k, act.dataset.v] : null;
    $("#paso").innerHTML = P[fl[paso]][1](); $("#paso").setAttribute("aria-labelledby", "t" + paso);
    if (rec) { const b = $$("#paso [data-k]").find(b => b.dataset.k === rec[0] && b.dataset.v === rec[1]); if (b) b.focus({ preventScroll: true }); }
    if (foco) { const t = $("#t" + paso), n = t.parentNode; n.scrollLeft = t.offsetLeft - n.offsetLeft - 60; }
    $("#atras").hidden = paso === 0; $("#sigue").textContent = paso === fl.length - 1 ? "Ver resumen" : "Siguiente";
    $("#resumen").innerHTML = detalles().map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("");
    $("#precio").textContent = pesos(); $("#pedir").href = wa(mensaje());
    cv.classList.toggle("foto", !!foto); cv.setAttribute("aria-label", "Vista previa. " + detalles().map(d => d.join(": ")).join(". "));
    pista(); dibujar();
  }

  const accion = {
    forma(v) { e.forma = v; const t = C.formas[v].tam[0]; e.w = t.w; e.h = t.h; e.pint = {}; },
    tam(v) { const t = C.formas[e.forma].tam[v]; e.w = t.w; e.h = t.h; e.pint = {}; },
    dis(v) { e.dis = v; e.pint = {}; }, paleta(v) { e.pal = [...C.paletas[v].c]; e.pint = {}; brocha = null; },
    ranura(v) { brocha = brocha && brocha.r === +v ? null : { r: +v }; },
    carta(v) { if (brocha && brocha.r >= 0) { e.pal[brocha.r] = v; brocha = null; } else { brocha = brocha && brocha.c === v ? null : { r: -1, c: v }; if (brocha && !foto) ver = "cerca"; } },
    borrar() { e.pint = {}; }, cant(v) { e.cant = +v; }, largo(v) { e.largo = +v; }, parte(v) { parte = v; }, cparte(v) { e[parte] = v; }, sinfoto() { foto = null; }
  };
  $("#paso").addEventListener("click", ev => { const b = ev.target.closest("[data-k]"); if (!b) return; const { k, v } = b.dataset; accion[k] ? accion[k](v) : (e[k] = v); pintarUI(); });
  $("#paso").addEventListener("input", ev => { if (ev.target.id === "zoom") { pos.z = +ev.target.value; dibujar(); } });
  $("#paso").addEventListener("change", async ev => {
    if (ev.target.id !== "foto" || !ev.target.files[0]) return;
    const url = URL.createObjectURL(ev.target.files[0]);
    try {
      const im = new Image(); im.src = url; await im.decode();
      const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)); foto = M.lienzo(im.naturalWidth * k, im.naturalHeight * k);
      foto.getContext("2d").drawImage(im, 0, 0, foto.width, foto.height); pos = { x: .5, y: .42, z: .8 }; pintarUI();
    } catch (_) { $("#pista").textContent = "No se pudo abrir esa imagen. Prueba con una foto JPG o PNG."; }
    finally { URL.revokeObjectURL(url); }
  });
  const irPaso = i => { paso = i; brocha = null; pintarUI(true); };
  $("#pasos").addEventListener("click", ev => { const b = ev.target.closest("[data-paso]"); if (b) { irPaso(+b.dataset.paso); $("#t" + paso).focus({ preventScroll: true }); } });
  $("#pasos").addEventListener("keydown", ev => { const d = ev.key === "ArrowRight" ? 1 : ev.key === "ArrowLeft" ? -1 : 0; if (d) { const n = FLUJO[e.pieza].length; irPaso((paso + d + n) % n); $("#t" + paso).focus(); } });
  $("#sigue").onclick = () => paso === FLUJO[e.pieza].length - 1 ? $(".resumen").scrollIntoView({ block: "center" }) : irPaso(paso + 1);
  $("#atras").onclick = () => irPaso(paso - 1);
  $$("[data-pieza]").forEach(b => b.onclick = () => { e.pieza = b.dataset.pieza; irPaso(0); });
  $$("[data-ver]").forEach(b => b.onclick = () => { ver = b.dataset.ver; pintarUI(); });
  $("#mezclar").onclick = () => { e.seed = (e.seed + 1) % 997; e.pint = {}; pintarUI(); };

  /* ---- tocar y arrastrar sobre la vista ---- */
  let ini = null;
  const punto = ev => { const r = cv.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
  cv.addEventListener("pointerdown", ev => { const [x, y] = punto(ev); ini = { x, y, px: pos.x, py: pos.y, m: false }; if (foto) cv.setPointerCapture(ev.pointerId); });
  cv.addEventListener("pointermove", ev => {
    if (!ini) return; const [x, y] = punto(ev); if (Math.hypot(x - ini.x, y - ini.y) > 6) ini.m = true;
    if (foto && ini.m) { pos.x = Math.max(0, Math.min(1, ini.px + (x - ini.x) / cv.clientWidth)); pos.y = Math.max(0, Math.min(1, ini.py + (y - ini.y) / cv.clientHeight)); dibujar(); }
  });
  cv.addEventListener("pointercancel", () => { ini = null; });
  cv.addEventListener("pointerup", ev => {
    const i = ini; ini = null; if (!i || i.m) return;
    const [x, y] = punto(ev), z = zonas.find(z => x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h); if (!z) return;
    if (z.parte) { parte = z.parte; irPaso(1); return; }
    if (brocha && brocha.r < 0) { e.pint[z.id] === brocha.c ? delete e.pint[z.id] : (e.pint[z.id] = brocha.c); pintarUI(); }
    else if (FLUJO[e.pieza][paso] !== "pared") { if (paso !== 2) irPaso(2); $("#pista").textContent = "Elige un color de la carta y toca los bloques"; }
  });

  $("#guardar").onclick = () => {
    const W = 1080, H = 1080, c = M.lienzo(W, H), v = ver; if (!foto) ver = "pared";
    if (foto) { const r = cv.clientWidth / cv.clientHeight; c.width = r >= 1 ? 1400 : Math.round(1400 * r); c.height = Math.round(c.width / r); }
    pintar(c.getContext("2d"), c.width, c.height, 1, true); ver = v;
    c.toBlob(b => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "mi-diseno-armodi.jpg"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, "image/jpeg", .9);
  };

  /* ================= ARRANQUE ================= */
  const pre = new URLSearchParams(location.search).get("desde"); if (pre && Object.hasOwn(PRESET, pre)) e = Object.assign(base(), JSON.parse(JSON.stringify(PRESET[pre])));
  if (new URLSearchParams(location.search).get("pieza") === "borlas") e.pieza = "borlas";
  leer(); pintarUI();
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(dibujar, 120); });
  addEventListener("hashchange", () => { if (/^#d=/.test(location.hash)) { leer(); irPaso(0); } });
})();
