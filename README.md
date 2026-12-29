# Apilada: web de ejemplo para una hamburguesería

Demo de una página para un local gastronómico, con una hamburguesa 3D que se desarma al hacer scroll. El negocio, la dirección y los precios son ficticios.

## Qué incluye

- Portada 3D con las capas de la hamburguesa y sus etiquetas
- Armador interactivo que actualiza la hamburguesa y el precio
- Menú, carrito y pedido por WhatsApp
- Horarios con estado abierto o cerrado
- Diseño adaptado a celular y soporte para movimiento reducido

## Cómo verla

Abre `index.html` en el navegador. Necesita conexión para cargar Three.js y las tipografías. No requiere instalación ni compilación.

## Cómo adaptarla

| Archivo | Contenido |
|---|---|
| `datos.js` | Menú, precios, horarios, dirección y WhatsApp |
| `index.html` | Nombre visible y textos |
| `estilos.css` | Colores y diseño |
| `escena.js` | Ingredientes 3D y texturas |
| `app.js` | Animaciones, armador y pedido |

Si `whatsapp` está vacío en `datos.js`, funciona en modo demo: muestra el mensaje del pedido sin enviarlo.
