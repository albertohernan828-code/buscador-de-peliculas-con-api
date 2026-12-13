// Actividad 04: fetch, JSON, eventos y manipulación del DOM.
const $ = selector => document.querySelector(selector);
const genres = {28:'Acción',12:'Aventura',16:'Animación',35:'Comedia',80:'Crimen',99:'Documental',18:'Drama',10751:'Familia',14:'Fantasía',36:'Historia',27:'Terror',10402:'Música',9648:'Misterio',10749:'Romance',878:'Ciencia ficción',10770:'Película de TV',53:'Suspenso',10752:'Bélica',37:'Western'};
let movies = [], mode = 'popular', query = '', page = 1, totalPages = 1, controller, featured = null;
let favorites = [];
try { const saved = JSON.parse(localStorage.getItem('cinelab-favorites') || '[]'); if (Array.isArray(saved)) favorites = saved.filter(m=>m && Number.isInteger(m.id)); } catch {}
const imageURL = (path, size = 'w500') => typeof path === 'string' && /^\/[\w.-]+$/.test(path) ? `https://image.tmdb.org/t/p/${size}${path}` : '';
const year = m => (m.release_date || '').slice(0,4) || 'Sin año';
const rating = m => m.vote_count > 0 ? Number(m.vote_average).toFixed(1) : '—';
const title = m => m.title || m.original_title || 'Sin título';
const description = m => m.overview || 'Sinopsis no disponible en español.';
const genreNames = m => (m.genre_ids || []).map(id=>genres[id]).filter(Boolean).join(' · ') || 'Película';
function el(tag, cls, text) { const node = document.createElement(tag); if(cls) node.className=cls; if(text!==undefined) node.textContent=text; return node; }
function status(type, heading, message) { const s=$('#status'); s.hidden=false; s.className=`status ${type}`; s.querySelector('h3').textContent=heading; s.querySelector('p').textContent=message; s.querySelector('.state-icon').textContent=type==='error'?'!':'⌕'; }
function saveFavorite(m) {
    const exists=favorites.some(f=>f.id===m.id);
    favorites=exists?favorites.filter(f=>f.id!==m.id):[...favorites,m];
    try { localStorage.setItem('cinelab-favorites',JSON.stringify(favorites)); } catch {}
    render();
    const restored = [...document.querySelectorAll('.favorite')].find(b => b.getAttribute('aria-label') === `Favorito: ${title(m)}`);
    if (restored) restored.focus();
}
function poster(m) {
    const p=el('div','poster'); p.append(el('div','poster-fallback','▷  SIN CARÁTULA'));
    const url=imageURL(m.poster_path);
    if(url){const img=el('img');img.src=url;img.alt=`Carátula de ${title(m)}`;img.loading='lazy';img.addEventListener('error',()=>img.remove());p.append(img);}
    return p;
}
function details(m){
    const body=$('#detail-body'); body.replaceChildren();
    const content=el('div','detail-copy'); const heading=el('h2','',title(m)); heading.id='detail-title';
    content.append(el('p','eyebrow','FICHA CINEMATOGRÁFICA'),heading,el('p','genre',`${year(m)} · ★ ${rating(m)} · ${genreNames(m)}`),el('h3','','Sinopsis'),el('p','synopsis',description(m)));
    body.append(poster(m),content); $('#details').showModal();
}
function card(m){
    const article=el('article','movie');const p=poster(m);p.append(el('span','year',`★ ${rating(m)}`));
    const favorite=el('button','favorite',favorites.some(f=>f.id===m.id)?'♥':'♡');favorite.type='button';favorite.setAttribute('aria-label',`Favorito: ${title(m)}`);favorite.setAttribute('aria-pressed',String(favorites.some(f=>f.id===m.id)));favorite.addEventListener('click',()=>saveFavorite(m));p.append(favorite);
    const body=el('div','movie-body');body.append(el('p','genre',`${year(m)} · ${genreNames(m)}`),el('h3','',title(m)),el('p','synopsis',description(m)));
    const button=el('button','quiet detail-button','Ver información ↗');button.type='button';button.addEventListener('click',()=>details(m));body.append(button);article.append(p,body);return article;
}
function render(){
    const genre=$('#genre').value, sort=$('#sort').value;
    let visible=(mode==='favorites'?favorites:movies).filter(m=>genre==='all'||(m.genre_ids||[]).includes(Number(genre)));
    if(sort==='rating') visible.sort((a,b)=>(b.vote_average||0)-(a.vote_average||0));
    if(sort==='year') visible.sort((a,b)=>(b.release_date||'').localeCompare(a.release_date||''));
    $('#movies').replaceChildren(...visible.map(card));$('#fav-count').textContent=favorites.length;$('#count').textContent=`${visible.length} película${visible.length===1?'':'s'}`;
    if(visible.length){$('#status').hidden=true;}else if(mode==='favorites'){status('empty','Tu lista está vacía o sin coincidencias','Guarda películas con el botón de corazón o cambia el género.');}else{status('empty',movies.length?'No hay coincidencias con este género':'Película no encontrada','Prueba con otro título o cambia los filtros.');}
    $('#more').hidden=mode==='favorites'||page>=totalPages;
}
function setMode(next){mode=next;document.querySelectorAll('[data-mode]').forEach(b=>{b.classList.toggle('selected',b.dataset.mode===mode);b.setAttribute('aria-pressed',String(b.dataset.mode===mode));});$('#results-title').textContent=mode==='search'?`Resultados para “${query}”`:mode==='favorites'?'Mi lista.':mode==='now_playing'?'En cartelera.':'Películas populares.';}
function showFeature(m){if(!m)return;featured=m;const bg=imageURL(m.backdrop_path,'w1280');if(bg){$('#hero').style.setProperty('--backdrop',`url("${bg}")`);$('#hero').classList.add('has-backdrop');}else{$('#hero').classList.remove('has-backdrop');}$('#feature-title').textContent=title(m);$('#feature-meta').textContent=`${year(m)} · ★ ${rating(m)} / 10`;$('#feature').hidden=false;}
async function load(next='popular', term='', append=false){
    if(controller)controller.abort(); const current=new AbortController();controller=current;
    if(!append){query=term;page=1;totalPages=1;movies=[];$('#genre').value='all';setMode(next);$('#movies').replaceChildren();}
    if(mode==='favorites'){render();$('#movies').setAttribute('aria-busy','false');return;}
    if(mode==='search'&&!query.trim()){status('error','Escribe el nombre de una película','Ingresa un título antes de buscar.');$('#count').textContent='Sin búsqueda';$('#more').hidden=true;$('#movies').setAttribute('aria-busy','false');$('#query').focus();return;}
    const requestedPage=append?page+1:1;
    $('#movies').setAttribute('aria-busy','true');$('#more').hidden=true;status('loading','Consultando el catálogo…','Conectando con TMDB.');$('#count').textContent='Cargando…';
    const timeout=setTimeout(()=>current.abort(),18000);
    try {
        // Construimos la URL con el título y la página. fetch obtiene JSON del servidor.
        if(location.protocol==='file:') throw new Error('Abre la aplicación desde Vercel o un servidor local con la función API activa.');
        const params=new URLSearchParams({mode, q:query, page:String(requestedPage)});
        const response=await fetch(`/api/movies?${params}`,{signal:current.signal});
        let data;try{data=await response.json();}catch{throw new Error('La función API no está disponible. Abre el sitio publicado en Vercel.');}
        if(!response.ok)throw new Error(data.error||'Error de conexión.');
        if(!Array.isArray(data.results))throw new Error('Respuesta JSON inesperada.');
        if(controller!==current)return;
        page=requestedPage;totalPages=data.total_pages||1;movies=Array.from(new Map([...movies,...data.results].map(m=>[m.id,m])).values());
        if(mode==='popular'&&!append)showFeature(movies.find(m=>m.backdrop_path)||movies[0]);
        render();
    }catch(error){if(controller!==current)return;status('error','No pudimos obtener las películas',current.signal.aborted?'La consulta tardó demasiado. Inténtalo nuevamente.':error.message==='Failed to fetch'?'Comprueba tu conexión a Internet.':error.message||'Error de conexión.');$('#count').textContent='Error de consulta';if(append)$('#more').hidden=false;}
    finally{clearTimeout(timeout);if(controller===current)$('#movies').setAttribute('aria-busy','false');}
}
Object.entries(genres).sort((a,b)=>a[1].localeCompare(b[1],'es')).forEach(([id,name])=>{const option=el('option','',name);option.value=id;$('#genre').append(option);});
$('#search-form').addEventListener('submit',e=>{e.preventDefault();load('search',$('#query').value.trim());});
document.querySelectorAll('[data-query]').forEach(b=>b.addEventListener('click',()=>{$('#query').value=b.dataset.query;load('search',b.dataset.query);}));
document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>load(b.dataset.mode)));
$('#favorites-nav').addEventListener('click',()=>{load('favorites');$('#resultados').scrollIntoView();});
const filterResults=()=>{if($('#movies').getAttribute('aria-busy')!=='true' && (mode==='favorites'||movies.length))render();};
$('#genre').addEventListener('change',filterResults);$('#sort').addEventListener('change',filterResults);$('#more').addEventListener('click',()=>load(mode,query,true));
$('#feature-details').addEventListener('click',()=>{if(featured)details(featured);});$('#close-detail').addEventListener('click',()=>$('#details').close());
$('#details').addEventListener('click',e=>{if(e.target===$('#details'))$('#details').close();});
$('#fav-count').textContent=favorites.length;load();
