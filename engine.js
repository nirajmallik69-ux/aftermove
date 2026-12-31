function stop(){
 session++;clearTimeout(timer);worker?.terminate();worker=null

 set('run','Review')
}
async function review(){
 const mode=$('mode').value,local=mode==='local',lite=mode==='lite',full=!local&&!lite
 const depth=lite?14:Number(mode)
 const engine=local?'Offline':lite?'Stockfish 19 Lite':'Stockfish 19 Full'
 const loading=full?(builds.full.url?'Starting Stockfish 19…':'Loading full Stockfish 19 (95 MB)…'):lite?'Loading Stockfish 19 Lite…':'Starting offline search…'
 const status=msg=>{set('status',msg);set('reviewState',msg)}

 stop();let id=session
 results=[];preview=false;set('run','Stop');status(loading);draw()
 $('reviewState').hidden=false
 function fail(){
  if(id!==session)return
  stop();status(engine+' stopped. Tap to retry in settings.');draw()
 }
 function advance(){
  if(id!==session)return
  clearTimeout(timer)
  let k=results.length,s=game.positions[k]
  status(engine+(local?'':' · Depth '+depth)+' · '+k+'/'+game.positions.length)
  draw()
  if(!s){stop();$('reviewState').hidden=true;return}
  timer=setTimeout(fail,full?300000:60000)
  if(!legal(s).length){results.push({cp:check(s)?-30000:0});return advance()}
  if(local)worker.postMessage(s)
  else{
   worker.postMessage('position startpos'+(k?' moves '+game.moves.slice(0,k).map(uci).join(' '):''))
   worker.postMessage('go depth '+depth)
  }
 }
 try{
  timer=setTimeout(fail,full?300000:60000)
  worker=local?new Worker('./offline.js'):engineWorker(full?'full':'lite')
  worker.onerror=fail
  let cp
  worker.onmessage=({data})=>{
   if(id!==session)return
   if(local){results.push(data);return advance()}
   data=String(data).trim()
   if(data==='uciok'){
    worker.postMessage('setoption name UCI_LimitStrength value false')
    worker.postMessage('setoption name Skill Level value 20')
    if(full)worker.postMessage('setoption name Hash value 64')
    worker.postMessage('isready')
   }
   if(data==='readyok')return advance()
   let match=String(data).match(/score (cp|mate) (-?\d+)/)
   if(match)cp=match[1]==='cp'?+match[2]:Math.sign(+match[2])*(30000-Math.abs(+match[2]))
   if(String(data).startsWith('bestmove ')){
    if(cp===undefined)return fail()
    results.push({cp,best:data.split(' ')[1]});cp=undefined;advance()
   }
  }
  if(local)advance();else worker.postMessage('uci')
 }catch{fail()}
}
$('run').onclick=()=>{if($('run').textContent==='Stop'){stop();set('status','Stopped');$('reviewState').hidden=true;draw()}else review()}
if(['14','18','22','24','lite','local'].includes(remember('reviewMode')))$('mode').value=remember('reviewMode')
$('mode').onchange=()=>{remember('reviewMode',$('mode').value);if(game)review()}
