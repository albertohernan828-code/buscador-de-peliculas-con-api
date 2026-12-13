
// Servidor de desarrollo local de CineLab.
// No requiere instalar paquetes adicionales.

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import movies from './api/movies.mjs';

// Archivos públicos permitidos.
// El archivo .env.local nunca se entrega al navegador.

const archivos = {
    '/': ['index.html', 'text/html; charset=utf-8'],
    '/index.html': ['index.html', 'text/html; charset=utf-8'],
    '/styles.css': ['styles.css', 'text/css; charset=utf-8'],
    '/script.js': ['script.js', 'text/javascript; charset=utf-8']
};

// Creamos el servidor local.

const servidor = createServer(async (req, res) => {
    try {
        const ruta = new URL(req.url, 'http://localhost').pathname;

        // Conectamos con nuestra API de películas.

        if (ruta === '/api/movies') {

            res.status = codigo => {
                res.statusCode = codigo;
                return res;
            };

            res.json = datos => {
                res.setHeader(
                    'Content-Type',
                    'application/json; charset=utf-8'
                );

                res.end(JSON.stringify(datos));

                return res;
            };

            return await movies(req, res);
        }

        // Bloqueamos el acceso a archivos privados.

        if (!Object.hasOwn(archivos, ruta)) {
            res.writeHead(404);
            return res.end('No encontrado');
        }

        // Cargamos HTML, CSS y JavaScript.

        const [archivo, tipo] = archivos[ruta];

        const contenido = await readFile(
            new URL(archivo, import.meta.url)
        );

        res.writeHead(200, {
            'Content-Type': tipo
        });

        res.end(contenido);

    } catch {

        if (!res.headersSent) {
            res.writeHead(500);
        }

        res.end('Error del servidor local');
    }
});

// Manejo de errores del servidor.

servidor.on('error', error => {
    console.error('No se pudo iniciar:', error.message);
});

// Iniciamos CineLab en el puerto 3000.

servidor.listen(3000, '127.0.0.1', () => {

    console.log('CineLab listo: http://localhost:3000');

    console.log(
        process.env.TMDB_READ_TOKEN?.trim()
            ? 'Token configurado (sin mostrarlo).'
            : 'Falta TMDB_READ_TOKEN en .env.local'
    );

});
