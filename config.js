/* =====================================================================
   CONFIGURACIÓN DE LA DEMO: todo lo que se cambia está aquí.
   Los datos con  real: "..."  salen de publicaciones de Armodi.
   Los que NO lo tienen son EJEMPLOS y la página los marca así.
   ===================================================================== */
window.ARMODI = {
  // Número que recibe los pedidos: solo dígitos, con código de país.
  whatsapp: "18099354841", // el que Armodi publica en su Instagram. CONFIRMAR.

  // PRECIOS DE EJEMPLO (RD$). Armodi debe dar los reales.
  precios: {
    moneda: "RD$",
    cuadroBase: 9000,
    cuadroPorM2: 21000,
    fibra: { mixto: 0, hilaza: 1500, yute: -1000 },
    marco: { negro: 4500, nogal: 5500, natural: 5000, ninguno: 0 },
    borlas: { ninguna: 0, cortas: 2500, largas: 3800 },
    borlaPorMetro: 4200,
    redondeo: 500
  },

  // Medidas en centímetros
  formas: {
    horizontal: { nombre: "Horizontal", tam: [
      { w: 180, h: 90, real: "Medida del Jakono" }, { w: 150, h: 75 }, { w: 120, h: 60 } ] },
    vertical: { nombre: "Vertical", tam: [
      { w: 91, h: 152, real: "Medida del Jolu, 36×60\"" }, { w: 75, h: 120 }, { w: 60, h: 90 } ] },
    cuadrado: { nombre: "Cuadrado", tam: [ { w: 120, h: 120 }, { w: 90, h: 90 }, { w: 60, h: 60 } ] },
    redondo: { nombre: "Redondo", tam: [ { w: 120, h: 120 }, { w: 90, h: 90 }, { w: 60, h: 60 } ] }
  },
  largosBorla: [
    { cm: 152, nombre: "60\"", real: "Largo de las Vilma" },
    { cm: 132, nombre: "52\"", real: "Largo del Entorchado" },
    { cm: 91, nombre: "36\"" }
  ],

  // Carta de colores (aproximados a partir de las fotos)
  colores: {
    arena: ["Arena", "#C7A67C"], crudo: ["Crudo", "#EFE9DC"], olivo: ["Olivo", "#5B6149"],
    rojo: ["Rojo", "#A3292F"], terracota: ["Terracota", "#A54C2E"], ocre: ["Ocre", "#B98B45"],
    nogal: ["Nogal", "#754731"], vino: ["Vino", "#57271F"], espresso: ["Espresso", "#38291F"],
    negro: ["Negro", "#23211F"], topo: ["Topo", "#A6978A"], gris: ["Gris", "#6B665F"],
    azul: ["Azul", "#3F5784"], botella: ["Botella", "#2C4738"]
  },
  paletas: {
    jakono: { nombre: "Jakono", c: ["arena", "crudo", "olivo", "rojo"] },
    jolu: { nombre: "Jolu", c: ["arena", "nogal", "rojo", "azul", "crudo"] },
    cibao: { nombre: "Cibao", c: ["espresso", "crudo", "terracota", "arena"] },
    trebol: { nombre: "Trébol", c: ["crudo", "topo", "gris", "vino"] },
    vilma: { nombre: "Vilma", c: ["crudo", "negro"] }
  }
};
