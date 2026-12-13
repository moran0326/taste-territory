import { createFootprints, periods, periodName } from './territory-relief.js?v=3';
import { drawTerrain, mapView, projectMap, groundPoint, surfacePoint, elevationPixels, albumAnchor } from './territory-particles.js?v=4';
import { loadProduct } from './load-product.js';
import { createListeningJournal } from './listening-journal.js?v=integrated-1';
import { HomeMemories } from './home-memories.js';
import { createCatalog } from './catalog-model.js';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const paths={home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',library:'<path d="M4 3v18M9 3v18M14 4l5-1 4 17-5 1Z"/>',play:'<path d="m7 3 15 9-15 9Z"/>',pause:'<path d="M5 3h5v18H5zM14 3h5v18h-5z"/>',next:'<path d="m4 4 12 8-12 8Z" fill="currentColor" stroke="none"/><path d="M19 4v16"/>',prev:'<path d="m20 4-12 8 12 8Z" fill="currentColor" stroke="none"/><path d="M5 4v16"/>',back:'<path d="m15 5-7 7 7 7"/>',arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',plus:'<path d="M12 4v16M4 12h16"/>',minus:'<path d="M4 12h16"/>',check:'<path d="m5 12 4 4L19 6"/>',checkCircle:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',more:'<circle cx="4" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="20" cy="12" r="1"/>',bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M9 21h6"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',volume:'<path d="M3 9h4l5-4v14l-5-4H3ZM16 8q5 4 0 8m3-11q8 7 0 14"/>',device:'<rect x="3" y="3" width="13" height="14" rx="1"/><path d="M6 21h7"/><rect x="17" y="9" width="5" height="12" rx="1"/>',queue:'<path d="M3 5h17M3 10h17M3 15h8m5-1 6 4-6 4Z"/>',expand:'<path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/>',down:'<path d="m5 9 7 7 7-7"/>',download:'<circle cx="12" cy="12" r="9"/><path d="M12 6v12m-4-4 4 4 4-4"/>',shuffle:'<path d="M3 6h3c5 0 7 12 12 12h3m-4-4 4 4-4 4M3 18h3c2 0 4-3 6-6s4-6 6-6h3m-4-4 4 4-4 4"/>',repeat:'<path d="M4 8a4 4 0 0 1 4-4h12m-4-3 4 3-4 3M20 16a4 4 0 0 1-4 4H4m4-3-4 3 4 3"/>',compass:'<circle cx="12" cy="12" r="9"/><path d="m16 8-3 5-5 3 3-5Z"/>',orbit:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5"/><circle cx="12" cy="12" r="2.5"/>',focus:'<circle cx="12" cy="12" r="5"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.1"/>',history:'<path d="M3 5v5h5M3 10a9 9 0 1 1 1 7"/><path d="M12 7v5l4 2"/>',sort:'<path d="M4 6h16M4 12h12M4 18h8"/>',pin:'<path d="m9 3 12 12-4 1-3 4-4-6-6-4 4-3ZM3 21l6-6"/>',music:'<path d="M9 18V5l12-3v13M9 8l12-3"/><ellipse cx="5.5" cy="18" rx="3.5" ry="3"/><ellipse cx="17.5" cy="15" rx="3.5" ry="3"/>',share:'<path d="M12 16V2m-5 5 5-5 5 5M5 12H3v10h18V12h-2"/>'};
const icon=(n,small=false)=>`<svg class="icon ${n} ${small?'small':''}" viewBox="0 0 24 24" aria-hidden="true">${paths[n]||paths.music}</svg>`;
const logo=`<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="currentColor"/><g fill="none" stroke="var(--color-black)" stroke-width="2.3" stroke-linecap="round"><path d="M7 11q10-4 19 2M8 16q9-3 16 2M10 21q7-2 12 1"/></g></svg>`;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,f){try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const product=await loadProduct().catch(error=>{$('#app').innerHTML='<main class="empty"><h1>Let’s get your music ready.</h1><p>Start the local server and reload this page.</p></main>';throw error});
const catalog=createCatalog(product),music=catalog.music,WORLD=product.world,regionAnchors=product.regions,relations=product.routes;
const journal=createListeningJournal(localStorage,product.playlists);
const syncPlaylists=()=>{catalog.playlists.clear();journal.playlists().forEach(p=>catalog.playlists.set(p.id,p))};syncPlaylists();
const allPlaylists=()=>journal.playlists().sort((a,b)=>{const recent=journal.events().filter(e=>e.type==='added').map(e=>e.playlistId).reverse();const rank=id=>recent.includes(id)?recent.indexOf(id):-1;return (rank(a.id)<0?999:rank(a.id))-(rank(b.id)<0?999:rank(b.id))});
const footprints = createFootprints(product);
const byId=id=>catalog.record(id)||music[0];
const homeFocus=product.defaultFocus;
const state={page:'home',id:homeFocus,focus:homeFocus,tab:'home',previous:[],filter:'All',search:'',year:'Now',selected:null,map:{scale:.95,x:0,y:0,ready:false},track:store.get('tt-mark-v2-track',product.recent[0]),playing:false,elapsed:0,saved:store.get('tt-mark-v2-saved',product.saved),savedAlbums:store.get('tt-mark-v2-albums',product.savedAlbums||[]),following:store.get('tt-mark-v2-following',product.following),shuffle:false,repeat:false,volume:.65,previewGain:1,muted:false,now:false,queue:false,modal:null,recordingsId:null,libraryFilter:'All',origin:'search',arrivedFrom:null,trail:[],queueContext:null};
const homeMemories=new HomeMemories({music,icon,resolve:byId,historySessions:product.sessions,resurfaced:product.resurfacing,play:(id)=>play(id),playSequence:(ids,title,index)=>playSequence(ids,title,index),getPlayback:()=>({track:state.track,playing:state.playing,context:state.queueContext})});
let activeListen=null;
function flushListen(){if(activeListen?.seconds>=5){journal.event('listened',{trackId:activeListen.id,seconds:Math.round(activeListen.seconds),source:activeListen.source});activeListen.seconds=0}}
window.addEventListener('pagehide',flushListen);
const audio=new Audio();function applyAudioVolume(){audio.volume=state.volume*(state.previewGain??1);audio.muted=!!state.muted}applyAudioVolume();audio.preload='none';
const fmt=t=>`${Math.floor((t||0)/60)}:${String(Math.floor((t||0)%60)).padStart(2,'0')}`;
const current=()=>byId(state.track);const duration=()=>Number.isFinite(audio.duration)?audio.duration:30;
const nav=(page,id,opts={})=>{flushListen();if(['home','search','library'].includes(page))state.experienceId=null;if(['home','search','library','collection'].includes(page))state.discoveryOrigin=null;if(!opts.back)state.previous.push({page:state.page,id:state.id,tab:state.tab,collection:state.collection});state.page=page;state.id=id?(page==='artist'?byId(id).artistId:page==='album'?byId(id).albumId:id):state.id;if(['home','search','library'].includes(page))state.tab=page;if(page==='territory'){state.tab='search';state.origin=opts.origin||'search';state.selected=null;state.arrivedFrom=null;state.trail=[];state.year=opts.year||'Now';state.comparison='2024';state.peel=0;state.map.ready=false;state.map.scale=.95;state.map.yaw=-.12;state.map.pitch=.64;state.map.orbit=false;state.map.overview=!(opts.focus&&opts.focus!==homeFocus);state.focus=opts.focus||homeFocus}state.search='';state.queue=false;state.recordingsId=null;render();};
function back(){const p=state.previous.pop();if(p){state.page=p.page;state.id=p.id;state.tab=p.tab;state.collection=p.collection;render()}else nav('home')}
const img=(src,alt,cls='')=>`<img class="${cls}" src="${esc(src)}" alt="${esc(alt)}" loading="lazy" draggable="false">`;
const art=a=>a.cover||a.portrait;
const pill=(text,action,active=false)=>`<button class="pill ${active?'active':''}" data-action="${action}">${text}</button>`;
const footer=()=>`<div class="footer-note"><span>Spotify concept · Thesis interaction prototype</span><button data-action="about">About this experience</button></div>`;
function header(title,profile=true){return `<div class="page-head">${profile?'<button class="mobile-profile" data-action="about" aria-label="About your demo profile">M</button>':''}<h1>${title}</h1><div class="greeting"><span>Made for Mark</span><button data-action="history" aria-label="Recently played">${icon('history')}</button><button data-action="notifications" aria-label="Updates">${icon('bell')}</button></div></div>`}
function miniMap(){return `<div class="mini-territory" aria-hidden="true">${['mkgee','dijon','sampha'].map(id=>{const a=byId(id);return `<span class="mini-artist">${img(a.portrait,a.name)}<span>${esc(a.name)}</span></span>`}).join('')}<span class="mini-region">Your current listening</span></div>`}
const playlistCard=id=>{const p=catalog.playlists.get(id);if(!p)return '';return `<button class="music-card playlist-card" data-action="playlist" data-id="${id}"><div class="playlist-art">${p.ids.slice(0,4).map(t=>img(art(byId(t)),byId(t).album)).join('')||'<span>♫</span>'}</div><b>${esc(p.title)}</b><p>${p.collaborative?'Mark + Evan':'By Mark'} · ${p.ids.length} songs</p></button>`};
const card=(a,kind='album',sub)=>`<button class="music-card ${kind==='artist'?'artist':''}" data-action="${kind==='artist'?'artist':'album'}" data-id="${kind==='artist'?a.artistId:a.albumId}"><div class="art">${img(kind==='artist'?a.portrait:art(a),kind==='artist'?a.name:a.album)}<span class="card-play">${icon('play')}</span></div><b>${esc(kind==='artist'?a.name:sub?.title||a.album)}</b><p>${esc(sub?.description||(kind==='artist'?'Artist':a.artistName||a.name))}</p></button>`;
const shelf=(title,ids,kind='album',subtitle='')=>ids.length?`<section><div class="section-head"><div><h2>${title}</h2>${subtitle?`<p class="shelf-note">${subtitle}</p>`:''}</div><button class="text-button" data-action="showall" data-ids="${ids.join(',')}" data-title="${esc(title)}" data-kind="${kind}">Show all</button></div><div class="music-grid">${ids.map(id=>kind==='playlist'?playlistCard(id):card(byId(id),kind)).join('')}</div></section>`:'';
function originHere(id){const a=byId(id);if(state.page==='territory'){const from=state.selected&&state.selected!==a.artistId?state.selected:state.arrivedFrom;return {kind:'territory',artistId:a.artistId,fromArtistId:from||null,year:state.year}}if(['artist','album'].includes(state.page)&&state.discoveryOrigin?.artistId===a.artistId)return {...state.discoveryOrigin};const e=(product.musicExperiences||[]).find(e=>e.id===state.experienceId);if(e&&(state.page==='album'&&e.targetType==='album'&&e.targetId===state.id||state.page==='collection'&&e.targetType==='playlist'&&e.targetId===state.collection?.playlistId))return {kind:'experience',episodeId:e.id};return {kind:state.page}}
function originForAddition(id){id=byId(id).trackId;return state.playbackOrigin?.trackId===id?state.playbackOrigin.origin:originHere(id)}
function originLabel(origin){if(!origin)return '';if(origin.kind==='territory'){const from=catalog.artists.get(origin.fromArtistId),to=catalog.artists.get(origin.artistId);return from&&to?'From '+from.name+' to '+to.name:'Found in Taste Territory'}if(origin.kind==='experience'){const e=(product.musicExperiences||[]).find(e=>e.id===origin.episodeId);return e?.eyebrow||''}return ''}
function sidebarPlaylistIds(){const edited=journal.events().filter(e=>e.type==='added').reverse().map(e=>e.playlistId);return [...new Set([...edited,'playlist-walk','playlist-late','playlist-try','playlist-studio1','playlist-evan','playlist-three'])].filter(id=>catalog.playlists.has(id)).slice(0,6)}
function experienceContext(){const matches=e=>state.page==='album'&&e.targetType==='album'&&e.targetId===state.id||state.page==='collection'&&e.targetType==='playlist'&&e.targetId===state.collection?.playlistId;const episodes=product.musicExperiences||[];const e=episodes.find(e=>e.id===state.experienceId&&matches(e))||episodes.find(matches);if(!e)return '';const chosen=current();const keep=(state.page==='album'&&chosen.albumId===state.id||state.page==='collection'&&state.collection?.ids?.includes(chosen.trackId))?chosen:byId(e.trackId);return `<aside class="experience-context"><small>${esc(e.eyebrow)}</small><b>${esc(e.title)}</b><p>${esc(e.copy)}</p><div><button class="text-button" data-action="artist-territory" data-id="${keep.artistId}">${icon('compass',true)} See where this leads</button><button class="text-button" data-action="add-playlist" data-id="${keep.trackId}" aria-label="Add ${esc(keep.track)} to playlist">${icon('plus',true)}<span>Keep ${esc(keep.track)}</span></button></div></aside>`}
function restoreAddFocus(){const id=state.returnFocus;requestAnimationFrame(()=>$(`[data-action="add-playlist"][data-id="${id}"]`)?.focus({preventScroll:true}))}
function closeModal(){const wasAdding=state.modal==='add-playlist';state.modal=null;state.keepScroll=true;render();if(wasAdding)restoreAddFocus()}
function playlistDialog(){const a=byId(state.addTrack);return `<div class="modal-backdrop" data-dismiss="modal"><section class="info-modal playlist-dialog" role="dialog" aria-modal="true" aria-labelledby="modal-title"><button class="sheet-close" data-action="close-modal" aria-label="Close">${icon('close')}</button><h2 id="modal-title">Add to playlist</h2><div class="adding-track">${img(art(a),a.album)}<span><b>${esc(a.track)}</b><small>${esc(a.artistName)} · ${esc(a.album)}</small></span></div><div class="create-playlist"><label for="new-playlist-title">New playlist</label><div><input id="new-playlist-title" maxlength="80" placeholder="Give it a name" autocomplete="off"><button class="pill outline" data-action="create-and-add">Create & add</button></div></div><div class="playlist-destinations">${allPlaylists().map(p=>`<button class="library-item" data-action="add-to" data-id="${p.id}" ${p.ids.includes(a.trackId)?'disabled':''}>${p.ids[0]?img(art(byId(p.ids[0])),p.title):'<span class="liked-art">♫</span>'}<span><b>${esc(p.title)}</b><small>${p.ids.includes(a.trackId)?'Already added':p.ids.length+' songs'}</small></span>${icon(p.ids.includes(a.trackId)?'check':'plus',true)}</button>`).join('')}</div></section></div>`}
function openReturned(trackId,playlistId){const p=catalog.playlists.get(playlistId);state.focusTrack=trackId;if(p){state.collection={title:p.title,ids:p.ids,tracks:true,playlistId:p.id,limit:Math.max(80,p.ids.indexOf(trackId)+1)};nav('collection')}else nav('album',byId(trackId).albumId)}
function returningMarkup(){const events=journal.events().filter(e=>e.type==='added'||e.type==='listened').reverse(),seen=new Set(),items=events.filter(e=>{if(seen.has(e.trackId))return false;seen.add(e.trackId);return true}).slice(0,5);if(!items.length)return '';return `<section class="return-listening"><div class="section-head"><div><h2>Pick up where you left off</h2><p class="shelf-note">Recent listening and songs you kept.</p></div></div><div class="return-recordings">${items.map(e=>{const a=byId(e.trackId),added=journal.events().filter(v=>v.type==='added'&&v.trackId===e.trackId).at(-1),p=catalog.playlists.get(added?.playlistId);return `<button class="return-recording" data-action="return-track" data-id="${a.trackId}" data-playlist="${p?.id||''}">${img(art(a),a.album)}<span><small>${p?'Added to '+esc(p.title):'You listened here'}</small><b>${esc(a.track)}</b><span>${esc(a.artistName)}</span>${originLabel(added?.origin)?`<span class="return-origin">${esc(originLabel(added.origin))}</span>`:''}</span>${icon('arrow',true)}</button>`}).join('')}</div></section>`}
function experiencesMarkup(){return `<section class="music-experiences"><div class="section-head"><div><h2>Still on your list</h2><p class="shelf-note">A share, a note, a place to start again.</p></div></div><div class="experience-grid">${(product.musicExperiences||[]).map(e=>{const a=byId(e.trackId);return `<button class="experience-card" data-action="open-experience" data-id="${e.id}">${img(art(a),a.album)}<span><small>${esc(e.eyebrow)}</small><b>${esc(e.title)}</b><span>${esc(e.copy)}</span></span>${icon('arrow',true)}</button>`}).join('')}</div></section>`}
function connectionMarkup(a){const routes=(product.listeningRoutes||[]).filter(r=>r.artistIds.includes(a.artistId));if(!routes.length)return '';const r=routes.find(r=>state.arrivedFrom&&r.artistIds.includes(state.arrivedFrom))||routes[0];const pairIds=r.artistIds[0]!==r.artistIds[1]&&r.artistIds[1]===a.artistId?[...r.trackIds].reverse():r.trackIds;return `<details class="listening-connection" data-connection="${r.id}" ${state.openConnections?.has(r.id)?'open':''}><summary>${r.artistIds[0]===r.artistIds[1]?'Hear another version':'Hear this connection'} ${icon('volume',true)}</summary><p class="connection-title">${esc(r.title)}</p><p>${esc(r.prompt)}</p><div class="comparison-pair">${pairIds.map((id,i)=>{const t=byId(id);return `<div><button data-action="compare-play" data-id="${id}" data-route="${r.id}" aria-label="Play ${esc(t.track)} by ${esc(t.artistName)}">${img(art(t),t.album)}<span><small>${i?'THEN TRY':'START HERE'}</small><b>${esc(t.track)}</b><span>${esc(t.artistName)} · ${esc(t.album)}</span></span>${icon(state.playing&&state.track===id?'pause':'play',true)}</button><div class="comparison-actions"><button class="text-button" data-action="add-playlist" data-id="${id}">${icon('plus',true)} Add to playlist</button>${t.artistId!==a.artistId?`<button class="text-button" data-action="follow-relation" data-id="${t.artistId}" data-from="${a.artistId}">Find artist ${icon('arrow',true)}</button>`:''}</div></div>`}).join('')}</div>${r.sourceUrl?`<a class="text-button" href="${esc(r.sourceUrl)}" target="_blank" rel="noreferrer">About the re-recording ↗</a>`:''}<small class="connection-note">Compare two preview excerpts. Follow what you hear.</small></details>`}

function home(){const quick=['playlist-walk','playlist-late','playlist-gym','playlist-studio1','playlist-try','playlist-sunday'];const greeting=new Intl.DateTimeFormat('en-US',{hour:'numeric',hour12:false,timeZone:'America/New_York'}).format(new Date());const hour=Number(greeting);let content='';if(state.filter==='All'||state.filter==='Music'){content=`<div class="quick-grid">${quick.map(id=>{const p=catalog.playlists.get(id);return `<button class="quick-card" data-action="playlist" data-id="${id}">${p.ids[0]?img(art(byId(p.ids[0])),p.title):'<span>♫</span>'}<span>${esc(p.title)}</span></button>`}).join('')}</div>${homeMemories.momentsMarkup()}${returningMarkup()}${experiencesMarkup()}${shelf('Your recent rotation',product.rotation.slice(0,10),'artist')}${homeMemories.sequenceMarkup()}${shelf('Made room for these',allPlaylists().filter(p=>p.ids.length).slice(6,16).map(p=>p.id),'playlist')}${shelf('A little outside your usual',['tinariwen','gillian','horace','alicecoltrane','natalia','anoushka'].filter(id=>catalog.artists.has(id)),'album','Start somewhere you haven’t spent much time.')}`;}else content='<section class="empty"><h2>A moment for the music.</h2><p>Your music is waiting in the Music tab.</p></section>';return `<div class="page">${header(hour<12?'Good morning':hour<17?'Good afternoon':'Good evening')}<div class="filters">${['All','Music','Podcasts'].map(t=>`<button class="pill ${state.filter===t?'active':''}" data-action="home-filter" data-value="${t}">${t}</button>`).join('')}</div>${content}${footer()}</div>`}
const categories=[['Made For You','purple','mkgee'],['Indie','red','men'],['R&B & Soul','rose','sampha'],['Hip-Hop','orange','kendrick'],['Rock','red','radiohead'],['Jazz','orange','milesdavis'],['Electronic','purple','bonobo'],['Classical','blue','debussy'],['Country & Roots','gold','dolly'],['Metal','red','gojira'],['Reggae & Dub','teal','bobmarley'],['Latin','orange','natalia'],['Acoustic','gold','nickdrake'],['Ambient','blue','nala'],['Strings & rhythm','teal','fela'],['Voice & Raga','rose','anoushka']];
function results(query,map=false){const q=query.trim();if(!q)return '';const found=catalog.search(q);if(map){const ids=[...new Set([...found.artists,...found.albums,...found.tracks].map(a=>a.artistId))].slice(0,18);return ids.map(id=>{const a=byId(id);return `<button class="library-item artist" data-action="map-focus" data-id="${a.artistId}">${img(a.portrait,a.artistName)}<span><b>${esc(a.artistName)}</b><small>Focus on the map · ${esc(regions.find(r=>r[0]===a.region)?.[1]||'')}</small></span></button>`}).join('')||'<p class="empty">No matches in this catalog.</p>'}if(!found.artists.length&&!found.albums.length&&!found.tracks.length)return `<div class="empty"><h2>No matches for “${esc(query)}”</h2><p>Try another artist, album, or song.</p></div>`;return `${found.artists.length?'<h2 class="search-group-title">Artists</h2>':''}${found.artists.map(a=>`<button class="library-item artist" data-action="artist" data-id="${a.artistId}">${img(a.portrait,a.name)}<span><b>${esc(a.name)}</b><small>Artist · ${a.albumIds.length} releases</small></span></button>`).join('')}${found.albums.length?'<h2 class="search-group-title">Albums & EPs</h2>':''}${found.albums.map(a=>`<button class="library-item" data-action="album" data-id="${a.albumId}">${img(art(a),a.album)}<span><b>${esc(a.album)}</b><small>${esc(a.artistName)}</small></span></button>`).join('')}${found.tracks.length?'<h2 class="search-group-title">Songs</h2>':''}${found.tracks.map(a=>`<button class="library-item" data-action="play" data-id="${a.trackId}">${img(art(a),a.album)}<span><b>${esc(a.track)}</b><small>${esc(a.name)} · ${esc(a.album)}</small></span><span class="result-kind">${icon('play',true)}</span></button>`).join('')}`}
function search(){return `<div class="page plain">${header('Search')}<label class="search-field">${icon('search')}<input id="search-input" type="search" placeholder="What do you want to listen to?" aria-label="Search artists, albums, and songs" value="${esc(state.search)}" autocomplete="off"></label><div id="search-results" class="search-results">${state.search?results(state.search):''}</div><div id="search-discovery" ${state.search?'hidden':''}><button class="return-card explore-entry" data-action="territory"><div class="return-copy"><div class="eyebrow">${icon('compass',true)} A different way to discover</div><h2>Explore<br>your taste.</h2><p>Start with the sounds you know.<br>See where they take you.</p><span class="return-link">Enter your territory ${icon('arrow')}</span></div>${miniMap()}</button><div class="section-head"><h2>Browse all</h2></div><div class="browse-grid">${categories.map(([name,color,id])=>`<button class="category" style="--category:var(--color-${color})" data-action="category" data-value="${name}"><b>${name}</b>${img(art(byId(id)),name)}</button>`).join('')}</div></div>${footer()}</div>`}
function library(){const filter=state.libraryFilter;const showP=filter==='All'||filter==='Playlists',showA=filter==='All'||filter==='Artists',showB=filter==='All'||filter==='Albums';return `<div class="page plain">${header('Your Library')}<div class="filters">${['All','Playlists','Artists','Albums'].map(t=>`<button class="pill ${filter===t?'active':''}" data-action="library-filter" data-value="${t}">${t}</button>`).join('')}</div><div class="library-list">${showP?`<button class="library-item" data-action="liked"><span class="liked-art">♥</span><span><b>Liked Songs</b><small>Playlist · ${state.saved.length} songs</small></span></button>${allPlaylists().map(p=>`<button class="library-item" data-action="playlist" data-id="${p.id}">${p.ids[0]?img(art(byId(p.ids[0])),p.title):'<span class="liked-art">♫</span>'}<span><b>${esc(p.title)}</b><small>Playlist · ${p.collaborative?'Mark + Evan':'Mark'} · ${p.ids.length} songs</small></span></button>`).join('')}`:''}${showA?state.following.map(id=>{const a=byId(id);return `<button class="library-item artist" data-action="artist" data-id="${a.artistId}">${img(a.portrait,a.name)}<span><b>${esc(a.name)}</b><small>Artist</small></span></button>`}).join(''):''}${showB?state.savedAlbums.map(id=>{const a=byId(id);return `<button class="library-item" data-action="album" data-id="${a.albumId}">${img(art(a),a.album)}<span><b>${esc(a.album)}</b><small>Album · ${esc(a.artistName)}</small></span></button>`}).join(''):''}</div>${footer()}</div>`}
const regions=regionAnchors;
const overviewGroups=[['Voices, soul & pop','soul',3200,650],['Beats & electronics','beats',4800,650],['Jazz & open forms','jazz',4200,1800],['Piano & orchestral','classical',6000,1400],['Guitars & song','indie',2600,2300],['Acoustic & roots','roots',950,2800],['Heavy & abrasive','heavy',2500,4300],['Bass & echo','dub',5900,3500],['Strings & pulse','interlocking',4500,4100],['Song & dance','latin',850,1000],['Voice & resonance','southasia',7100,2500]];
function familiarity(a){return state.year==='Now'?a.familiarity:(a.history?.[state.year]??a.familiarity*.3)}
function territoryAlbums(artist){
  const listened = [...(footprints.record(artist.id,state.year)?.tracks || [])];
  listened.sort((a,b)=>b[1].localeCompare(a[1]));
  return [...new Set([...listened.map(([id])=>byId(id).albumId),...artist.albumIds])].slice(0,3);
}
function territory(){return `<section class="territory-page"><div class="territory-top"><div class="territory-heading"><button class="round back" data-action="back" aria-label="Back">${icon('back')}</button><div><div class="eyebrow">Made for you</div><h1>Taste Territory</h1></div><button class="info-btn" data-action="map-info" aria-label="How Taste Territory works">${icon('info')}</button></div><div class="territory-subhead"><p>See where your listening has taken you.</p><label class="map-search">${icon('search')}<input id="map-search" type="search" placeholder="Find an artist or album" aria-label="Find and focus an artist or album"></label></div></div><div id="map-search-results" class="map-search-results" hidden></div><div class="map-stage" id="map-stage" tabindex="0" role="region" aria-label="Interactive music territory. Drag to pan, use plus and minus to zoom, arrow keys to move, or switch on Rotate view to orbit with drag or arrow keys."><canvas class="terrain-mesh" id="terrain-mesh" aria-hidden="true"></canvas><div id="map-world" class="map-world">${Array.from({length:5},()=>'<button class="summit-label" data-action="select-artist" hidden><b></b><small></small></button>').join('')}${overviewGroups.map(([label,id,x,y])=>`<button class="world-region" data-action="region-focus" data-id="${id}" style="left:${x}px;top:${y}px"><b>${label}</b><small>Move closer to explore</small></button>`).join('')}${regions.map(([id,label,x,y,description])=>`<button class="region-label" data-action="region-focus" data-id="${id}" style="left:${x}px;top:${y}px" aria-label="Explore ${label}"><span class="region-faces">${music.filter(a=>a.region===id).sort((a,b)=>b.familiarity-a.familiarity).slice(0,3).map(a=>img(a.portrait,a.name)).join('')}</span><b>${label}</b><small>${music.filter(a=>a.region===id).length} artists · ${description.split(',')[0].toLowerCase()}</small></button>`).join('')}${(product.subregions||[]).map(b=>`<button class="subregion-label" data-action="subregion-focus" data-id="${b.id}" style="left:${b.x}px;top:${b.y}px" aria-label="Explore ${esc(b.name)}">${esc(b.name)}</button>`).join('')}${music.map(a=>`<button class="artist-node ${a.landmark?'landmark':''}" data-action="select-artist" data-id="${a.id}" style="left:${a.x}px;top:${a.y}px" aria-label="Explore ${esc(a.name)}">${img(a.portrait,a.name)}<b>${esc(a.name)}</b><span class="artist-sound">${esc(a.tags?.slice(0,2).join(' · ')||'')}</span></button>${territoryAlbums(a).map((id,i)=>{const album=byId(id);return `<button class="map-album" data-action="album" data-id="${id}" data-artist-id="${a.artistId}" data-slot="${i}" style="left:${a.x+83}px;top:${a.y+52}px" aria-label="Open ${esc(album.album)}">${img(art(album),album.album)}<span>${esc(album.album)}</span></button>`}).join('')}`).join('')}</div><div class="map-overlay-top"><div class="map-status" id="map-status">Around your current listening</div><div class="history" aria-label="Listening history"><label>Viewing <select id="map-period" aria-label="Listening period">${periods.map(p=>`<option value="${p}" ${p===state.year?'selected':''}>${periodName(p)}</option>`).join('')}</select></label><label>Peel back <select id="compare-period" aria-label="Compare with year">${periods.filter(p=>p!==state.year).map(p=>`<option value="${p}" ${p===state.comparison?'selected':''}>${periodName(p)}</option>`).join('')}</select></label></div></div><div class="relief-seam" aria-hidden="true"><span>↔</span></div><div class="art-title" aria-hidden="true"><span>Mark’s listening</span><strong>${periodName(state.year)}</strong></div><div class="map-controls"><button class="round map-orbit" data-action="rotate-map" aria-label="Rotate view" aria-pressed="${!!state.map.orbit}">${icon('orbit',true)}</button><button class="round" data-action="zoom-in" aria-label="Zoom in to artists and albums">${icon('plus',true)}</button><button class="round" data-action="zoom-out" aria-label="Zoom out to musical regions">${icon('minus',true)}</button><button class="round" data-action="recenter" aria-label="Return to your current footprint">${icon('focus',true)}</button></div><div class="map-caption" id="map-caption"></div><div class="peel-controls history"><div><label for="map-peel"><i></i> <span id="past-period-name">${periodName(state.comparison)}</span></label><span id="surface-period-name">${periodName(state.year)}</span></div><input id="map-peel" type="range" min="0" max="100" value="${state.peel||0}" aria-label="Peel back to reveal comparison period"><button data-action="toggle-peel">${state.peel?'Close comparison':'Peel to compare'}</button></div><p class="relief-key">Drag to roam · Rotate to change angle · More listening days, denser sand</p><div id="sheet-root"></div></div></section>`}
function sheet(a){const neighbors=nearby(a),from=state.arrivedFrom?byId(state.arrivedFrom):null;return `<aside class="artist-sheet" aria-label="${esc(a.name)} artist preview"><div class="sheet-header">${img(a.portrait,a.name)}<div><div class="eyebrow">${a.kind==='composer'?(familiarity(a)>.6?'Composer · a familiar sound':'Composer · a new direction'):familiarity(a)>.6?'A familiar sound':'A little further from your usual'}</div><h2>${esc(a.name)}</h2></div><button class="sheet-close" data-action="close-sheet" aria-label="Close artist preview">${icon('close',true)}</button></div>${from?`<button class="arrival-copy" data-action="follow-relation" data-id="${from.id}" data-from="${a.id}">${icon('back',true)}<span>From ${esc(from.name)}<small>${esc(sharedSound(from,a))}</small></span></button>`:`<p class="sound-copy">${a.subregionName?esc(a.subregionName)+'<br>':''}${esc(a.tags?.join(' · ')||'')}</p>`}<div class="sheet-actions"><button class="pill outline" data-action="follow" data-id="${a.id}">${state.following.includes(a.id)?'Following':'Follow'}</button><button class="text-button" data-action="artist" data-id="${a.id}">Open artist</button><button class="play-btn" data-action="play" data-id="${a.id}" aria-label="${state.playing&&state.track===(a.trackId||a.id)?'Pause':'Play'} ${esc(a.name)}">${icon(state.playing&&state.track===(a.trackId||a.id)?'pause':'play')}</button></div>${listeningEvidence(a)}${connectionMarkup(a)}<div class="sheet-listening"><div><div class="sheet-section"><b>Popular</b><span class="muted">Preview</span></div><button class="sheet-track" data-action="play" data-id="${a.id}">${img(art(a),a.album)}<span><b>${esc(a.track)}</b><small>${esc(a.performerName&&a.kind==='composer'?a.performerName:a.name)}</small></span>${icon('play')}</button></div><div><div class="sheet-section"><b>Album</b></div><button class="sheet-track" data-action="album" data-id="${a.id}">${img(art(a),a.album)}<span><b>${esc(a.album)}</b><small>Explore this release</small></span>${icon('arrow')}</button></div></div><div class="nearby-heading"><button data-action="nearby" data-id="${a.id}">Explore nearby ${icon('arrow',true)}</button><span>Stay nearby, or follow an edge.</span></div><div class="nearby-sounds">${neighbors.slice(0,3).map(b=>`<button class="nearby-choice" data-action="follow-relation" data-id="${b.id}" data-from="${a.id}" aria-label="Explore ${esc(b.name)} from ${esc(a.name)}">${img(b.portrait,b.name)}<b class="${b.name.length>12?'long-name':''}">${esc(b.name)}</b><span class="direction-caption">${esc(directionCaption(a,b))}</span><small>${esc(sharedSound(a,b))}</small></button>`).join('')}</div></aside>`}
function nearby(a){a=byId(a.artistId||a.id);const direct=relations.filter(r=>r[0]===a.id).map(r=>r[1]),reverse=relations.filter(r=>r[1]===a.id).map(r=>r[0]);const edges=(product.routeDetails||[]).filter(r=>r.from===a.id||r.to===a.id);const other=r=>r.from===a.id?r.to:r.from;const within=edges.filter(r=>r.kind==='within').map(other),bridges=edges.filter(r=>r.kind==='bridge').map(other);const distance=b=>Math.hypot(b.x-a.x,b.y-a.y);const close=music.filter(b=>b.id!==a.id).sort((u,v)=>distance(u)-distance(v)).map(b=>b.id);return [...new Set([within[0],bridges[0],within[1],...within,...bridges,...direct,...reverse,...close])].filter(id=>id&&id!==a.id&&catalog.artists.has(id)).slice(0,4).map(byId)}
function directionCaption(a,b){if(a.subregion&&a.subregion===b.subregion)return 'In '+a.subregionName;if(a.region===b.region)return 'Another side of this sound';return 'Toward '+(regions.find(r=>r[0]===b.region)?.[1]||'a new sound')}

function sharedSound(a,b){const relation=relations.find(r=>(r[0]===a.id&&r[1]===b.id)||(r[1]===a.id&&r[0]===b.id));if(relation)return relation[2];const tags=a.tags?.filter(t=>b.tags?.includes(t))||[];return tags.length?tags.slice(0,2).join(' · '):'A neighboring shade of sound'}
function nextNeighbor(a){const options=nearby(a);return options.find(b=>b.id!==state.arrivedFrom&&!state.trail.slice(-5).includes(b.id))||options.find(b=>b.id!==state.arrivedFrom)||options[0]}
function subregionFocus(id){const b=product.subregions.find(b=>b.id===id),stage=$('#map-stage');if(!b||!stage)return;cancelMapFlight(stage);state.selected=null;state.arrivedFrom=null;state.map.scale=.95;centerMap(stage,b.x,b.y,stage.clientWidth/2,stage.clientHeight*.50);updateSheet(false);applyMap(true)}
function regionFocus(id){const artists=music.filter(a=>a.region===id);if(!artists.length)return;const stage=$('#map-stage');cancelMapFlight(stage);const cx=artists.reduce((v,a)=>v+a.x,0)/artists.length,cy=artists.reduce((v,a)=>v+a.y,0)/artists.length;state.selected=null;state.arrivedFrom=null;state.map.scale=stage.clientWidth<768?.75:.86;centerMap(stage,cx,cy,stage.clientWidth/2,stage.clientHeight*.51);updateSheet();applyMap(true)}
function trackRow(a,n=1){const versions=catalog.recordingsFor(a.trackId),kept=state.page==='collection'&&state.collection?.playlistId?journal.addition(state.collection.playlistId,a.trackId):null;return `<div class="track-line" data-track-id="${a.trackId}"><button class="playlist-add" data-action="add-playlist" data-id="${a.trackId}" aria-label="Add ${esc(a.track)} to playlist">${icon('plus',true)}</button><button class="track-row ${state.track===(a.trackId||a.id)&&state.playing?'playing':''}" data-action="play" data-id="${a.trackId}"><span>${state.track===a.trackId&&state.playing?'♫':n}</span>${img(art(a),a.album)}<span><b>${esc(a.track)}</b><small>${esc(a.name)}${a.recordingKind&&a.recordingKind!=='Release version'?' · '+esc(a.recordingKind):''}</small>${originLabel(kept?.origin)?`<small class="kept-origin">${esc(originLabel(kept.origin))}</small>`:''}</span><span>${fmt(a.duration)}</span></button>${versions.length>1?`<button class="recording-options" data-action="recordings" data-id="${a.trackId}" aria-label="Other recordings of ${esc(a.track)}" title="Other recordings and releases">${icon('library',true)}<span>${versions.length}</span></button>`:''}</div>`}
function closeRecordings(){const id=state.recordingsId;state.recordingsId=null;state.keepScroll=true;render();$(`.recording-options[data-id="${id}"]`)?.focus({preventScroll:true})}
function recordingsPanel(){const anchor=byId(state.recordingsId),versions=catalog.recordingsFor(anchor.trackId);const ordered=[...versions].sort((a,b)=>(b.trackId===anchor.trackId?10:0)+(b.recordingKind!=='Release version'?2:0)-((a.trackId===anchor.trackId?10:0)+(a.recordingKind!=='Release version'?2:0)));return `<div class="recordings-backdrop" data-dismiss="recordings"><section class="recordings-dialog" role="dialog" aria-modal="true" aria-labelledby="recordings-title"><div class="recordings-heading"><div><div class="eyebrow">Another way to hear it</div><h2 id="recordings-title">Other recordings & releases</h2></div><button class="round" data-action="close-recordings" aria-label="Close other recordings">${icon('close',true)}</button></div><div class="recordings-anchor">${img(art(anchor),anchor.album)}<div><b>${esc(product.recordingGroups.find(g=>g.id===anchor.recordingGroupId)?.title||anchor.track)}</b><p>${esc(anchor.artistName)}</p></div></div><p class="recordings-note">A live performance, another interpretation, or the song on a different release.</p><div class="recordings-list">${ordered.map(a=>{const b=catalog.albumFor(a.albumId);return `<article class="recording-option ${state.track===a.trackId&&state.playing?'is-playing':''}"><button class="recording-play" data-action="play" data-id="${a.trackId}" aria-label="${state.track===a.trackId&&state.playing?'Pause':'Play'} ${esc(a.track)} from ${esc(a.album)}">${img(art(a),a.album)}<span class="recording-play-icon">${icon(state.track===a.trackId&&state.playing?'pause':'play',true)}</span></button><div class="recording-description"><span class="recording-kind">${esc(a.recordingKind)}${a.trackId===anchor.trackId?' · Selected':''}</span><b>${esc(a.track)}</b><span>${esc(a.performerName)}</span><button data-action="album" data-id="${a.albumId}">${esc(a.album)} · ${esc(b.releaseDate?.slice(0,4)||'')}</button></div><small>${fmt(a.duration)}</small></article>`}).join('')}</div></section></div>`}

function artist(){const a=byId(state.id),neighbors=nearby(a),songs=catalog.popular(a.id);return `<div><div class="artist-hero" style="--hero:url('${esc(a.portrait)}')"><button class="round hero-back" data-action="back" aria-label="Back">${icon('back')}</button><div class="verified">${icon('checkCircle')} ${a.kind==='composer'?'Composer':'Artist'}</div><h1>${esc(a.name)}</h1><p class="muted">${esc(regions.find(r=>r[0]===a.region)?.[1]||'Music')} · ${a.albumIds.length} releases to explore</p></div><div class="detail-body"><div class="detail-actions"><button class="play-btn" data-action="play-sequence" data-ids="${songs.map(t=>t.trackId).join(',')}" data-title="${esc(a.name)}" aria-label="Play ${esc(a.name)}">${icon(state.playing&&current().artistId===a.id?'pause':'play')}</button><button class="pill outline" data-action="follow" data-id="${a.id}">${state.following.includes(a.id)?'Following':'Follow'}</button><button class="territory-link" data-action="artist-territory" data-id="${a.id}">${icon('compass',true)} Explore nearby</button></div><h2>Start here</h2><div class="track-list">${songs.slice(0,5).map((t,i)=>trackRow(t,i+1)).join('')}</div>${shelf('Discography',a.albumIds)}${shelf('Live & other recordings',a.albumIds.filter(id=>catalog.albums.get(id)?.recordingKind&&catalog.albums.get(id).recordingKind!=='Release version'))}${shelf('Explore nearby',neighbors.map(v=>v.id),'artist')}${footer()}</div></div>`}
function album(){const a=byId(state.id),b=catalog.albumFor(state.id),songs=catalog.tracksFor(state.id);return `<div><div class="album-hero"><button class="round hero-back" data-action="back" aria-label="Back">${icon('back')}</button>${img(art(a),a.album)}<div><div class="eyebrow">${songs.length<7?'Release':'Album'}</div><h1>${esc(a.album)}</h1><p><button data-action="artist" data-id="${a.artistId}">${esc(b.artistCredit)}</button> <span class="muted"> · ${esc(b.releaseDate?.slice(0,4)||'')} · ${songs.length} songs${b.recordingKind!=='Release version'?' · '+esc(b.recordingKind):''}</span></p></div></div><div class="detail-body">${experienceContext()}<div class="detail-actions"><button class="play-btn" data-action="play-sequence" data-ids="${songs.map(t=>t.trackId).join(',')}" data-title="${esc(a.album)}" aria-label="Play ${esc(a.album)}">${icon(state.playing&&current().albumId===a.albumId?'pause':'play')}</button><button class="like-btn ${state.savedAlbums.includes(a.albumId)?'saved':''}" data-action="save-album" data-id="${a.albumId}" aria-label="${state.savedAlbums.includes(a.albumId)?'Remove album from':'Save album to'} your library">${icon(state.savedAlbums.includes(a.albumId)?'checkCircle':'plus')}</button><button class="territory-link" data-action="artist-territory" data-id="${a.artistId}">${icon('compass',true)} Find on your territory</button></div><div class="side-tools"><span># &nbsp; Title</span>${icon('clock',true)}</div>${songs.map((t,i)=>trackRow(t,i+1)).join('')}<div class="album-meta">${esc(b.artistCredit)}${b.partial?'<br>Some items from this release are unavailable in this catalog.':''}${b.recordingNote?'<br>'+esc(b.recordingNote):''}${b.recordingSourceUrl?`<br><a href="${esc(b.recordingSourceUrl)}" target="_blank" rel="noreferrer">About this recording</a>`:''}<br>Audio previews provided courtesy of iTunes<br><a href="${esc(b.sourceUrl)}" target="_blank" rel="noreferrer">Open this release in Apple Music</a></div>${shelf('More from '+esc(a.artistName),catalog.artistFor(a.id).albumIds.filter(id=>id!==a.albumId))}${footer()}</div></div>`}
function collection(){const c=state.collection||{title:'Liked Songs',ids:state.saved,tracks:true};const ids=c.ids||[],limit=c.limit||80;return `<div class="page plain"><div class="page-head"><button class="round" data-action="back" aria-label="Back">${icon('back')}</button><h1>${esc(c.title)}</h1></div>${experienceContext()}${c.tracks?`<p class="collection-meta">${c.playlistId?'Mark':'Your library'} · ${ids.length} songs</p>${ids.length?`<div class="detail-actions"><button class="play-btn" data-action="play-sequence" data-ids="${ids.join(',')}" data-title="${esc(c.title)}" aria-label="Play ${esc(c.title)}">${icon(state.playing&&state.queueContext?.title===c.title?'pause':'play')}</button></div><div class="track-list">${ids.slice(0,limit).map((id,i)=>trackRow(byId(id),i+1)).join('')}</div>${ids.length>limit?'<button class="pill outline" data-action="more-tracks">Show more songs</button>':''}`:'<div class="empty"><h2>Make room for something new.</h2><p>This playlist is waiting for its first song.</p></div>'}`:`<div class="music-grid collection-grid">${ids.slice(0,limit).map(id=>c.kind==='playlist'?playlistCard(id):card(byId(id),c.kind||'album')).join('')}</div>${ids.length>limit?'<button class="pill outline" data-action="more-tracks">Show more releases</button>':''}`}${footer()}</div>`}
function sidebar(){return `<aside class="sidebar"><button class="side-nav ${state.tab==='home'?'active':''}" data-action="home">${icon('home')} Home</button><button class="side-nav ${state.tab==='search'?'active':''}" data-action="search">${icon('search')} Search</button><div class="library-heading"><button class="side-nav" style="padding:0" data-action="library">${icon('library')} Your Library</button><button data-action="library" aria-label="Open your library">${icon('plus',true)}</button></div><div class="side-chips">${pill('Playlists','side-playlists')}${pill('Artists','side-artists')}</div><div class="side-tools"><button data-action="library" aria-label="Search your library">${icon('search',true)}</button><span>Recents ${icon('sort',true)}</span></div><button class="library-item" data-action="liked"><span class="liked-art">♥</span><span><b>Liked Songs</b><small>Playlist · ${state.saved.length} songs</small></span></button>${sidebarPlaylistIds().map(id=>{const p=catalog.playlists.get(id);return `<button class="library-item" data-action="playlist" data-id="${id}">${p.ids[0]?img(art(byId(p.ids[0])),p.title):'<span class="liked-art">♫</span>'}<span><b>${esc(p.title)}</b><small>Playlist · ${p.collaborative?'Mark + Evan':'Mark'}</small></span></button>`}).join('')}<p class="sidebar-note">Your next favorite might be<br>a little outside your usual.</p></aside>`}
function transport(){return `<div class="transport"><button class="${state.shuffle?'active':''}" data-action="shuffle" aria-label="Shuffle" aria-pressed="${state.shuffle}">${icon('shuffle',true)}</button><button data-action="previous-track" aria-label="Previous track">${icon('prev',true)}</button><button class="main-play" data-action="toggle-play" aria-label="${state.playing?'Pause':'Play'}">${icon(state.playing?'pause':'play')}</button><button data-action="next-track" aria-label="Next track">${icon('next',true)}</button><button class="${state.repeat?'active':''}" data-action="repeat" aria-label="Repeat" aria-pressed="${state.repeat}">${icon('repeat',true)}</button></div>`}
function progress(){return `<div class="progress-row"><span class="elapsed">${fmt(state.elapsed)}</span><input class="range seek" type="range" min="0" max="30" step=".1" value="${state.elapsed}" aria-label="Playback position"><span class="audio-duration">0:30</span></div>`}
function player(){const a=current();return `<footer class="player"><div class="playing-track" data-action="now" role="button" tabindex="0" aria-label="Open Now Playing">${img(art(a),a.album)}<span class="playing-title"><b>${esc(a.track)}</b><small>${esc(a.name)}</small></span></div><button class="like-btn ${state.saved.includes(a.id)?'saved':''}" data-action="save" data-id="${a.id}" aria-label="${state.saved.includes(a.id)?'Remove from':'Save to'} your library">${icon(state.saved.includes(a.id)?'checkCircle':'plus',true)}</button><div class="player-middle">${transport()}${progress()}</div><div class="player-tools"><button data-action="queue" aria-label="Open queue">${icon('queue',true)}</button><button class="extra" data-action="devices" aria-label="Connect to a device">${icon('device',true)}</button><button data-action="mute" aria-label="${state.muted?'Unmute':'Mute'}">${icon('volume',true)}</button><input class="range volume" type="range" min="0" max="1" step=".01" value="${state.volume}" aria-label="Volume"><button class="extra" data-action="now" aria-label="Open Now Playing">${icon('expand',true)}</button></div><button class="mobile-play" data-action="toggle-play" aria-label="${state.playing?'Pause':'Play'}">${icon(state.playing?'pause':'play')}</button><div class="mobile-progress"><span style="width:${state.elapsed/30*100}%"></span></div></footer>`}
function nowPlaying(){const a=current();return `<section class="now-playing" role="dialog" aria-modal="true" aria-label="Now Playing"><div class="now-header"><button data-action="close-now" aria-label="Close Now Playing">${icon('down')}</button><div>${state.queueContext?'PLAYING FROM YOUR LIBRARY':'PLAYING FROM ALBUM'}<br><b>${esc(state.queueContext?.title||a.album)}</b></div><button data-action="queue" aria-label="Queue">${icon('queue')}</button></div>${img(art(a),a.album,'now-art')}<div class="now-details"><div class="now-title"><div><h2>${esc(a.track)}</h2><p><button data-action="now-artist" data-id="${a.id}">${esc(a.name)}</button></p></div><button class="like-btn ${state.saved.includes(a.id)?'saved':''}" data-action="save" data-id="${a.id}" aria-label="Save track">${icon(state.saved.includes(a.id)?'checkCircle':'plus')}</button></div>${progress()}${transport()}<div class="now-bottom"><button data-action="add-playlist" data-id="${a.trackId}" aria-label="Add to playlist">${icon('plus')} Add to playlist</button><button data-action="devices" aria-label="Devices">${icon('device',true)}</button><button data-action="queue" aria-label="Queue">${icon('queue',true)}</button></div><p class="preview-label">30-second listening preview</p></div></section>`}
function modal(){if(state.modal==='add-playlist')return playlistDialog();let title='A little more about this space.',body='<p>This is an independent thesis prototype exploring a new way to discover music within Spotify’s product language.</p><p>You are exploring Mark’s fictional listening archive, alongside a real catalog of a growing set of musical landmarks and thousands of recordings. His listening changes the green footprint; the underlying geography stays fixed. Dates, playlists and listening are authored study data. Catalog metadata and artwork come from Apple, with artist portraits from Deezer. Audio uses previews.</p><p>Built for wandering, finding a familiar feeling, and pressing play.</p><p>Your new playlist additions and listening stay on this browser, separately from Mark’s study archive.</p><button class="pill outline" data-action="reset-exploration">Reset this browser’s exploration</button><button class="pill outline" data-action="undo-exploration">Undo last reset</button>';if(state.modal==='map'){title='The music is the geography.';body='<p>Similar sounds live near each other. A continuous landscape holds the same geography across years.</p><p>Denser particles show where you listened on more days. The height and color describe the terrain. Choose a second year and drag the peel to compare the same places.</p><p>Zoom from regions into artists and albums. Drag to move between neighborhoods at any scale, or turn on Rotate view to change your angle. Tap an artist to listen or explore nearby. Open an artist to see recordings from the periods you’re comparing.</p><p>Your activity shows where you have been. You decide what it means.</p>'}if(state.modal==='devices'){title='Listening on this browser.';body='<p>Your audio previews play through this browser. Use the volume control to adjust playback.</p><p>This local prototype does not connect to a Spotify account or external devices.</p>'}return `<div class="modal-backdrop" data-dismiss="modal"><section class="info-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><button class="sheet-close" data-action="close-modal" aria-label="Close">${icon('close')}</button><span class="green">${icon(state.modal==='map'?'compass':'music')}</span><h2 id="modal-title">${title}</h2>${body}<button class="pill primary" data-action="close-modal">${state.modal==='map'?'Let’s wander':'Got it'}</button></section></div>`}
function queue(){return `<aside class="queue-panel" role="dialog" aria-label="Listening queue"><button class="sheet-close" data-action="queue" aria-label="Close queue">${icon('close')}</button><h2>Queue</h2><p>Now playing</p>${queueItem(current())}<p style="margin-top:28px">${state.queueContext?'Next in queue':'Next from nearby'}</p>${(state.queueContext?state.queueContext.ids.slice(state.queueContext.ids.indexOf(state.track)+1).map(byId):nearby(current())).map(queueItem).join('')}</aside>`}
function queueItem(a){return `<button class="library-item" data-action="play" data-id="${a.id}">${img(art(a),a.album)}<span><b>${esc(a.track)}</b><small>${esc(a.name)}</small></span></button>`}
function render(){const oldScroll=$('.main')?.scrollTop||0,oldSheetScroll=$('.artist-sheet')?.scrollTop||0;const mapReady=state.page==='territory'&&state.map.ready;$('#app').innerHTML=`<header class="topbar"><button class="brand" data-action="home" aria-label="Spotify Home">${logo}<span>Spotify</span></button><div class="top-center"><button class="round top-home" data-action="home" aria-label="Home">${icon('home')}</button><label class="global-search">${icon('search')}<input id="global-search" type="search" placeholder="What do you want to play?" aria-label="Search music" autocomplete="off">${icon('library',true)}</label></div><div class="top-actions"><button class="text-button install" data-action="about">${icon('download',true)} Local listening</button><button data-action="notifications" aria-label="Updates">${icon('bell',true)}</button><button class="avatar" data-action="about" aria-label="About your demo profile">M</button></div></header><div class="layout">${sidebar()}<main class="main ${state.page==='territory'?'territory-main':''}">${({home,search,library,territory,artist,album,collection}[state.page]||home)()}${state.queue?queue():''}</main></div>${player()}<nav class="bottom-nav" aria-label="Main navigation">${[['home','Home'],['search','Search'],['library','Your Library']].map(([key,label])=>`<button class="${state.tab===key?'active':''}" data-action="${key}" ${state.tab===key?'aria-current="page"':''}>${icon(key)}<span>${label}</span></button>`).join('')}</nav>${state.now?nowPlaying():''}${state.modal?modal():''}${state.recordingsId?recordingsPanel():''}`;if(state.page==='territory'){setupMap(mapReady);if(state.selected)updateSheet();if(state.keepScroll&&$('.artist-sheet'))$('.artist-sheet').scrollTop=oldSheetScroll}bindInputs();if(state.focusTrack){const tid=state.focusTrack;state.focusTrack=null;requestAnimationFrame(()=>{const row=$(`.track-row[data-id="${tid}"]`);row?.closest('.track-line')?.classList.add('just-returned');row?.scrollIntoView?.({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});row?.focus({preventScroll:true})})}homeMemories.bind();homeMemories.syncPlayback();if(state.keepScroll){$('.main').scrollTop=oldScroll;state.keepScroll=false}if(state.modal||state.now||state.recordingsId){requestAnimationFrame(()=>$('.recordings-dialog button,.info-modal button,.now-header button')?.focus())}}
function bindInputs(){$('#search-input')?.addEventListener('input',e=>{state.search=e.target.value;$('#search-results').innerHTML=results(state.search);$('#search-discovery').hidden=!!state.search});$('#global-search')?.addEventListener('input',e=>{const value=e.target.value;if(state.page!=='search'){state.page='search';state.tab='search';state.search=value;render();const input=$('#search-input');input.focus();input.setSelectionRange(value.length,value.length)}else{state.search=value;$('#search-input').value=value;$('#search-results').innerHTML=results(value);$('#search-discovery').hidden=!!value}});$('#map-search')?.addEventListener('input',e=>{const root=$('#map-search-results');root.innerHTML=results(e.target.value,true);root.hidden=!e.target.value.trim()});$$('.seek').forEach(el=>el.addEventListener('input',e=>{audio.currentTime=Number(e.target.value);state.elapsed=audio.currentTime;updateProgress()}));$$('.volume').forEach(el=>el.addEventListener('input',e=>{state.volume=Number(e.target.value);applyAudioVolume()}));}
function cameraView(stage,scale=state.map.scale) {
  return mapView(Math.max(.01,scale),Math.max(1,stage.clientWidth),Math.max(1,stage.clientHeight),state.map);
}
function atMapPoint(x,y,view= cameraView($('#map-stage')),lift=surfacePoint(x,y)){
  const {scale,x:left,y:top}=state.map;
  return projectMap(view,left+x*scale,top+y*scale,elevationPixels(lift,scale));
}
function centerMap(stage,worldX,worldY,screenX,screenY){
  const [x,y]=groundPoint(cameraView(stage),screenX,screenY,elevationPixels(surfacePoint(worldX,worldY),state.map.scale));
  state.map.x=x-worldX*state.map.scale;
  state.map.y=y-worldY*state.map.scale;
}
function updateRelief(stage,moving=false,grain=0){
  const {scale}=state.map;
  const peel=state.peel||0;
  stage.classList.toggle('overview-relief',scale<.57);
  stage.style.setProperty('--peel',peel+'%');
  stage.classList.toggle('is-peeled',!!peel);
  $('.relief-seam',stage).hidden=!peel||peel===100;
  const canvas=$('#terrain-mesh');
  const view=cameraView(stage);
  canvas.dataset.period=state.year;
  canvas.dataset.comparison=peel?state.comparison:'';
  canvas.dataset.rendered=String(drawTerrain(canvas,product,footprints,view,state.map,state.year,state.comparison,peel,moving,grain));
  const input=$('#map-peel');
  input.value=peel;
  input.setAttribute('aria-valuetext',`${peel}% of ${periodName(state.comparison)} revealed`);
  $('.peel-controls button',stage).textContent=peel?'Close comparison':'Peel to compare';
  $('.art-title strong',stage).textContent=periodName(peel===100?state.comparison:state.year);
  $('#surface-period-name').textContent=periodName(state.year);
  $('#past-period-name').textContent=periodName(state.comparison);
}
function changeFootprintPeriod(){
  const period=$('#map-period').value;
  state.year=period;
  if (state.comparison===period) state.comparison=periods.find(p=>p!==period);
  render();
  $('#map-period').focus({preventScroll:true});
}
function listeningEvidence(artist){
  const periodList=state.peel?[state.year,state.comparison]:[state.year];
  return `<section class="listening-evidence"><h3>Your listening here</h3>${periodList.map(period=>{
    const record=footprints.record(artist.id,period);
    const tracks=[...(record?.tracks||[])].sort((a,b)=>b[1].localeCompare(a[1])).slice(0,3);
    return `<div><h4>${periodName(period)}</h4><p>${record?`${record.dates.size} listening days · ${record.tracks.size} recordings`:'No listening in this period'}</p>${tracks.map(([id,date])=>`<button data-action="play" data-id="${id}">${icon('play',true)}<span>${esc(byId(id).track)}</span><time datetime="${date}">${date}</time></button>`).join('')}</div>`;
  }).join('')}</section>`;
}
function setupMap(keep){const stage=$('#map-stage');if(!keep&&state.map.overview){
  const scale=Math.max(.06,Math.min(.42,stage.clientWidth/(WORLD.width*.70),stage.clientHeight/(WORLD.height*.60)));
  state.map.scale=scale;centerMap(stage,WORLD.width*.49,WORLD.height*.43,stage.clientWidth*.49,stage.clientHeight*.50);state.map.ready=true;
 }else if(!keep){const a=byId(state.focus||homeFocus);centerMap(stage,a.x,a.y,stage.clientWidth/2,stage.clientHeight*.53);state.map.ready=true}applyMap();
 $('#map-period').addEventListener('change',changeFootprintPeriod);
 $('#compare-period').addEventListener('change',e=>{state.comparison=e.target.value;state.peel=state.peel||48;applyMap();if(state.selected)updateSheet(false)});
 stage.classList.toggle('map-rotating',!!state.map.orbit);
 const requestMotion=(labels)=>{
   if(!labels&&!stage.peelFrame){
     
     stage.peelFrame=requestAnimationFrame(()=>{
       stage.peelFrame=0;
       if(stage.isConnected)updateRelief(stage,true);
     });
   }else if(labels&&!stage.mapFrame){
     stage.mapFrame=requestAnimationFrame(()=>{
       stage.mapFrame=0;
       if(stage.isConnected)applyMap(false,true);
     });
   }
   stage.classList.add('map-in-motion');
   clearTimeout(stage.restTimer);
   stage.restTimer=setTimeout(()=>{
     if(!stage.isConnected)return;
     stage.classList.remove('map-in-motion');
     applyMap();
   },115);
 };
 stage.requestMapMotion=requestMotion;
 const setPeel=value=>{
   const wasOpen=!!state.peel;
   state.peel=value;
   requestMotion(false);
   if(wasOpen!==!!state.peel&&state.selected)updateSheet(false)
 };
 $('#map-peel').addEventListener('input',e=>setPeel(Number(e.target.value)));
 const seam=$('.relief-seam',stage);
 let peelGrab=0;
 seam.addEventListener('pointerdown',e=>{
   const rect=stage.getBoundingClientRect();
   peelGrab=e.clientX-rect.left-state.peel*rect.width/100;
   seam.setPointerCapture(e.pointerId);
 });
 seam.addEventListener('pointermove',e=>{
   if (!seam.hasPointerCapture(e.pointerId)) return;
   const rect=stage.getBoundingClientRect();
   setPeel(Math.max(2,Math.min(98,Math.round(100*(e.clientX-rect.left-peelGrab)/rect.width))));
 });
 const pointers=new Map();
 let dragged=false, last=null, pinch=null;
 stage.addEventListener('pointerdown',e=>{
   if(e.button!==0||e.target.closest('.artist-sheet,.map-controls,.history,.map-status,.relief-seam'))return;
   cancelMapFlight(stage);
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(pointers.size===1){dragged=false;last={x:e.clientX,y:e.clientY};}
   if(pointers.size===2){
     const [a,b]=[...pointers.values()];
     pinch={distance:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),scale:state.map.scale};
   }
   if(!e.target.closest('button')){stage.setPointerCapture(e.pointerId);stage.classList.add('dragging');}
 });
 stage.addEventListener('pointermove',e=>{
   if(!pointers.has(e.pointerId))return;
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(pointers.size===2&&pinch){
     const [a,b]=[...pointers.values()],rect=stage.getBoundingClientRect();
     zoomTo(pinch.scale*Math.hypot(a.x-b.x,a.y-b.y)/pinch.distance,(a.x+b.x)/2-rect.left,(a.y+b.y)/2-rect.top,false);
     dragged=true;return;
   }
   if(pointers.size!==1||!last)return;
   const dx=e.clientX-last.x,dy=e.clientY-last.y;
   if(Math.abs(dx)+Math.abs(dy)>2)dragged=true;
   if(dragged){
     const orbit=state.map.orbit||e.shiftKey;
     if(orbit)orbitMap(dx,dy);
     else panMap(stage,dx,dy);
     requestMotion(true);
   }
   if(dragged)last={x:e.clientX,y:e.clientY};
 });
 const release=e=>{
   if(!pointers.delete(e.pointerId))return;
   last=pointers.values().next().value||null;pinch=null;
   if(!pointers.size)stage.classList.remove('dragging');
   if(dragged){stage.dataset.dragged='true';setTimeout(()=>delete stage.dataset.dragged,80);}
 };
 for(const name of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(name,release);
 stage.addEventListener('wheel',e=>{
   if(e.target.closest('.artist-sheet,.history'))return;
   e.preventDefault();
   const rect=stage.getBoundingClientRect();
   zoomTo(state.map.scale*Math.exp(-Math.max(-130,Math.min(130,e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?stage.clientHeight:1)))*.0045),e.clientX-rect.left,e.clientY-rect.top,false);
 },{passive:false});
 stage.addEventListener('keydown',e=>{
   if(e.target!==stage)return;
   const changes={ArrowLeft:[60,0],ArrowRight:[-60,0],ArrowUp:[0,60],ArrowDown:[0,-60]};
   if(changes[e.key]){
     e.preventDefault();cancelMapFlight(stage);
     if(state.map.orbit||e.shiftKey)orbitMap(...changes[e.key]);else panMap(stage,...changes[e.key]);
     applyMap();
   }
   if(e.key==='+'||e.key==='=')zoomTo(state.map.scale*1.75);
   if(e.key==='-')zoomTo(state.map.scale/1.75);
 });
}
function panMap(stage,dx,dy){
 const view=cameraView(stage);
 const [x,y]=groundPoint(view,view.width/2+dx,view.height/2+dy);
 state.map.x+=x-view.width/2;
 state.map.y+=y-view.height/2;
}
function orbitMap(dx,dy){
 // Drag the terrain itself: a front point follows a rightward drag.
 state.map.yaw=(state.map.yaw??-.12)-dx*.006;
 state.map.pitch=Math.max(.16,Math.min(1.11,(state.map.pitch??.64)-dy*.006));
}
const summitRankings=new Map();
function updateSummitLabels(labels,view,place,far){
  if(!far){for(const label of labels)if(!label.hidden)label.hidden=true;return}
  const seam=view.width*(state.peel||0)/100;
  const ranked=period=>{
    if(!summitRankings.has(period)){
      summitRankings.set(period,music
        .map(a=>({a,weight:footprints.strength(a.id,period),period}))
        .filter(entry=>entry.weight>.08)
        .sort((a,b)=>b.weight-a.weight));
    }
    return summitRankings.get(period);
  };
  const options=state.peel?[...ranked(state.year),...ranked(state.comparison)].sort((a,b)=>b.weight-a.weight):ranked(state.year);
  const visible=[];
  for(const entry of options){
    if(visible.length===labels.length)break;
    const {a,period}=entry;
    const past=!!state.peel&&period===state.comparison;
    const [groundX]=atMapPoint(a.x,a.y,view);
    if(state.peel && (past?groundX>seam-56:groundX<seam+45))continue;
    if(state.peel===100&&!past)continue;
    const lift=surfacePoint(a.x,a.y)+(past?-20:0);
    const [x,y]=atMapPoint(a.x,a.y,view,lift);
    if(x<60||x>view.width-65||y<100||y>view.height-104)continue;
    if(visible.some(item=>item.a.id===a.id||Math.abs(item.x-x)<115&&Math.abs(item.y-y)<43))continue;
    visible.push({a,period,x,y,past});
  }
  labels.forEach((label,index)=>{
    const item=visible[index];
    label.hidden=!item;
    if(!item)return;
    const {a,period,x,y,past}=item;
    place(label,x,y);
    if(label.dataset.id!==a.id||label.dataset.period!==period){
      label.dataset.id=a.id;
      label.dataset.period=period;
      label.classList.toggle('summit-past',past);
      label.firstElementChild.textContent=a.name;
      label.lastElementChild.textContent=footprints.record(a.id,period).dates.size+' listening days';
    }
  });
}
function applyMap(smooth=false,moving=false,grain=0){
 const world=$('#map-world'),stage=$('#map-stage');if(!world||!stage)return;const m=state.map;
 m.x=Math.max(stage.clientWidth/2-WORLD.width*m.scale,Math.min(stage.clientWidth/2,m.x));
 m.y=Math.max(stage.clientHeight/2-WORLD.height*m.scale,Math.min(stage.clientHeight/2,m.y));
 const width=stage.clientWidth,height=stage.clientHeight;
 const far=m.scale<.38,near=m.scale>1.10;
 const layers=world.layers??={
   artists:$$('.artist-node',world), albums:$$('.map-album',world),
   regions:$$('.region-label,.world-region',world), branches:$$('.subregion-label',world),
   broad:$$('.world-region',world), summits:$$('.summit-label',world)
 };
 const view=cameraView(stage);
 const place=(el,x,y)=>{el.style.left=(x-m.x)/m.scale+"px";el.style.top=(y-m.y)/m.scale+"px"};
 for(const label of layers.regions){
   const anchor=label.classList.contains('region-label')?regions.find(r=>r[0]===label.dataset.id):overviewGroups.find(r=>r[1]===label.dataset.id);
   place(label,...atMapPoint(anchor[2],anchor[3],view));
 }
 world.classList.remove('smooth');
 world.classList.toggle('far',far);
 world.classList.toggle('broad',far);
 world.classList.toggle('near',near);
 world.style.setProperty('--map-scale',m.scale);
 world.style.transform=`translate(${m.x}px,${m.y}px) scale(${m.scale})`;
 updateRelief(stage,moving,grain);
 if(far){
   const placed=[];
   const rank=id=>Math.max(...music.filter(a=>a.region===id).map(a=>footprints.strength(a.id,state.year)));
   for(const label of [...layers.broad].sort((a,b)=>rank(b.dataset.id)-rank(a.dataset.id))){
     const x=parseFloat(label.style.left)*m.scale+m.x,y=parseFloat(label.style.top)*m.scale+m.y;
     const show=x>48&&x<width-48&&y>69&&y<height-78
       && !placed.some(p=>Math.abs(p.x-x)<111&&Math.abs(p.y-y)<30);
     label.hidden=!show;label.inert=!show;
     if(show)placed.push({x,y});
   }
 }
 updateSummitLabels(layers.summits,view,place,far);
 // Collision-aware detail: nearer views reveal supporting artists; wide views show regions.
 const candidates=layers.artists.map(el=>{const a=catalog.artists.get(el.dataset.id);const ground=atMapPoint(a.x,a.y,view);
 const isPast=state.peel>0&&ground[0]<width*state.peel/100;
 const [x,y]=atMapPoint(a.x,a.y,view,surfacePoint(a.x,a.y)+(isPast?-16:0));
 const proximity=1-Math.min(1,Math.hypot(x-width/2,y-height/2)/(Math.max(width,height)*.6));return {el,a,x,y,proximity}});
 const visibleArtists=new Set();
 const neighborIds=new Set(state.selected?nearby(byId(state.selected)).map(a=>a.id):[]);const occupied=[];const overlaps=(r,boxes)=>boxes.some(b=>r.x<b.x+b.w&&r.x+r.w>b.x&&r.y<b.y+b.h&&r.y+r.h>b.y);
 const ordered=far?[]:candidates.filter(c=>c.x>-100&&c.x<width+100&&c.y>-100&&c.y<height+100).sort((u,v)=>(v.a.id===state.selected?100:0)+(v.a.landmark?3:0)+v.proximity+v.a.familiarity-((u.a.id===state.selected?100:0)+(u.a.landmark?3:0)+u.proximity+u.a.familiarity));
 for(const c of ordered){const {el,a,x,y,proximity}=c;const period=state.peel && x<width*state.peel/100?state.comparison:state.year;const f=footprints.strength(a.id,period);const screenSize=near?60:(a.landmark?62:50);const labelWidth=Math.max(86,Math.min(155,a.name.length*6.2));const rect={x:x-labelWidth/2-5,y:y-screenSize/2-5,w:labelWidth+10,h:screenSize+32};
  const inFrame=x>18&&x<width-18&&y>55&&y<height-55;
  const show=inFrame&&!far&&(a.id===state.selected||!overlaps(rect,occupied));el.hidden=false;el.classList.toggle('is-culled',!show);el.inert=!show;
  if(show){visibleArtists.add(el);place(el,x,y);occupied.push(rect);el.style.setProperty('--node-image',`${screenSize/m.scale}px`);el.style.setProperty('--node-label',`${(near?12:11)/m.scale}px`);el.style.setProperty('--node-gap',`${7/m.scale}px`)}
  const visibility=Math.max(.38,f*.65+.3,proximity*.58,near?.68:0);el.style.setProperty('--familiarity',f);el.querySelector('img').style.boxShadow=a.id===state.selected?'':`0 0 ${12+f*18}px rgba(30,215,96,${f*f*.25})`;el.style.opacity=show?visibility:0;el.style.filter=`saturate(${.35+visibility*.65})`;el.classList.toggle('selected',state.selected===a.id);el.classList.toggle('neighbor',neighborIds.has(a.id));
 }
 for(const el of world.visibleArtists||[]){
   if(!visibleArtists.has(el)){el.classList.add('is-culled');el.inert=true;el.style.opacity=0}
 }
 if(!world.visibleArtists){
   for(const {el} of candidates)if(!visibleArtists.has(el)){el.classList.add('is-culled');el.inert=true;}
 }
 world.visibleArtists=visibleArtists;
 layers.branches.forEach(el=>{const b=product.subregions.find(b=>b.id===el.dataset.id),[x,y]=atMapPoint(b.x,b.y,view);place(el,x,y);const width=Math.min(190,Math.max(90,b.name.length*5.8));const box={x:x-width/2,y:y-10,w:width,h:24};const regionCollision=regions.some(r=>Math.abs(x-(r[2]*m.scale+m.x))<120&&Math.abs(y-(r[3]*m.scale+m.y))<35);const show=!far&&!near&&y>110&&y<height-75&&x>40&&x<width-40&&!regionCollision&&!overlaps(box,occupied);el.hidden=!show;el.inert=!show;if(show)occupied.push(box)});
 const albumBoxes=[];
 const candidatesById=new Map(candidates.map(node=>[node.a.id,node]));
 if(near||world.hadNear!==false)layers.albums.forEach(el=>{const node=candidatesById.get(el.dataset.artistId);let show=near&&node&&visibleArtists.has(node.el);let placement=null;
  if(show){const [ax,ay,az]=albumAnchor(node.a,Number(el.dataset.slot));
    const [albumX,albumY]=atMapPoint(ax,ay,view,az);
    for(const [dx,dy] of [[0,0],[0,35],[-52,44],[52,44]]){const x=albumX+dx,y=albumY+dy;const box={x:x-41,y:y-32,w:82,h:90};const fits=box.x>=5&&box.x+box.w<=width-5&&box.y>=54&&box.y+box.h<=height-64;
      if(fits&&!overlaps(box,occupied)&&!overlaps(box,albumBoxes)){placement={x,y,box};break}}show=!!placement}
  el.hidden=false;el.classList.toggle('is-culled',!show);el.inert=!show;if(placement){place(el,placement.x,placement.y);albumBoxes.push(placement.box)}
 });
 world.hadNear=near;
 world.dataset.footprintYear=state.year;
 const centerCandidate=candidates.reduce((best,c)=>Math.hypot(c.x-width/2,c.y-height/2)<Math.hypot(best.x-width/2,best.y-height/2)?c:best,candidates[0]);const orientation=state.selected?byId(state.selected):centerCandidate.a;const placeName=regions.find(r=>r[0]===orientation.region)?.[1]||'Nearby sounds';
 $('#map-status').textContent=state.year==='Now'?(far?'Your listening, in a wider world':familiarity(orientation)>.5?'Around your current listening':`Exploring · ${placeName}`):`Your ${state.year==='Earlier'?'earlier':state.year} listening footprint`;
 $('#map-caption').textContent=state.year==='2024'?'You spent a lot of time around here in Fall 2024.':state.year==='2025'?'A familiar landscape. A different footprint in 2025.':state.year==='Earlier'?'Some sounds stay close, even after a little time away.':far?'Every region has more to hear. Choose a sound to move closer.':near?'A closer look. Tap an album to keep listening.':'';
}
function cancelMapFlight(stage){
  stage.flight=(stage.flight||0)+1;
}
function zoomTo(scale,x,y,smooth=true){
  const stage=$('#map-stage');
  if(!stage)return;
  const map=state.map;
  scale=Math.max(.055,Math.min(2.7,scale));
  x??=stage.clientWidth/2;y??=stage.clientHeight/2;
  const old=map.scale;
  const view=cameraView(stage,old);
  let [gx,gy]=groundPoint(view,x,y);
  // Invert the projected surface so the point under the cursor stays put.
  for(let i=0;i<3;i++){
    const z=surfacePoint((gx-map.x)/old,(gy-map.y)/old);
    [gx,gy]=groundPoint(view,x,y,elevationPixels(z,old));
  }
  const worldX=(gx-map.x)/old,worldY=(gy-map.y)/old;
  const setScale=value=>{map.scale=value;centerMap(stage,worldX,worldY,x,y);};
  cancelMapFlight(stage);
  if(!smooth){
    setScale(scale);stage.requestMapMotion(true);return;
  }
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!window.PointerEvent){
    setScale(scale);applyMap();return;
  }
  clearTimeout(stage.restTimer);
  stage.classList.add('map-in-motion');
  const flight=stage.flight;
  const start=performance.now();
  function step(now){
    if(!stage.isConnected||flight!==stage.flight)return;
    const t=Math.max(0,Math.min(1,(now-start)/385));
    const eased=1-(1-t)**3;
    setScale(old*(scale/old)**eased);
    applyMap(false,t<1,Math.sin(Math.PI*t));
    if(t<1)requestAnimationFrame(step);
    else stage.classList.remove('map-in-motion');
  }
  requestAnimationFrame(step);
}
function focusArtist(id,select=true,from=null){state.discoveryOrigin={kind:'territory',artistId:byId(id).artistId,fromArtistId:from?byId(from).artistId:null,year:state.year};journal.event('visited',{artistId:byId(id).artistId,from});id=byId(id).artistId;const a=byId(id),stage=$('#map-stage');if(!stage)return;cancelMapFlight(stage);state.focus=id;state.arrivedFrom=from;if(from)state.trail.push(from);state.map.scale=Math.max(.75,Math.min(1.2,state.map.scale));centerMap(stage,a.x,a.y,stage.clientWidth*(stage.clientWidth>700&&select?.34:.5),stage.clientHeight*(stage.clientWidth<768&&select?.30:.51));if(select)state.selected=id;updateSheet(false);applyMap(true);celebrateFocus(id);$('#map-search-results').hidden=true;$('#map-search').value=''}
function updateSheet(updateMap=true){const focused=document.activeElement?.closest('.artist-sheet')?{action:document.activeElement.dataset.action,id:document.activeElement.dataset.id}:null;const root=$('#sheet-root');if(!root)return;const previousScroll=$('.artist-sheet',root)?.scrollTop||0;const changed=root.dataset.artist!==(state.selected||'');root.innerHTML=state.selected?sheet(byId(state.selected)):'';if(!changed&&$('.artist-sheet',root))$('.artist-sheet',root).scrollTop=previousScroll;root.dataset.artist=state.selected||'';root.classList.toggle('sheet-arriving',changed&&!!state.selected);$('#map-stage').classList.toggle('has-selection',!!state.selected);if(updateMap)applyMap();if(focused?.action)$(`[data-action="${focused.action}"][data-id="${focused.id}"]`,root)?.focus({preventScroll:true})}
function celebrateFocus(id){if(matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.dataset.mapKeyboard==='true')return;const node=$(`.artist-node[data-id="${id}"]`);if(!node)return;node.getAnimations().forEach(a=>a.cancel());const halo=document.createElement('span');halo.className='focus-ripple';node.append(halo);halo.animate([{opacity:.65,transform:'scale(.94)'},{opacity:0,transform:'scale(1.65)'}],{duration:560,easing:'cubic-bezier(.23,1,.32,1)'}).finished.then(()=>halo.remove()).catch(()=>halo.remove());$$('.artist-node.neighbor').filter(el=>!el.classList.contains('is-culled')).forEach((el,i)=>{const image=el.querySelector('img');image.getAnimations().forEach(a=>a.cancel());image.animate([{opacity:.45,transform:'scale(.94)'},{opacity:1,transform:'scale(1)'}],{duration:240,delay:Math.min(i,3)*35,easing:'cubic-bezier(.23,1,.32,1)'})})}
document.addEventListener('keydown',()=>document.documentElement.dataset.mapKeyboard='true',true);
document.addEventListener('pointerdown',()=>delete document.documentElement.dataset.mapKeyboard,true);

function playSequence(ids,title,index=null){ids=ids.map(id=>byId(id).trackId);if(!ids.length)return;if(index===null&&state.queueContext?.title===title&&ids.includes(state.track)){play(state.track);return}state.queueContext={ids:[...ids],title};play(ids[index??0],false)}
function playRow(id){const track=byId(id).trackId;if(track===state.track&&audio.src){play(track);return}let ids=[],title='';if(state.page==='album'){ids=catalog.tracksFor(state.id).map(t=>t.trackId);title=byId(state.id).album}else if(state.page==='collection'&&state.collection?.tracks){ids=state.collection.ids;title=state.collection.title}else if(state.page==='artist'){ids=catalog.popular(state.id).map(t=>t.trackId);title=byId(state.id).name}const index=ids.indexOf(track);if(index>=0)playSequence(ids,title,index);else play(track)}
function advanceTrack(direction=1){const context=state.queueContext;if(context){const index=context.ids.indexOf(state.track);const next=(index+direction+context.ids.length)%context.ids.length;const choices=context.ids.filter(id=>id!==state.track);play(state.shuffle&&direction>0&&choices.length?choices[Math.floor(Math.random()*choices.length)]:context.ids[next],false)}else if(direction>0){play(state.shuffle?music[Math.floor(Math.random()*music.length)].id:nearby(current())[0].id,false)}else{const index=music.findIndex(a=>a.id===state.track);play(music[(index-1+music.length)%music.length].id,false)}}
async function play(id,toggle=true,gain=1){id=byId(id).trackId;if(gain!==null)state.previewGain=gain;applyAudioVolume();if(state.queueContext&&!state.queueContext.ids.includes(id))state.queueContext=null;if(id===state.track&&audio.src&&toggle){if(state.playing){audio.pause();return}try{await audio.play()}catch{toast('Audio preview is unavailable. Try another track.')}return}state.playbackOrigin={trackId:id,origin:originHere(id)};state.track=id;store.set('tt-mark-v2-track',id);audio.pause();state.elapsed=0;const a=byId(id);if(!a.preview){toast('No preview available for this release. Try a nearby artist.');renderPlayer();return}audio.src=a.preview;try{await audio.play()}catch{toast('Couldn’t load this preview. Try another track.')}renderPlayer()}
function renderPlayer(){const ec=$('.experience-context');if(ec)ec.outerHTML=experienceContext();const recordingFocus=document.activeElement?.closest('.recordings-dialog')?{action:document.activeElement.dataset.action,id:document.activeElement.dataset.id}:null;const el=$('.player');if(el)el.outerHTML=player();if(state.now){$('.now-playing')?.remove();$('#app').insertAdjacentHTML('beforeend',nowPlaying())}if(state.selected)updateSheet();$$('.detail-actions .play-btn').forEach(b=>{const active=state.playing&&(b.dataset.action==='play-sequence'?state.queueContext?.title===b.dataset.title:byId(b.dataset.id).trackId===state.track);b.innerHTML=icon(active?'pause':'play');b.setAttribute('aria-label',(active?'Pause ':'Play ')+(b.dataset.title||byId(b.dataset.id).album))});$$('.track-row').forEach(r=>r.classList.toggle('playing',r.dataset.id===state.track&&state.playing));homeMemories.syncPlayback();bindPlayerInputs();if(state.recordingsId&&$('.recordings-backdrop')){$('.recordings-backdrop').outerHTML=recordingsPanel();if(recordingFocus)$(`.recordings-dialog [data-action="${recordingFocus.action}"][data-id="${recordingFocus.id}"]`)?.focus({preventScroll:true})}}
function bindPlayerInputs(){$$('.seek').forEach(el=>el.addEventListener('input',e=>{if(audio.src)audio.currentTime=Number(e.target.value);state.elapsed=Number(e.target.value);updateProgress()}));$$('.volume').forEach(el=>el.addEventListener('input',e=>{state.volume=Number(e.target.value);applyAudioVolume()}))}
function updateProgress(){$$('.elapsed').forEach(el=>el.textContent=fmt(state.elapsed));$$('.audio-duration').forEach(el=>el.textContent=fmt(duration()));$$('.seek').forEach(el=>{el.max=duration();el.value=state.elapsed});const mp=$('.mobile-progress span');if(mp)mp.style.width=`${state.elapsed/duration()*100}%`}
audio.addEventListener('play',()=>{if(!activeListen||activeListen.id!==state.track)activeListen={id:state.track,last:audio.currentTime||0,seconds:0,source:state.queueContext?.title||state.page};else activeListen.last=audio.currentTime||0;state.playing=true;renderPlayer()});audio.addEventListener('pause',()=>{flushListen();state.playing=false;renderPlayer()});audio.addEventListener('timeupdate',()=>{if(activeListen){const delta=audio.currentTime-activeListen.last;if(!audio.paused&&!audio.seeking&&delta>0&&delta<2)activeListen.seconds+=delta;activeListen.last=audio.currentTime}state.elapsed=audio.currentTime;updateProgress()});audio.addEventListener('loadedmetadata',updateProgress);audio.addEventListener('ended',()=>{flushListen();if(state.repeat){audio.currentTime=0;audio.play().catch(()=>{})}else if(state.queueContext&&state.queueContext.ids.indexOf(state.track)<state.queueContext.ids.length-1){advanceTrack(1)}else{state.playing=false;renderPlayer()}});audio.addEventListener('error',()=>{if(audio.src)toast('This preview couldn’t be loaded. Choose another artist.')});
function toast(message){$('.toast')?.remove();const el=document.createElement('div');el.className='toast';el.role='status';el.textContent=message;document.body.append(el);setTimeout(()=>el.remove(),4200);$('#announcer').textContent=message}
function updateSaved(id){id=byId(id).trackId;const i=state.saved.indexOf(id);i<0?state.saved.push(id):state.saved.splice(i,1);store.set('tt-mark-v2-saved',state.saved);if(state.page==='territory'){updateSheet();renderPlayer()}else{state.keepScroll=true;render()}}
function category(name){const mapping={'Made For You':null,'Indie':'indie','R&B & Soul':'soul','Hip-Hop':'beats','Rock':'rock','Jazz':'jazz','Electronic':'electronic','Classical':'classical','Country & Roots':'roots','Metal':'heavy','Reggae & Dub':'dub','Latin':'latin','Acoustic':'songwriting','Ambient':'ambient','Strings & rhythm':'interlocking','Voice & Raga':'southasia'};const region=mapping[name];const group=region?music.filter(a=>a.region===region):product.rotation.map(byId);state.collection={title:name,ids:group.flatMap(a=>a.albumIds),kind:'album'};nav('collection')}

document.addEventListener('click',e=>{if(e.target.matches('[data-dismiss="recordings"]')){closeRecordings();return}if(e.target.matches('[data-dismiss="modal"]')){closeModal();return}const el=e.target.closest('[data-action]');if(!el)return;if($('#map-stage')?.dataset.dragged&&el.closest('.map-stage'))return;const action=el.dataset.action,id=el.dataset.id||state.id,value=el.dataset.value;if(homeMemories.handleAction(action,el))return;switch(action){case'add-playlist':state.addTrack=byId(id).trackId;state.returnFocus=id;state.now=false;state.modal='add-playlist';state.keepScroll=true;render();break;
case'add-to':{const added=journal.add(id,state.addTrack,originForAddition(state.addTrack));syncPlaylists();state.modal=null;state.keepScroll=true;render();restoreAddFocus();toast(added?'Added to '+catalog.playlists.get(id).title:'Already in this playlist');break}
case'create-and-add':{const title=$('#new-playlist-title')?.value;const pid=journal.create(title);if(!pid){$('#new-playlist-title')?.focus();break}journal.add(pid,state.addTrack,originForAddition(state.addTrack));syncPlaylists();state.modal=null;state.keepScroll=true;render();restoreAddFocus();toast('Created '+title.trim()+' and added the song');break}
case'return-track':openReturned(id,el.dataset.playlist);break;
case'open-experience':{const episode=product.musicExperiences.find(e=>e.id===id);journal.event('opened',{episodeId:id});state.experienceId=id;if(episode.targetType==='playlist')openReturned(episode.trackId,episode.targetId);else if(episode.targetType==='album')nav('album',episode.targetId);else{nav('territory',null,{focus:episode.artistId});focusArtist(episode.artistId)}break}
case'compare-play':{const route=product.listeningRoutes.find(r=>r.id===el.dataset.route);play(id,true,route?.previewGains?.[id]??1);break;}
case'reset-exploration':state.undoExploration=journal.reset();syncPlaylists();state.keepScroll=true;render();toast('Exploration reset. Mark’s archive is unchanged. Undo is available here.');break;
case'undo-exploration':if(state.undoExploration){state.undoExploration();state.undoExploration=null;syncPlaylists();render();toast('Exploration restored')}else toast('There is no reset to undo in this visit.');break;
case'home':case'search':case'library':nav(action);break;case'back':back();break;case'home-filter':state.filter=value;state.keepScroll=true;render();break;case'library-filter':state.libraryFilter=value;render();break;case'side-playlists':state.libraryFilter='Playlists';nav('library');break;case'side-artists':state.libraryFilter='Artists';nav('library');break;case'recordings':state.recordingsId=byId(id).trackId;state.keepScroll=true;render();break;case'close-recordings':closeRecordings();break;case'subregion-focus':subregionFocus(id);break;case'playlist':{const p=catalog.playlists.get(id);if(!p)break;state.collection={title:p.title,ids:p.ids,tracks:true,playlistId:id};nav('collection');break}case'more-tracks':state.collection.limit=(state.collection.limit||80)+80;state.keepScroll=true;render();break;case'play-sequence':playSequence(el.dataset.ids.split(',').filter(Boolean),el.dataset.title);break;case'save-album':{const albumId=byId(id).albumId;const i=state.savedAlbums.indexOf(albumId);i<0?state.savedAlbums.push(albumId):state.savedAlbums.splice(i,1);store.set('tt-mark-v2-albums',state.savedAlbums);state.keepScroll=true;render();break}case'artist':nav('artist',id);break;case'album':nav('album',id);break;case'play':el.classList.contains('track-row')?playRow(id):play(id);break;case'toggle-play':play(state.track,true,null);break;case'territory':nav('territory',null,{focus:homeFocus});break;case'resurface':nav('territory',null,{year:'2024',focus:'beach',origin:'home'});break;case'artist-territory':if(state.previous.some(p=>p.page==='territory')){state.page='territory';state.map.ready=false;state.focus=byId(id).artistId;state.selected=byId(id).artistId;render();focusArtist(byId(id).artistId)}else{nav('territory',null,{focus:byId(id).artistId});focusArtist(byId(id).artistId)}break;case'select-artist':focusArtist(id);break;case'map-focus':focusArtist(id);break;case'close-sheet':state.selected=null;updateSheet();break;case'region-focus':regionFocus(id);break;case'follow-relation':focusArtist(id,true,el.dataset.from);break;case'nearby':{const a=byId(id);const next=nextNeighbor(a);focusArtist(next.id,true,a.id);$('#announcer').textContent=`Exploring nearby: ${next.name}`;break}case'toggle-peel':state.peel=state.peel?0:48;applyMap();if(state.selected)updateSheet(false);break;case'rotate-map':{
 const stage=$('#map-stage');state.map.orbit=!state.map.orbit;
 el.setAttribute('aria-pressed',String(state.map.orbit));
 stage.classList.toggle('map-rotating',state.map.orbit);
 $('#announcer').textContent=state.map.orbit?'Rotate view: drag or use the arrow keys':'Pan view: drag or use the arrow keys';
 stage.focus({preventScroll:true});break;
}case'zoom-in':zoomTo(state.map.scale*1.75);break;case'zoom-out':zoomTo(state.map.scale/1.75);break;case'recenter':state.selected=null;state.year='Now';if(state.comparison==='Now')state.comparison='2024';state.map.overview=true;state.map.ready=false;state.map.yaw=-.12;state.map.pitch=.64;state.map.orbit=false;state.focus=homeFocus;render();break;case'follow':{const i=state.following.indexOf(id);i<0?state.following.push(id):state.following.splice(i,1);store.set('tt-mark-v2-following',state.following);if(state.page==='territory')updateSheet();else{state.keepScroll=true;render()}break}case'save':updateSaved(id);break;case'now':state.now=true;render();break;case'close-now':state.now=false;render();break;case'now-artist':state.now=false;nav('artist',id);break;case'shuffle':state.shuffle=!state.shuffle;renderPlayer();break;case'repeat':state.repeat=!state.repeat;renderPlayer();break;case'next-track':advanceTrack(1);break;case'previous-track':if(state.elapsed>3){audio.currentTime=0}else{advanceTrack(-1)}break;case'mute':state.muted=!state.muted;applyAudioVolume();renderPlayer();toast(state.muted?'Sound muted':'Sound on');break;case'queue':state.queue=!state.queue;if(state.now){state.now=false}state.keepScroll=true;render();break;case'about':state.modal='about';state.keepScroll=true;render();break;case'map-info':state.modal='map';render();break;case'devices':state.modal='devices';state.keepScroll=true;render();break;case'close-modal':closeModal();break;case'category':category(value);break;case'showall':state.collection={title:el.dataset.title,ids:el.dataset.ids.split(','),kind:el.dataset.kind};nav('collection');break;case'liked':state.collection={title:'Liked Songs',ids:state.saved,tracks:true,limit:80};nav('collection');break;case'history':state.collection={title:'Recently played',ids:[...new Set([...journal.events().filter(e=>e.type==='listened').reverse().map(e=>e.trackId),...product.recent])],tracks:true};nav('collection');break;case'notifications':toast('You’re all caught up. A new sound is waiting in Explore your taste.');break}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(state.recordingsId){closeRecordings()}else if(state.modal){closeModal()}else if(state.now){state.now=false;render()}else if(state.queue){state.queue=false;render()}else if(state.selected){state.selected=null;updateSheet()}}if(e.key===' '&&!e.target.matches('input,button,textarea')&&!state.modal&&!state.recordingsId){e.preventDefault();play(state.track,true,null)}if(e.key==='Enter'&&e.target.matches('[role="button"]'))e.target.click();if(e.key==='Tab'&&(state.modal||state.now||state.recordingsId)){const root=$('.recordings-dialog')||$('.info-modal')||$('.now-playing');const focusable=$$('button,input,a[href]',root);const first=focusable[0],last=focusable.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});
let resizeTimer;window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(state.page==='territory')applyMap()},150)});
render();
const entryParams=new URLSearchParams(location.search);
if(entryParams.get('view')==='territory'){
 const artistId=entryParams.get('artist');
 nav('territory',null,{focus:music.some(a=>a.id===artistId)?artistId:homeFocus});
 const branchId=entryParams.get('branch');
 if(product.subregions?.some(b=>b.id===branchId))subregionFocus(branchId);
 const regionId=entryParams.get('region');
 if(regions.some(r=>r[0]===regionId))regionFocus(regionId);
 if(music.some(a=>a.id===artistId))focusArtist(artistId);
}

// Remote artwork can be unavailable; keep every landmark readable and clickable.
document.addEventListener('error',event=>{const el=event.target;if(!(el instanceof HTMLImageElement)||el.dataset.fallback)return;el.dataset.fallback='true';const initials=(el.alt||'Music').split(/\s+/).slice(0,2).map(s=>s[0]).join('').toUpperCase().replace(/[<>&"']/g,'');el.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><rect width="240" height="240" fill="#17291e"/><text x="120" y="130" font-family="Arial,sans-serif" font-size="54" fill="#a7c7b1" text-anchor="middle" dominant-baseline="middle">${initials}</text></svg>`)},true);

document.addEventListener('toggle',e=>{if(e.target.matches?.('.listening-connection')){state.openConnections??=new Set();e.target.open?state.openConnections.add(e.target.dataset.connection):state.openConnections.delete(e.target.dataset.connection)}},true);
