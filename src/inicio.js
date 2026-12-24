/* Página principal: colección, animación de entrada y movimiento de la portada. */
import { gsap } from "gsap";
window.gsap = gsap;

(function () {
  "use strict";
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], js = document.documentElement.classList.contains("js");
  // Nombres, medidas y materiales tomados de las publicaciones de Armodi.
  const PIEZAS = [
    ["Cuadro Jakono", "Hilaza y yute. 1.80 m × 90 cm", "jakono", 1000, 917, "Cuadro Jakono en arena, crudo, olivo y rojo, con borlas y marco negro", "jakono"],
    ["Borlas Vilma", "Set de 4 en beige y negro. 60 pulgadas", "vilma", 1000, 907, "Set de cuatro borlas Vilma en beige y negro", "vilma"],
    ["Cuadros Jolu Duo", "8 piezas tubulares cada uno. 36 × 60 pulgadas", "jolu", 1000, 780, "Dos cuadros Jolu en rojo, azul y nogal sobre un sofá terracota", "jolu"],
    ["Borlas Trébol enmarcadas", "Hilaza con madera. 17 × 48 pulgadas", "trebol", 1000, 917, "Dos borlas Trébol color crudo enmarcadas"],
    ["Cuadro Cibao", "Diseñado para un espacio a medida", "cibao", 940, 920, "Cuadro Cibao con un rombo terracota y negro en un comedor", "cibao"],
    ["Entorchado Ocre & Arena", "Nudos hechos a mano. 52 pulgadas", "entorchado", 1000, 907, "Cuatro borlas entorchadas en ocre y arena sobre la pared"],
    ["Borlas en hilaza y mimbre", "Creadas junto a Deco World", "mimbre", 900, 950, "Dos borlas de hilaza con aros de mimbre junto a una lámpara"]
  ];
  $("#pista").innerHTML = PIEZAS.map(([n, d, i, w, h, alt, pre]) => { n = n.replace("&", "&amp;"); return `<article class="pz"><div class="marco"><img src="/img/${i}.webp" width="${w}" height="${h}" loading="lazy" decoding="async" alt="${alt}"></div>
    <h3>${n}</h3><p>${d}</p><div class="pz-ac"><a class="btn cla" target="_blank" rel="noopener" href="${window.waLink(`Hola, ARMODI. Me gustaría llevar a mi casa: ${n.replace("&amp;", "&")}. ¿Está disponible y qué precio tiene?`)}" aria-label="Llevar a mi casa: ${n}">Llevar a mi casa</a>${pre ? `<a class="lig" href="disena.html?desde=${pre}" aria-label="Crear mi versión de ${n}">Crear mi versión</a>` : ""}</div></article>`; }).join("") +
    `<article class="pz pz-fin"><p>¿Buscas apliques, lámparas, cojines o adornos de mesa?</p><a class="btn wa" target="_blank" rel="noopener" href="${window.waLink("Hola, ARMODI. Quiero ver los apliques, lámparas, cojines y adornos de mesa disponibles.")}"><svg aria-hidden="true"><use href="#i-wa"/></svg>Pedir el catálogo</a></article>`;

  const cinta = $(".cinta>div"); cinta.innerHTML += cinta.innerHTML + cinta.innerHTML + cinta.innerHTML;
  /* Colección: se queda fija y las piezas pasan de lado al bajar, en celular y computadora.
     Usa "position: sticky" del navegador (sin librerías) para que no dé tirones. */
  const pista = $("#pista"), col = $(".col"), fl = $$(".flechas button"), cabe = matchMedia("(min-height:520px)");
  let fija = false, largo = 0, x = 0, meta = 0, antes = 0, cuadro = 0, inercia = 0;
  const bajado = () => -col.getBoundingClientRect().top, lim = v => Math.max(0, Math.min(largo, v));
  const ir = (y, suave) => scrollTo({ top: y, behavior: suave ? "smooth" : "instant" });
  const topes = () => { const p = fija ? meta : pista.scrollLeft, m = fija ? largo : pista.scrollWidth - pista.clientWidth; fl[0].disabled = p < 8; fl[1].disabled = p > m - 8; };
  const pinta = t => {
    const dt = Math.min(50, t - antes || 16); antes = t;
    if (inercia) { ir(scrollY + inercia * dt); inercia *= Math.pow(.95, dt / 16.7); if (Math.abs(inercia) < .03) inercia = 0; }
    meta = lim(bajado()); x += (meta - x) * (1 - Math.pow(.84, dt / 16.7)); if (Math.abs(meta - x) < .15) x = meta;
    pista.style.transform = `translate3d(${-x.toFixed(2)}px,0,0)`;
    if (x !== meta || inercia) cuadro = requestAnimationFrame(pinta); else { cuadro = 0; topes(); }
  };
  const mover = () => { if (fija && !cuadro) { antes = 0; cuadro = requestAnimationFrame(pinta); } };
  const medir = () => {
    const quiere = js && cabe.matches; fija = quiere; col.classList.toggle("fija", quiere);
    if (!quiere) { col.style.height = pista.style.transform = ""; topes(); return; }
    largo = Math.max(0, pista.scrollWidth - document.documentElement.clientWidth); col.style.height = `calc(100svh + ${largo}px)`; x = meta = lim(bajado()); mover(); topes();
  };
  addEventListener("scroll", () => { mover(); if (fija) { meta = lim(bajado()); topes(); } }, { passive: true });
  pista.addEventListener("scroll", topes, { passive: true });
  let ancho = innerWidth, espera; addEventListener("resize", () => { clearTimeout(espera); espera = setTimeout(() => { if (innerWidth !== ancho || cabe.matches !== fija) { ancho = innerWidth; medir(); } }, 120); });
  fl.forEach(b => b.onclick = () => { const d = b.dataset.ir * innerWidth * .6; fija ? ir(scrollY + (lim(meta + d) - meta), true) : pista.scrollBy({ left: d, behavior: js ? "smooth" : "auto" }); });
  // Con el teclado, la pieza enfocada entra en pantalla
  pista.addEventListener("focusin", ev => { const a = ev.target.closest(".pz"); if (fija && a && ev.target.matches(":focus-visible")) { col.firstElementChild.scrollLeft = 0; ir(scrollY + lim(a.offsetLeft - innerWidth * .25) - lim(bajado())); } });
  // En celular también se puede deslizar de lado con el dedo
  let dedo = null;
  pista.addEventListener("pointerdown", ev => { if (!fija || ev.pointerType === "mouse") return; inercia = 0; dedo = { x: ev.clientX, t: ev.timeStamp, v: 0 }; });
  pista.addEventListener("pointermove", ev => { if (!dedo) return; const d = dedo.x - ev.clientX, dt = Math.max(1, ev.timeStamp - dedo.t); if (!d) return; const y = lim(bajado()); ir(scrollY + (lim(y + d * 1.15) - y)); dedo.v = dedo.v * .6 + d / dt * .4; dedo.x = ev.clientX; dedo.t = ev.timeStamp; });
  const soltar = ev => { if (!dedo) return; if (ev.type === "pointerup" && ev.timeStamp - dedo.t < 80 && meta > 4 && meta < largo - 4) { inercia = Math.max(-2.6, Math.min(2.6, dedo.v)); mover(); } dedo = null; };
  addEventListener("pointerup", soltar); addEventListener("pointercancel", soltar);
  // Las fotos se cargan poco antes de llegar, no a mitad del movimiento
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { pista.querySelectorAll("img").forEach(i => { i.loading = "eager"; i.decode && i.decode().catch(() => {}); }); o.disconnect(); } }, { rootMargin: "900px" }).observe(col);
  medir(); addEventListener("load", medir); document.fonts && document.fonts.ready.then(medir);

  if (!js || !window.gsap) { document.documentElement.classList.remove("js"); return; }

  /* Entrada: el telón de fibras sube (CSS), entran el header y el título palabra por palabra */
  const pin = $(".hero-pin"), directo = document.documentElement.classList.contains("directo"), h1 = $("h1");
  const partir = n => [...n.childNodes].forEach(x => { if (x.nodeType === 3) x.replaceWith(...x.textContent.split(/(\s+)/).filter(Boolean).map(w => { if (!w.trim()) return " "; const a = document.createElement("span"); a.className = "pl"; const b = document.createElement("i"); b.textContent = w; a.append(b); return a; })); else partir(x); });
  partir(h1);
  gsap.set(".cab-wa,.hero .btn", { transition: "none" });
  const ent = gsap.timeline({ delay: directo ? 0 : Math.max(0, .8 - performance.now() / 1000) });
  ent.fromTo(".pases", { scale: 1.25 }, { scale: 1, duration: 2, ease: "expo.out", clearProps: "all" }, 0)
    .fromTo("h1 .pl i", { yPercent: 115, rotation: 6 }, { yPercent: 0, rotation: 0, duration: 1.2, ease: "expo.out", stagger: .06 }, .3)
    .from(".cab-logo,.cab-wa,.burg", { y: -34, autoAlpha: 0, duration: .9, ease: "expo.out", stagger: .08, clearProps: "all" }, .5)
    .from(".hero-lado p,.hero .btn", { y: 26, autoAlpha: 0, duration: .9, ease: "expo.out", stagger: .07, clearProps: "all" }, .65);
  if (matchMedia("(min-width:900px)").matches) ent.from("#menu a", { y: -34, autoAlpha: 0, duration: .9, ease: "expo.out", stagger: .06, clearProps: "all" }, .55);

  /* Portada en movimiento: las fotos de sus piezas pasan solas, con un acercamiento lento (CSS) */
  const FOTOS = ["jolu", "vilma", "jakono", "cibao"];
  const cel = matchMedia("(max-width:700px)").matches, caja = $(".pases");
  let n = 0, visible = true, reloj = 0;
  const pasar = () => {
    if (!visible || document.hidden) return;
    const f = [...caja.children]; if (f.length < 2) return;
    f.forEach(x => x.classList.remove("sale")); f[n].classList.remove("ve", "abre"); f[n].classList.add("sale");
    n = (n + 1) % f.length; void f[n].offsetWidth; f[n].classList.add("ve", "abre");
  };
  addEventListener("load", async () => {
    for (const f of FOTOS) {
      const d = document.createElement("div"), im = new Image(); d.className = "pase p-" + f; im.alt = ""; im.src = `/img/g-${f}${cel ? "-m" : ""}.webp`; d.append(im);
      try { await im.decode(); caja.append(d); } catch (_) {}
      if (!reloj) reloj = setInterval(pasar, 4500);
    }
  });
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { threshold: .2 }).observe(pin);
})();
