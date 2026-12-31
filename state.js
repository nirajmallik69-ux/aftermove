const $=id=>document.getElementById(id), set=(id,v)=>$(id).textContent=v
let game,index=0,flipped=false,preview=false,results=[],worker,timer,session=0
let autoplay,rawGame='',audioCtx,muted=false,toastTimer
const notice=msg=>{set('notice',msg);clearTimeout(toastTimer);toastTimer=setTimeout(()=>set('notice',''),2600)}
function remember(k,v){try{if(v===null)localStorage.removeItem(k);else if(v!==undefined)localStorage.setItem(k,v);return localStorage.getItem(k)}catch{return null}}
