# Para Vicky 💗

El regalo para Vicky: calendario de sorpresas, 100 juegos de preguntas y arcade.

## Cómo está armado
- **El código** (index.html, app.js, arcade.js, data.js, styles.css, sw.js) está en este repo. Vercel lo publica solo cada vez que hacés `git push`.
- **Las fotos, videos y stickers** están en Bunny Storage (`portafolio-valentin/VISCTORIA/para-vicky/`). Los trae `api/f.js` con la variable de entorno `BUNNY_RO_KEY`.
- Todo el contenido que se edita (preguntas, sorpresas, palabras del ahorcado, textos) está en **data.js**.

## Para probar
- `?reset=1` → borra el progreso y arranca de cero.
- `?monedas=500` → te carga 500 moneditas para abrir sorpresas.
- `?hoy=2027-03-20` → simula que es ese día (abre las sorpresas con fecha hasta ese día).
- `?preview=1` → abre todas las sorpresas con fecha. `?preview=0` lo apaga.
