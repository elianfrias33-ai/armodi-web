/* Lo que comparten todas las páginas: íconos, enlaces de WhatsApp, botón flotante y menú. */
(function () {
  "use strict";
  document.body.insertAdjacentHTML("afterbegin", `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <symbol id="i-wa" viewBox="0 0 24 24"><path fill="currentColor" d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.53.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.91-2.2-.25-.59-.49-.5-.67-.51l-.57-.01c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.07c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.42.25-.69.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.89 9.9-9.89a9.83 9.83 0 0 1 6.99 2.9 9.83 9.83 0 0 1 2.9 7c-.01 5.45-4.45 9.88-9.9 9.88m8.42-18.3A11.8 11.8 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.9 11.9 0 0 0 5.69 1.45c6.55 0 11.89-5.34 11.89-11.9a11.82 11.82 0 0 0-3.48-8.41"/></symbol>
  <symbol id="i-fl" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.7" d="M4 12h15M13 6l6 6-6 6"/></symbol></svg>`);

  const wa = t => `https://wa.me/${window.ARMODI.whatsapp}?text=${encodeURIComponent(t)}`;
  window.waLink = wa;
  document.body.insertAdjacentHTML("beforeend", `<a class="flota" data-wa="Hola, ARMODI. Vi su página web y quiero más información." aria-label="Escribir a ARMODI por WhatsApp"><span>¿Te ayudamos?</span><svg aria-hidden="true"><use href="#i-wa"/></svg></a>`);
  document.querySelectorAll("[data-wa]").forEach(a => { a.href = wa(a.dataset.wa); a.target = "_blank"; a.rel = "noopener"; });

  const b = document.querySelector(".burg"), raiz = document.documentElement;
  if (b) {
    const poner = v => { raiz.classList.toggle("abierto", v); b.setAttribute("aria-expanded", v); b.setAttribute("aria-label", v ? "Cerrar menú" : "Abrir menú"); };
    b.onclick = () => poner(!raiz.classList.contains("abierto"));
    document.querySelectorAll("#menu a").forEach(a => a.addEventListener("click", () => poner(false)));
    addEventListener("keydown", e => { if (e.key === "Escape" && raiz.classList.contains("abierto")) { poner(false); b.focus(); } });
  }
  // Las palabras del menú giran al pasar el cursor
  document.querySelectorAll("#menu a").forEach(a => { const t = a.textContent; a.innerHTML = `<span data-t="${t}">${t}</span>`; });
  const cab = document.querySelector(".cab"); let antes = 0;
  const alBajar = () => { const y = scrollY; cab.style.setProperty("--y", Math.min(1, y / Math.max(1, raiz.scrollHeight - innerHeight))); cab.classList.toggle("solida", y > 60); const f = document.querySelector(".col.fija"), k = f && f.getBoundingClientRect(), enCol = k && k.top <= 40 && k.bottom > innerHeight * .8;
    if (Math.abs(y - antes) > 4 || enCol) cab.classList.toggle("oculta", !raiz.classList.contains("abierto") && (enCol || (y > 700 && y > antes))); if (Math.abs(y - antes) > 4) antes = y; };
  addEventListener("scroll", alBajar, { passive: true }); alBajar();
})();
