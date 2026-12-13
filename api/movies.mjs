// Función de servidor Vercel. El token nunca se envía al navegador.
export default async function handler(req, res) {
    if (req.method !== 'GET') return res.status(405).json({ error: 'Método no permitido.' });
    const token = process.env.TMDB_READ_TOKEN;
    if (!token) return res.status(503).json({ error: 'Falta configurar TMDB_READ_TOKEN en Vercel.' });
    const url = new URL(req.url, 'https://localhost');
    const mode = url.searchParams.get('mode') || 'popular';
    const query = (url.searchParams.get('q') || '').trim();
    const page = Number(url.searchParams.get('page') || '1');
    const paths = { popular: '/movie/popular', now_playing: '/movie/now_playing', search: '/search/movie' };
    if (!Object.hasOwn(paths, mode) || !Number.isInteger(page) || page < 1 || page > 20 || (mode === 'search' && (!query || query.length > 120))) {
        return res.status(400).json({ error: 'Consulta inválida.' });
    }
    const upstream = new URL('https://api.themoviedb.org/3' + paths[mode]);
    upstream.searchParams.set('language', 'es-MX');
    upstream.searchParams.set('page', String(page));
    if (mode === 'search') { upstream.searchParams.set('query', query); upstream.searchParams.set('include_adult', 'false'); }
    try {
        const response = await fetch(upstream, { headers: { Authorization: `Bearer ${token.trim()}`, Accept: 'application/json' }, signal: AbortSignal.timeout(12000) });
        if (!response.ok) {
            const message = response.status === 401 || response.status === 403 ? 'TMDB rechazó la credencial del servidor.' : response.status === 429 ? 'Demasiadas consultas. Intenta más tarde.' : 'TMDB no pudo responder.';
            return res.status(response.status === 429 ? 429 : 502).json({ error: message });
        }
        const data = await response.json();
        if (!Array.isArray(data.results)) return res.status(502).json({ error: 'Respuesta inesperada de TMDB.' });
        res.setHeader('Cache-Control', 'public, s-maxage=120, stale-while-revalidate=300');
        return res.status(200).json({ results: data.results.filter(m => !m.adult), total_pages: Math.min(Number(data.total_pages) || 1, 20) });
    } catch { return res.status(502).json({ error: 'No se pudo conectar con TMDB. Intenta nuevamente.' }); }
}
