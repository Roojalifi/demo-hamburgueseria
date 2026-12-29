// Todo lo que cambia de un cliente a otro está en este archivo.
const NEGOCIO = {
  nombre: "Apilada",
  whatsapp: "",            // Solo números, con código de país. Vacío = modo demo: muestra el mensaje sin enviarlo.
  direccion: "Calle del Mercado 128",
  mapa: "",                // Enlace de Google Maps. Vacío = no se muestra el botón.
  zonaHoraria: "America/Argentina/Buenos_Aires",
  moneda: "$",
  envio: 1500,
  // De domingo (0) a sábado (6). null = cerrado. Si cierra después de medianoche, se escribe igual: "00:30".
  horarios: [["19:00","23:30"], null, ["19:00","23:30"], ["19:00","23:30"], ["19:00","00:30"], ["19:00","01:30"], ["19:00","01:30"]]
};

// "capas" va de abajo hacia arriba, sin contar los panes. Con eso se dibuja la foto 3D de cada una.
const HAMBURGUESAS = [
  { id:"clasica", nombre:"La Clásica", precio:9800, texto:"Carne, cheddar, lechuga, tomate y salsa de la casa.", capas:["lechuga","tomate","carne","queso","salsa"] },
  { id:"doble", nombre:"Doble Cheddar", precio:12400, texto:"Dos medallones, doble cheddar, cebolla morada y pepinillos.", capas:["carne","queso","carne","queso","cebolla","pepino"] },
  { id:"panceta", nombre:"Ahumada", precio:12900, texto:"Carne, cheddar, panceta crocante, cebolla y salsa.", capas:["carne","queso","panceta","cebolla","salsa"] },
  { id:"huevo", nombre:"La del Domingo", precio:12600, texto:"Carne, cheddar, panceta y huevo a la plancha.", capas:["lechuga","carne","queso","panceta","huevo"] },
  { id:"fresca", nombre:"Huerta", precio:9200, texto:"Sin carne: doble tomate, cheddar, lechuga, cebolla y pepinillos.", capas:["lechuga","tomate","queso","tomate","cebolla","pepino"] },
  { id:"torre", nombre:"La Torre", precio:15900, texto:"Tres medallones, triple cheddar y panceta. Se come con las dos manos.", capas:["carne","queso","carne","queso","carne","queso","panceta"] }
];

const EXTRAS = [
  { titulo:"Para acompañar", items:[
    { id:"papas", nombre:"Papas rústicas", precio:4200, texto:"Con piel y sal gruesa" },
    { id:"papasc", nombre:"Papas con cheddar", precio:5600, texto:"Con panceta y verdeo" },
    { id:"aros", nombre:"Aros de cebolla", precio:4800, texto:"Ocho unidades, con salsa" } ] },
  { titulo:"Para tomar", items:[
    { id:"limonada", nombre:"Limonada", precio:2900, texto:"Menta y jengibre, 500 ml" },
    { id:"gaseosa", nombre:"Gaseosa", precio:2200, texto:"Lata de 354 ml" },
    { id:"cerveza", nombre:"Cerveza tirada", precio:3600, texto:"Rubia o roja, 500 ml" } ] }
];

// Armador: precio del pan y de cada ingrediente. min / max / ini = cantidades permitidas y cantidad inicial.
const ARMADOR = { base:4600, ingredientes:[
  { id:"carne", nombre:"Medallón de carne", precio:3400, min:0, max:3, ini:2 },
  { id:"queso", nombre:"Cheddar", precio:900, min:0, max:3, ini:2 },
  { id:"panceta", nombre:"Panceta", precio:1300, min:0, max:2, ini:1 },
  { id:"huevo", nombre:"Huevo", precio:1000, min:0, max:1, ini:0 },
  { id:"lechuga", nombre:"Lechuga", precio:400, min:0, max:2, ini:1 },
  { id:"tomate", nombre:"Tomate", precio:500, min:0, max:2, ini:1 },
  { id:"cebolla", nombre:"Cebolla morada", precio:400, min:0, max:2, ini:0 },
  { id:"pepino", nombre:"Pepinillos", precio:400, min:0, max:2, ini:1 },
  { id:"salsa", nombre:"Salsa de la casa", precio:500, min:0, max:1, ini:1 } ] };

// Hamburguesa de la portada, de abajo hacia arriba, con sus etiquetas.
const PORTADA = [
  ["panAbajo","Pan de papa","Tostado en manteca"],
  ["lechuga","Lechuga","Fresca y crocante"],
  ["tomate","Tomate","En rodajas gruesas"],
  ["carne","Carne","180 g a la plancha"],
  ["queso","Cheddar","Fundido sobre la carne"],
  ["cebolla","Cebolla morada","Cortada en aros"],
  ["pepino","Pepinillos","Encurtidos en casa"],
  ["salsa","Salsa","Receta de la casa"],
  ["panArriba","Pan con sésamo","Horneado cada día"]
];
