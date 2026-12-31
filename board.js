function notation(n){
 return /^[KQRBN]/.test(n)?piece(n[0],true)+n.slice(1):n
}
function captures(s,w){
 let count=(p,b)=>b.filter(x=>x===p).length,total=0,html=''
 for(let p of 'pnbrq'){
  let enemy=w?p:p.toUpperCase(),own=w?p.toUpperCase():p
  let n=count(enemy,initial.b)-count(enemy,s.b),other=count(own,initial.b)-count(own,s.b)
  html+=piece(enemy).repeat(Math.max(0,n))
  total+=(n-other)*({p:1,n:3,b:3,r:5,q:9})[p]
 }
 return html+(total>0?'<span>+'+total+'</span>':'')
}
function drawPlayers(s){
 for(let w of [true,false]){
  let top=w===flipped,color=w?'White':'Black',el=$(top?'top':'bottom')
  el.innerHTML='<div class="avatar">'+portrait(color.toLowerCase())+'</div><div class="details"><div class="name"></div><div class="caps">'+captures(s,w)+'</div></div>'+(top?'<button title="Board settings" data-do="settings">'+icon('gear')+'</button>':'')
  el.querySelector('.name').textContent=(game.tags[color]||color)+(game.tags[color+'Elo']?' ('+game.tags[color+'Elo']+')':'')
 }
}
let lastBoard,lastOrientation
function drawBoard(s,m,threat){
 let html=''
 for(let k=0;k<64;k++){
  let j=flipped?63-k:k,p=s.b[j]
  html+='<div class="cell '+((k%8+(k>>3))%2?'dark ':'')+(m?.i===j?'from ':m?.j===j?'lit ':'')+(threat?.j===j?'target':'')+'" data-square="'+sq(j)+'">'+(k%8?'':'<small>'+sq(j)[1]+'</small>')+(k<56?'':'<small class="file">'+sq(j)[0]+'</small>')+piece(p)+(m?.j===j?badge(index,preview):'')+'</div>'
 }
 if(threat){
  let xy=j=>{let z=flipped?63-j:j;return [z%8*100+50,(z>>3)*100+50]}
  let [x,y]=xy(threat.i),[u,v]=xy(threat.j),vertical=Math.abs(y-v)>Math.abs(x-u)
  let ax=vertical?x:u,ay=vertical?v:y,angle=Math.atan2(v-ay,u-ax)*180/Math.PI
  if(vertical)y+=Math.sign(v-y)*36;else x+=Math.sign(u-x)*36
  html+='<svg id="arrow" viewBox="0 0 800 800"><g opacity=".74" stroke="#f66342" fill="#f66342"><path d="M'+x+' '+y+'L'+ax+' '+ay+'L'+(u*.63+ax*.37)+' '+(v*.63+ay*.37)+'" fill="none" stroke-width="22" stroke-linejoin="round"/><path d="M0 0L-36 -26V26Z" transform="translate('+u+' '+v+') rotate('+angle+')"/></g></svg>'
 }
 const moving=$('board').querySelector('.moving')
 if(!moving||lastBoard!==s||lastOrientation!==flipped)$('board').innerHTML=html
 else {
  // Engine output arriving during a slide must not interrupt the move or lose its badge.
  const board=$('board')
  const animation=moving.getAnimations()[0]
  if(animation)animation.finished.then(()=>{
   if(moving.isConnected&&lastBoard===s&&lastOrientation===flipped)board.innerHTML=html
  }).catch(()=>{})
 }
 lastBoard=s;lastOrientation=flipped
 drawPlayers(s)
}
// Look for a knight capture that would fork a queen and rook or give check with a second target.
function fork(s){
 let hypothetical={...s,t:-s.t,ep:-1}
 for(let m of legal(hypothetical)){
  if(s.b[m.i].toLowerCase()!=='n'||!s.b[m.j])continue
  let targets=knight.map(([x,y])=>s.b[step(m.j,x,y)]).filter(p=>side(p)===s.t).map(p=>p.toLowerCase())
  if(targets.includes('k')&&(targets.includes('r')||targets.includes('q')))return m
  if(targets.includes('r')&&targets.includes('q'))return m
 }
}
function scoreText(cp){
 if(!Number.isFinite(cp))return '…'
 if(Math.abs(cp)>=30000)return 'Mate'
 if(Math.abs(cp)>15000)return (cp<0?'−':'')+'M'+Math.max(0,30000-Math.abs(cp))
 return (cp>0?'+':'')+(cp/100).toFixed(2)
}
function drawEval(cp){
 let h=Number.isFinite(cp)?50+47*Math.tanh(cp/400):50
 $('whitebar').style.height=h+'%'
 $('bar').classList.toggle('rev',flipped)
 $('barval').style.cssText='color:'+(cp<0?'#fff':'#333')+';'+((cp<0)!==flipped?'top':'bottom')+':0'
 set('barval',Number.isFinite(cp)?Math.abs(cp)>15000?'M':(Math.abs(cp)/100).toFixed(1):'')
 set('eval',scoreText(cp))
}
function drawGraph(){
 let x=k=>560*k/game.moves.length,y=k=>50-47*Math.tanh(results[k].cp*game.positions[k].t/400)
 let pts=results.map((v,k)=>x(k)+','+y(k))
 $('graph').innerHTML=(pts.length?'<polygon fill="#fff" points="0,100 '+pts.join(' ')+' '+x(pts.length-1)+',100"/>':'')+'<path stroke="#888" d="M0 50H560"/><path stroke="#92bd59" stroke-width="3" d="M'+x(index)+' 0V100"/>'+results.map((v,k)=>k&&grade(k)[1]!=='best'?'<circle class="'+grade(k)[1]+'" cx="'+x(k)+'" cy="'+y(k)+'" r="4.6" style="fill:var(--tone)"/>':'').join('')
}
function drawMoves(scroll){
 let box=$('moves'),old=box.scrollTop,html='',errors=''
 game.names.forEach((n,k)=>{
  let j=k+1,turn=Math.floor(k/2)+1
  if(k%2===0)html+='<div class="turn"><small>'+turn+'.</small>'
  html+='<button class="'+(index===j?'on':'')+'" data-i="'+j+'" aria-label="'+n+'">'+notation(n)+badge(j)+'</button>'
  if(k%2||j===game.names.length)html+='</div>'
  if(flagged(j))errors+='<button data-i="'+j+'">'+badge(j)+turn+(k%2?'… ':'. ')+n+' · '+grade(j)[0]+'</button>'
 })
 box.innerHTML=html;box.scrollTop=old
 if(scroll){
  let active=box.querySelector('.on')
  box.scrollTop=active?active.parentElement.offsetTop-box.firstElementChild.offsetTop:0
 }
 $('scores').innerHTML=errors||'<p>No errors flagged so far.</p>'
 $('jump').disabled=!errors
 set('summary',game.names.filter((_,k)=>grade(k+1)[0]==='Book').length+' book moves · '+game.names.filter((_,k)=>flagged(k+1)).length+' flagged moves · '+game.names.filter((_,k)=>['Best','Brilliant','Great'].includes(grade(k+1)[0])).length+' best moves · '+Math.max(0,results.length-1)+' of '+game.names.length+' reviewed')
}
function draw(scroll=false){
 let {positions,moves,names}=game,i=index,s=positions[i],m=moves[i-1],a=results[i-1],r=results[i]
 let before=positions[i-1],list=a?.best?legal(before):[],best=list.find(x=>uci(x)===a.best),alternative=best&&uci(best)!==uci(m)
 preview=!!(preview&&alternative)
 if(preview){s=play(before,best);m=best}
 let [label]=grade(i),n=preview?san(before,best,list):names[i-1],loss=a&&r?Math.max(0,a.cp+r.cp):0
 let threat=i&&!check(s)&&!flagged(i)?fork(s):null
 drawBoard(s,m,threat)
 drawEval(preview?a.cp*before.t:r?.cp*s.t)
 let message=''
 if(!i)message='Select Next to review the first move.'
 else if(!legal(s).length)message=check(s)?'Checkmate. The king has no escape.':'Stalemate. There are no legal moves.'
 else if(preview)message='This is the engine’s preferred move.'
 else if(label==='Book')message=game.book[i]
 else if(!r)message=$('run').textContent==='Stop'?'Review in progress…':'Start a review in settings to evaluate this move.'
 else if(flagged(i)&&best)message=(loss>15000?'The mate evaluation changed.':'This loses about '+(loss/100).toFixed(2)+' pawns.')+' Try '+san(before,best,list)+'.'
 else if(threat)message='They are threatening a knight fork on '+sq(threat.j)+'.'
 else if(check(s))message='Check! The opponent must respond to the attack on the king.'
 else if(n.includes('O-O'))message='Castling moves the king to safety and brings the rook into play.'
 else if(n.includes('x'))message='This captures the '+({q:'queen',b:'bishop',n:'knight',p:'pawn',r:'rook'})[before.b[m.j].toLowerCase()||'p']+' on '+sq(m.j)+'.'
 else if(r?.best){let replies=legal(s),reply=replies.find(x=>uci(x)===r.best);message=reply?'The strongest reply here is '+san(s,reply,replies)+'.':'Step forward to see the continuation.'}
 else message='Step forward to see the continuation.'
 $('verdict').innerHTML=i?badge(i,preview)+'<span>'+n+(preview?' is best':label==='Book'?' is a book move':label?' is '+(['Blunder','Mistake','Miss'].includes(label)?'a ':label==='Inaccuracy'?'an ':'')+label.toLowerCase():'')+'</span>':'Start position'
 set('advice',message)
 $('advice').title=message
 if(alternative&&r&&(label!=='Book'||preview)){let b=document.createElement('button');b.textContent=preview?'Return':'Show best';b.onclick=()=>$('idea').click();$('advice').append(' ',b)}
 $('idea').disabled=!alternative
 $('advance').innerHTML=icon(preview?'back':'forward')+(preview?'Return to game':i===moves.length?'Review again':'Next')
 drawGraph();drawMoves(scroll)
 $('progress').max=positions.length;$('progress').value=results.length
 set('engine',$('status').textContent.split(' · ')[0]);$('engine').parentElement.title=$('status').textContent
}
