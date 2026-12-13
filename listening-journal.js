// Session activity is an overlay. The authored Mark archive is never rewritten.
export function createListeningJournal(storage,base){
 const key='tt-mark-exploration-v1';let data;try{data=JSON.parse(storage.getItem(key))}catch{}
 if(!data||data.version!==1)data={version:1,events:[],custom:[],additions:{}};
 data.origins??={};
 const persist=()=>storage.setItem(key,JSON.stringify(data));
 const event=(type,detail)=>{data.events.push({type,...detail,at:new Date().toISOString()});data.events=data.events.slice(-400);persist()};
 const playlists=()=>[...base,...data.custom].map(p=>({...p,ids:[...new Set([...p.ids,...(data.additions[p.id]||[])])]}));
 const add=(playlistId,trackId,origin=null)=>{const p=playlists().find(p=>p.id===playlistId);if(!p||p.ids.includes(trackId))return false;(data.additions[playlistId]??=[]).push(trackId);const at=new Date().toISOString();(data.origins[playlistId]??={})[trackId]={playlistId,trackId,origin,at};event('added',{playlistId,trackId,origin});return true};
 const create=title=>{title=String(title).trim().slice(0,80);if(!title)return null;const id='local-playlist-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,6);data.custom.push({id,title,ids:[],collaborative:false});persist();return id};
 return {playlists,add,create,event,addition:(playlistId,trackId)=>data.origins?.[playlistId]?.[trackId]||data.events.filter(e=>e.type==='added'&&e.playlistId===playlistId&&e.trackId===trackId).at(-1),events:()=>data.events.slice(),reset(){const old=JSON.stringify(data);data={version:1,events:[],custom:[],additions:{},origins:{}};persist();return ()=>{data=JSON.parse(old);persist()}}};
}
