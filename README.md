# Terapia y Arte: sitio + panel /admin

Daniela edita el sitio desde **/admin**. Lo que guarda va a **Netlify Blobs**, no al repositorio, así que **sus cambios no generan deploys** (cada deploy a producción cuesta 15 créditos).

## Estructura

```
public/
  index.html        sitio (lee /api/content; si no hay nada guardado usa contenido.json)
  contenido.json    contenido inicial
  img/              fotos iniciales
  admin/index.html  panel de Daniela
netlify/functions/
  content.mjs       GET /api/content  (público, cacheado en el CDN hasta que se guarda)
  media.mjs         GET /media/*      (fotos subidas, cache inmutable)
  admin.mjs         /api/admin/*      (login, guardar, subir/borrar fotos, versiones)
netlify/lib/util.mjs  token firmado (HMAC) y helpers
```

## Publicar (una sola vez)

1. Subí esta carpeta a un repo de GitHub y conectalo en Netlify (**Add new project → Import from Git**).
   No hace falta un comando de build: `netlify.toml` ya publica `public/` y las funciones.
   *Ojo: Netlify Drop (arrastrar y soltar la carpeta) no sube funciones, así que no sirve para este proyecto.*
   Otra opción es usar la CLI: `npm i && npx netlify deploy --prod`.
2. En **Project configuration → Environment variables** agregá:
   - `ADMIN_PASSWORD`: la contraseña de Daniela.
   - `ADMIN_SECRET` (opcional): una cadena larga al azar. Si la cambiás, se cierran todas las sesiones abiertas.
3. Hacé un deploy más para que tome las variables. Después de eso, entrá a `https://<sitio>.netlify.app/admin`.

Mientras no se guarde nada desde el panel, el sitio muestra `contenido.json`. Desde el primer guardado manda lo que está en Blobs, y `contenido.json` queda solo como respaldo.

## Créditos que consume (plan Free: 300 por mes)

- **Guardar desde /admin:** 0 deploys. Solo ejecuta una función por un instante.
- **Visitas:** `/api/content` y `/media/*` se sirven desde el CDN, así que casi nunca ejecutan la función. Lo que se cobra son las requests y el ancho de banda, igual que en cualquier sitio estático.
- **Fotos:** el panel las achica antes de subirlas (WebP, 1800 px como máximo, unos 200 a 400 KB), para que no se gaste ancho de banda de más.
- **Deploys:** solo cuando vos cambies el código.

## Lo que puede hacer Daniela

- Editar la portada, la bienvenida, la sección Espacios, la galería general, Sobre mí, los testimonios y el contacto.
- En cada espacio: descripción larga con párrafos y **negrita**, secciones extra (texto, lista o etiquetas, con foto opcional), galería propia con lightbox, “¿Para quién es?”, preguntas frecuentes, datos, valores, texto del botón y mensaje de WhatsApp.
- Agregar, duplicar, ocultar, reordenar o borrar espacios.
- Subir varias fotos a la vez o elegir entre las que ya subió. Puede borrar las que no están en uso.
- Usar **Vista previa** antes de publicar.
- Recuperar alguna de las últimas 30 versiones desde **Versiones anteriores**.
- Si cierra el navegador sin guardar, el panel le ofrece recuperar el borrador.

## Desarrollo local

```
npm i
ADMIN_PASSWORD=prueba netlify dev
```
