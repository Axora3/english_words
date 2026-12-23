// Realtime is a hint, never a game-state transport. SQL remains authoritative.
export function watchArena(client,owner,onRefresh,onStatus){
 if(!owner||!client?.channel)return ()=>{};
 let active=true,timer;
 const channel=client.channel('ew-arena-refresh');
 channel.on('postgres_changes',{
  event:'*',schema:'public',table:'ew_arena_refresh',filter:'user_id=eq.'+owner
 },event=>{
  if(!active||event.new?.user_id!==owner||timer)return;
  timer=setTimeout(()=>{timer=null;if(active)onRefresh();},150);
 }).subscribe(status=>{if(active)onStatus(status==='SUBSCRIBED');});
 return ()=>{
  active=false;
  clearTimeout(timer);
  Promise.resolve(client.removeChannel(channel)).catch(()=>{});
 };
}

export function settlement(previous,next){
 const result=next?.history?.[0];
 if(!previous?.id||next.match||result?.id!==previous.id)return null;
 if(result.result==='win')return result.captured===true&&result.district?'capture':'win';
 return result.result==='loss'?'loss':null;
}
