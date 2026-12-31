function pause(){
 clearInterval(autoplay);autoplay=null;$('play').innerHTML=icon('play');$('play').title='Play'
}
function go(k,quiet=false,auto=false){
 if(!auto)pause()
 let prior=index
 index=Math.max(0,Math.min(game.moves.length,k));preview=false;draw(true)
 if(index!==prior&&!quiet){animateMove(prior,index);playStep(prior,index)}
 if(index===game.moves.length)pause()
}
$('play').onclick=()=>{
 if(autoplay)return pause()
 if(index===game.moves.length)go(0,true)
 $('play').innerHTML=icon('pause');$('play').title='Pause'
 autoplay=setInterval(()=>go(index+1,false,true),1150)
}
$('advance').onclick=()=>go(preview?index:index===game.moves.length?0:index+1)
$('scores').onclick=$('moves').onclick=e=>{let b=e.target.closest('button');if(b){$('report').close();go(+b.dataset.i)}}
$('graph').onclick=e=>go(Math.round((e.clientX-$('graph').getBoundingClientRect().left)/$('graph').clientWidth*game.moves.length))
$('idea').onclick=()=>{pause();preview=!preview;draw();if(preview){const alt=legal(game.positions[index-1]).find(m=>uci(m)===results[index-1]?.best);if(alt)animateMove(index-1,index,alt)}playCue('navigate')}
$('flip').onclick=()=>{flipped=!flipped;draw()}
$('jump').onclick=()=>{let n=game.moves.length;for(let j=0;j<n;j++){let k=(index+j)%n+1;if(flagged(k))return go(k)}notice('No errors flagged yet')}
$('first').onclick=()=>go(0);$('prev').onclick=()=>go(index-1);$('next').onclick=()=>go(index+1);$('last').onclick=()=>go(game.moves.length)
document.onkeydown=e=>{if(!document.body.classList.contains('landing')&&!document.querySelector('dialog[open]')&&e.target.tagName!=='SELECT'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();go(index+(e.key==='ArrowLeft'?-1:1))}}
document.onclick=e=>{
 let b=e.target.closest('button')
 if(!b)return
 if(b.hasAttribute('data-close')||b.dataset.do)b.closest('dialog')?.close()
 if(b.dataset.do)$(b.dataset.do).click()
 if(document.querySelector('dialog[open]'))pause()
}
$('settings').onclick=()=>$('prefs').showModal()
$('stats').onclick=()=>{$('report').showModal();if(results.length===game.positions.length)playResult()}
$('share').onclick=()=>{$('output').value=rawGame;$('export').showModal()}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(rawGame);set('copy','Copied');setTimeout(()=>set('copy','Copy PGN'),1800)}catch{$('output').select();set('copy','Use Ctrl+C')}}
$('download').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rawGame],{type:'application/x-chess-pgn'}));a.download='Aftermove.pgn';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
function favorite(){
 let saved=rawGame===remember('savedGame')
 $('favorite').innerHTML=icon('heart',saved);$('favorite').style.color=saved?'#ed7775':''
 $('favorite').title=saved?'Remove saved game':'Save game on this device'
 $('saved').hidden=!remember('savedGame')
}
$('favorite').onclick=()=>{
 let prev=remember('savedGame')
 if(prev&&prev!==rawGame&&!confirm('Replace your saved game on this device?'))return
 remember('savedGame',prev===rawGame?null:rawGame);favorite()
 notice(prev===rawGame?'Saved game removed':remember('savedGame')===rawGame?'Saved on this device':'Storage unavailable')
}
$('saved').onclick=()=>loadGame(remember('savedGame'))
