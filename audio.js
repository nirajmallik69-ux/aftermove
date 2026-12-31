muted=remember('muted')==='yes'
function soundIcon(){
 $('sound').innerHTML=icon(muted?'mute':'sound')
 $('sound').title=muted?'Unmute moves':'Mute moves'
 set('toggleAudio',muted?'Sounds off':'Sounds on')
}
soundIcon()
// Original short wood impacts. Excite a handful of damped resonances with a noise transient.
const clips={},clipNames={move:'Move',capture:'Capture',check:'Check',castle:'Castle',mate:'Checkmate'}
function clipStore(key,file){
 return new Promise((resolve,reject)=>{
  const open=indexedDB.open('aftermove-audio',1)
  open.onupgradeneeded=()=>open.result.createObjectStore('sounds')
  open.onerror=()=>reject(open.error)
  open.onsuccess=()=>{
   const db=open.result,tx=db.transaction('sounds',file===undefined?'readonly':'readwrite'),table=tx.objectStore('sounds')
   const req=file===undefined?table.get(key):file===null?table.delete(key):table.put(file,key)
   tx.oncomplete=()=>{db.close();resolve(req.result)}
   tx.onabort=()=>{db.close();reject(tx.error)}
  }
 })
}
function useClip(k,file){
 if(clips[k]){clips[k].pause();URL.revokeObjectURL(clips[k].src);delete clips[k]}
 if(file)clips[k]=new Audio(URL.createObjectURL(file))
 $('label-'+k).textContent=clipNames[k]+(file?' ✓':'')
 $('clear-'+k).disabled=!file
}
$('clips').innerHTML=Object.keys(clipNames).map(k=>'<div class="row"><label id="label-'+k+'" for="clip-'+k+'">'+clipNames[k]+'</label><input type="file" accept="audio/*" id="clip-'+k+'"><button id="clear-'+k+'" disabled>Reset</button></div>').join('')
for(let k of Object.keys(clipNames)){
 clipStore(k).then(f=>{if(f&&!clips[k])useClip(k,f)}).catch(()=>{})
 let input=$('clip-'+k)
 input.onchange=async()=>{
  let file=input.files[0];if(!file)return
  try{
   if(file.size>2000000)throw Error()
   const ac=audioCtx??=new AudioContext()
   const decoded=await ac.decodeAudioData(await file.arrayBuffer())
   if(decoded.duration>5)throw Error()
   useClip(k,file);tick({move:'e4',capture:'exd5',check:'Qh5+',castle:'O-O',mate:'Qh4#'}[k])
  }catch{input.value='';return set('clipMsg','Choose a playable clip under 2 MB and 5 seconds.')}
  try{await clipStore(k,file);set('clipMsg',clipNames[k]+' saved on this device.')}catch{set('clipMsg','Available for this tab only.')}
 }
 $('clear-'+k).onclick=async()=>{input.value='';useClip(k,null);try{await clipStore(k,null);set('clipMsg','Default sound restored.')}catch{set('clipMsg','Could not clear browser storage.')}}
}
function tick(move='',cue='move'){
 if(muted)return
 const custom=clips[move.includes('#')?'mate':move.includes('+')?'check':move.includes('O-O')?'castle':move.includes('x')?'capture':'move']
 if(custom){custom.currentTime=0;custom.play().catch(()=>notice('Unable to play clip'));return}
 if(cue!=='effect'&&playCue(cue))return
 try{
  let ac=audioCtx??=new AudioContext()
  if(ac.state==='suspended')ac.resume()
  function knock(delay,freq,volume,decay){
   let start=ac.currentTime+delay,buf=ac.createBuffer(1,Math.floor(ac.sampleRate*decay*6),ac.sampleRate),v=buf.getChannelData(0)
   for(let n=0;n<v.length;n++){
    let t=n/ac.sampleRate,x=t*freq*6.283185
    v[n]=volume*Math.min(1,t*1200)*((Math.random()-.5)*.85*Math.exp(-t*360)+Math.exp(-t/decay)*(.72*Math.sin(x)+.29*Math.sin(x*1.57)+.21*Math.sin(x*2.91)))
   }
   let src=ac.createBufferSource();src.buffer=buf;src.connect(ac.destination);src.start(start)
  }
  let capture=move.includes('x')
  if(capture)knock(0,790,.36,.012)
  knock(capture?.05:0,capture?278:index%2?386:342,.46,.018)
  if(move.includes('O-O'))knock(.095,468,.41,.019)
  if(/[+#]/.test(move))knock(.11,1010,.26,.044)
  if(move.includes('#'))knock(.24,518,.32,.065)
 }catch{notice('Audio unavailable in this browser')}
}
$('toggleAudio').onclick=$('sound').onclick=()=>{muted=!muted;if(muted)[...Object.values(clips),...Object.values(sounds)].forEach(clip=>clip.pause());remember('muted',muted?'yes':'no');soundIcon();if(!muted)tick()}
// These clips are the supplied recordings. Keep saved personal overrides first.
const soundNames={
 move:'move-self-618f465',navigate:'takeaway-navigate-4f46772',correct:'correct-c1411f4',
 blunder:'blunder-5edeea1',brilliant:'brilliant-84f659b',great:'brilliant-b847134',
 tricky:'tricky-ab80995',badResult:'training-result-bad-f0b2ec2',
 goodResult:'training-result-good-1437d1d',okResult:'training-result-ok-72ffaa5'
}
const sounds={}
let lastCue=null
function playCue(key){
 if(muted||!soundNames[key])return false
 const sound=sounds[key]??=new Audio('audio/'+soundNames[key]+'.mp3')
 if(lastCue)lastCue.pause()
 lastCue=sound
 sound.currentTime=0
 sound.volume=.7
 sound.play().catch(e=>{if(e.name!=='AbortError')tick('','effect')})
 return true
}
function playStep(from,to){
 const move=game.names[to-1]||''
 if(to<from||Math.abs(to-from)>1)return playCue('navigate')
 const label=grade(to)[0]
 const cue=({Brilliant:'brilliant',Great:'great',Blunder:'blunder',Miss:'tricky',Mistake:'tricky',Inaccuracy:'tricky',Best:'correct'})[label]
 tick(move,cue||(/[x+#]|O-O/.test(move)?'effect':'move'))
}
function playResult(){
 const sideMoves=game.moves.map((_,k)=>k+1).filter(j=>j%2===(flipped?0:1))
 if(!sideMoves.length)return
 const fraction=sideMoves.filter(flagged).length/sideMoves.length
 playCue(fraction<.12?'goodResult':fraction>.33?'badResult':'okResult')
}
