# CineLab — Buscador de películas con TMDB
Actividad 04 de Frontend. HTML, CSS y JavaScript nativos; búsqueda con fetch(), JSON, DOM, manejo de errores, géneros, favoritos locales y diseño responsive.

## Publicación
1. Subir el contenido de esta carpeta a un repositorio público de GitHub. Mantener `api/movies.mjs` dentro de `api/`.
2. Importar el repositorio en Vercel (Framework Preset: Other). Sin build command; Output Directory: raíz del proyecto.
3. Añadir la variable de entorno de servidor `TMDB_READ_TOKEN` con el API Read Access Token propio de TMDB. Nunca subir el valor a GitHub. No usar prefijo VITE_.
4. Deploy. Si se agrega la variable después de publicar, redeploy.
5. Abrir la URL de Vercel y probar la búsqueda, catálogo, errores, géneros y favoritos. GitHub Pages no ejecuta funciones de servidor; usar Vercel para la web y GitHub para entregar el código.

## Prueba local opcional
Instalar Node.js y ejecutar `npx vercel dev` tras vincular el proyecto a Vercel y configurar las variables de desarrollo (o crear un `.env.local` local ignorado por Git). Abrir la URL que indique la terminal. Abrir index.html directamente solo muestra la interfaz y un mensaje de configuración.

## Arquitectura
`script.js` llama mediante fetch a `/api/movies`; `api/movies.mjs` valida las consultas y llama a TMDB con el token del servidor. El endpoint es público y limitado a búsquedas, populares y cartelera; no sustituye una solución de control de abuso para producción.

## Créditos
This product uses the TMDB API but is not endorsed or certified by TMDB. https://www.themoviedb.org/
