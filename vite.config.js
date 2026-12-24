import { defineConfig } from "vite";

// Los estilos van primero y el código con prioridad baja: así la portada aparece antes con internet lento.
const estilosPrimero = {
  name: "estilos-primero",
  apply: "build",
  transformIndexHtml: {
    order: "post",
    handler(html) {
      const css = [];
      html = html.replace(/[ \t]*<link rel="stylesheet"[^>]*>\n?/g, m => { css.push(m.trim()); return ""; });
      html = html.replace(/<script type="module"|<link rel="modulepreload"/g, '$& fetchpriority="low"');
      return html.replace(/<link rel="preload"/, css.join("\n") + "\n$&");
    },
  },
};

// Dirección pública de la página, para la foto que sale al compartir el enlace.
// En Vercel se toma sola (también si luego se conecta un dominio propio).
const SITIO = "https://" + (process.env.VERCEL_PROJECT_PRODUCTION_URL || "armodi-web.vercel.app");
const direccion = { name: "direccion", transformIndexHtml: html => html.replaceAll("%SITIO%", SITIO) };

export default defineConfig({
  appType: "mpa",
  plugins: [direccion, estilosPrimero],
  server: { port: 4173, strictPort: true },
  preview: { port: 4174 },
  build: { rollupOptions: { input: ["index.html", "disena.html"] } },
});
