// Board indices run from a8 to h1. Scores are in centipawns.
const files='abcdefgh', sq=i=>files[i%8]+(8-(i>>3)), side=p=>!p?0:p===p.toUpperCase()?1:-1
const initial={b:[...'rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR'].map(p=>p==='.'?'':p),t:1,c:'KQkq',ep:-1}
const bishop=[[-1,-1],[-1,1],[1,-1],[1,1]],rook=[[0,1],[0,-1],[1,0],[-1,0]],queen=rook.concat(bishop),knight=queen.slice(4).flatMap(([x,y])=>[[2*x,y],[x,2*y]])
function step(i,x,y){
 let j=i+x+y*8
 return i%8+x<0||i%8+x>7||j<0||j>63?-1:j
}
function attacked(b,i,t){
 for(let [x,y] of knight)if(b[step(i,x,y)]===(t===1?'N':'n'))return true
 for(let [x,y] of queen){
  for(let j=step(i,x,y),d=1;j>=0;j=step(j,x,y),d++){
   if(!b[j])continue
   if(side(b[j])===t){
    let p=b[j].toLowerCase()
    if(p==='q'||p===(x*y?'b':'r')||d===1&&(p==='k'||p==='p'&&x&&y===t))return true
   }
   break
  }
 }
 return false
}
const check=s=>attacked(s.b,s.b.indexOf(s.t===1?'K':'k'),-s.t)
function play(s,m){
 let {i,j,p}=m,{t,c}=s,b=s.b.slice(),v=b[i].toLowerCase()
 if(v==='p'&&j===s.ep)b[j+t*8]=''
 if(v==='k'){
  c=c.replace(t===1?/[KQ]/g:/[kq]/g,'')
  if(Math.abs(i-j)===2){let r=j>i?i+3:i-4;b[(i+j)/2]=b[r];b[r]=''}
 }
 for(let k of [i,j])if(k===0||k===7||k===56||k===63)c=c.replace(({0:'q',7:'k',56:'Q',63:'K'})[k],'')
 b[j]=p?(t===1?p:p.toLowerCase()):b[i];b[i]=''
 return {b,t:-t,c,ep:v==='p'&&Math.abs(i-j)===16?(i+j)/2:-1}
}
function legal(s){
 let {b,t,c,ep}=s,out=[]
 for(let i=0;i<64;i++){
  if(side(b[i])!==t)continue
  let v=b[i].toLowerCase()
  function add(j,p=''){
   let m={i,j,p},n=play(s,m)
   if(!attacked(n.b,n.b.indexOf(t===1?'K':'k'),-t))out.push(m)
  }
  if(v==='p'){
   for(let x of [-1,0,1]){
    let j=step(i,x,-t)
    if(j<0||(x?side(b[j])!==-t&&j!==ep:!!b[j]))continue
    if(j<8||j>=56)for(let p of 'QRBN')add(j,p)
    else add(j)
    if(!x&&(i>>3)===(t===1?6:1)&&!b[j-8*t])add(j-8*t)
   }
   continue
  }
  for(let [x,y] of ({n:knight,b:bishop,r:rook,k:queen,q:queen})[v]){
   for(let j=step(i,x,y);j>=0&&side(b[j])!==t;j=step(j,x,y)){
    add(j)
    if(b[j]||v==='n'||v==='k')break
   }
  }
  if(v==='k'&&!check(s))for(let d of [-1,1]){
   let key=d===1?'K':'Q'
   if(c.includes(t===1?key:key.toLowerCase())&&!b[i+d]&&!b[i+2*d]&&(d===1||!b[i-3])&&!attacked(b,i+d,-t))add(i+2*d)
  }
 }
 return out
}
const uci=m=>sq(m.i)+sq(m.j)+m.p.toLowerCase()
function san(s,m,list){
 let {i,j,p}=m,v=s.b[i].toUpperCase(),cap=s.b[j]||v==='P'&&s.ep===j
 if(v==='K'&&Math.abs(i-j)===2)return j>i?'O-O':'O-O-O'
 let a=list.filter(x=>x.i!==i&&x.j===j&&s.b[x.i]===s.b[i])
 let dis=!a.length?'':a.every(x=>x.i%8!==i%8)?sq(i)[0]:a.every(x=>(x.i>>3)!==(i>>3))?sq(i)[1]:sq(i)
 return (v==='P'?cap?sq(i)[0]:'':v+dis)+(cap?'x':'')+sq(j)+(p?'='+p:'')
}
function parse(raw){
 let tags=Object.fromEntries([...raw.matchAll(/^\s*\[(\w+)\s+"(.*)"\s*\]\s*$/gm)].map(m=>[m[1],m[2]]))
 if(tags.FEN&& !tags.FEN.startsWith('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - '))throw Error('Choose a standard game from the starting position.')
 let body=raw.replace(/^\s*\[.*\]\s*$/gm,' ').replace(/\{[^}]*\}|;[^\n]*|\$\d+|\d+\.+/g,' ')
 while(/\([^()]*\)/.test(body))body=body.replace(/\([^()]*\)/g,' ')
 let positions=[initial],moves=[],names=[],result=tags.Result||'*'
 for(let token of body.trim().split(/\s+/)){
  if(['1-0','0-1','1/2-1/2','*'].includes(token)){result=token;break}
  let key=token.replace(/[+#!?]/g,'').replace(/0/g,'O')
  if(!key)continue
  let s=positions.at(-1),list=legal(s),m=list.find(x=>san(s,x,list)===key)
  if(!m)throw Error('Cannot read '+token.slice(0,24)+' on move '+(1+Math.floor(moves.length/2))+'. Use one standard PGN.')
  moves.push(m);positions.push(play(s,m));names.push(token.replace(/[!?]/g,''))
 }
 if(!moves.length)throw Error('Paste a completed game first.')
 return {positions,moves,names,tags,result}
}
const values={p:100,n:320,b:335,r:500,q:900,k:0}
function score(s){
 let total=0
 s.b.forEach((p,i)=>{
  if(!p)return
  let v=p.toLowerCase(),center=7-Math.abs(i%8-3.5)-Math.abs((i>>3)-3.5)
  total+=side(p)*(values[v]+center*({p:4,n:8,b:4,q:1,r:0,k:-4})[v]+(v==='p'?5*(side(p)>0?6-(i>>3):(i>>3)-1):0))
 })
 return total*s.t
}
function search(s,d,alpha=-50000,beta=50000){
 let l=legal(s)
 if(!l.length)return {cp:check(s)?-30000-d:0}
 let best,cp=-50000
 if(d<=0){
  cp=score(s)
  if(d<=-2||cp>=beta)return {cp}
  if(!check(s))l=l.filter(m=>s.b[m.j]||m.p)
  else cp=-50000
 }
 l.sort((a,b)=>Number(!!s.b[b.j])-Number(!!s.b[a.j]))
 for(let m of l){
  let value=-search(play(s,m),d-1,-beta,-alpha).cp
  if(value>cp){cp=value;best=m}
  alpha=Math.max(cp,alpha)
  if(alpha>=beta)break
 }
 return {cp,best:best&&uci(best)}
}
