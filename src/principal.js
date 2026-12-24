/* Entrada de la página principal. El orden importa: primero la configuración. */
import "./config.js";
import "./comun.js";
import "./inicio.js";

// El dibujo de los tubos se carga después, para que la portada aparezca rápido
const dibujo = () => import("./motor.js").then(() => import("./telon.js"));
if (document.readyState === "complete") dibujo(); else addEventListener("load", dibujo);
