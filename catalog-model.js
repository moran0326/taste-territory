// One canonical catalog for every product surface. No parallel display-only music library.
export function createCatalog(data){
 const artists=new Map(data.artists.map(a=>[a.id,a])),albums=new Map(data.albums.map(a=>[a.id,a])),tracks=new Map(data.tracks.map(t=>[t.id,t])),playlists=new Map(data.playlists.map(p=>[p.id,p])),recordingGroups=new Map((data.recordingGroups||[]).map(g=>[g.id,g]));
 const record=id=>{
  const artist=artists.get(id),album=albums.get(id);const t=tracks.get(id)||tracks.get(artist?.trackId)||tracks.get(album?.trackIds[0]);if(!t)return null;
  const a=artist||artists.get(album?.artistId||t.artistId),b=album||albums.get(t.albumId);
  return {...a,id,artistId:a.id,trackId:t.id,albumId:b.id,name:artist?a.name:t.artistCredit,artistName:a.name,track:t.title,album:b.title,cover:b.cover,portrait:a.portrait||b.cover,portraitIsCover:!a.portrait,duration:t.duration,preview:t.preview,source:t.sourceUrl,performerName:t.artistCredit,discNumber:t.discNumber,trackNumber:t.trackNumber,explicit:t.explicit,recordingKind:t.recordingKind||'Release version',recordingGroupId:t.recordingGroupId};
 };
 const music=data.artists.map(a=>record(a.id)).filter(Boolean);
 const popular=id=>{const a=artists.get(record(id)?.artistId);return (a?.albumIds||[]).flatMap(id=>albums.get(id)?.trackIds.slice(0,3)||[]).slice(0,8).map(record)};
 const normalize=s=>String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase().replace(/[’']/g,'');
 const searchIndex={artists:data.artists.map(a=>({id:a.id,text:normalize(a.name)})),albums:data.albums.map(b=>({id:b.id,text:normalize(b.title+' '+b.artistCredit)})),tracks:data.tracks.map(t=>({id:t.id,text:normalize(t.title+' '+t.artistCredit)}))};
 const search=q=>{q=normalize(q.trim());if(!q)return {artists:[],albums:[],tracks:[]};return {artists:searchIndex.artists.filter(a=>a.text.includes(q)).slice(0,18).map(a=>record(a.id)),albums:searchIndex.albums.filter(a=>a.text.includes(q)).slice(0,24).map(a=>record(a.id)),tracks:searchIndex.tracks.filter(a=>a.text.includes(q)).slice(0,45).map(a=>record(a.id))}};
 const recordingsFor=id=>{const t=tracks.get(record(id)?.trackId);return (recordingGroups.get(t?.recordingGroupId)?.trackIds||[]).map(record)};
 return {data,artists,albums,tracks,playlists,recordingGroups,music,record,popular,search,recordingsFor,artistFor:id=>artists.get(record(id)?.artistId),albumFor:id=>albums.get(record(id)?.albumId),tracksFor:id=>(albums.get(record(id)?.albumId)?.trackIds||[]).map(record)};
}
