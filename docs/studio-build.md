# Studio: compilación local
El código React editable se encuentra en `studio-app.jsx`. La página `index.html` carga `studio-app.js` y `studio-tailwind.css` compilados desde el repositorio, sin Babel ni Tailwind CDN en el navegador.
1. `npm ci`
2. `npm run build:studio`
3. Actualizar TOCAQUI_BUILD y las versiones de los enlaces a los archivos que cambiaron; ejecutar las pruebas de `qa/`, y publicar el código fuente junto con los dos archivos generados.
No publicar node_modules. El lector QR usa el recurso local ya existente en `activar/assets/jsQR.min.js`, únicamente al abrir la cámara sin detector nativo.
Los letreros 10×15 son de una cara. Duplicar añade una segunda representación para impresión, sin crear registros ni cambiar los TAG originales.
