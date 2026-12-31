const signs={
 book:['Book','book','book'],
 brilliant:['Brilliant','brilliant','!!'],only:['Great','only','!'],best:['Best','best','★'],excellent:['Excellent','great','👍'],good:['Good','good','✓'],
 inexact:['Inaccuracy','inexact','?!'],warn:['Mistake','warn','?'],miss:['Miss','miss','×'],bad:['Blunder','bad','??']
}
// The classifications are Aftermove estimates based on Stockfish scores.
function grade(i){
 let a=results[i-1],b=results[i]
 // Opening recognition is independent of the engine and stable across depths.
 // Do not hide a mating move, a missed forced win or a newly allowed forced mate.
 const forced=a&&b&&((a.cp>15000&&b.cp>-15000)||(a.cp>=-15000&&b.cp>15000))
 const terminal=i===game.moves.length&&game.terminal
 if(game.book?.[i]&&!forced&&!terminal)return signs.book
 if(!a||!b)return ['','','']
 if(b.annotation)return b.annotation
 const m=game.moves[i-1],loss=a.cp+b.cp,before=game.positions[i-1],after=game.positions[i]
 let verdict
 if(a.best===uci(m)){
  const value=p=>values[p.toLowerCase()]||0,price=value(before.b[m.i])-value(before.b[m.j])
  const offer=price>=300&&a.cp>=-50&&a.cp<300&&!m.p&&legal(after).some(x=>x.j===m.j&&value(after.b[x.i])<price)
  verdict=offer?signs.brilliant:a.cp>=0&&a.cp<350&&results[i-2]?.cp>100?signs.only:signs.best
 }else verdict=a.cp>15000&&b.cp>-15000?signs.miss:loss>=200?signs.bad:loss>=100?signs.warn:loss>=50?signs.inexact:loss<=15?signs.excellent:signs.good
 return b.annotation=verdict
}
const flagged=i=>['bad','warn','inexact','miss'].includes(grade(i)[1])
function symbolBadge([label,cls,mark]){
 if(!mark)return ''
 const artwork=cls==='book'?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5Q6 3 11 6V20Q6 17 2 19ZM22 5Q18 3 13 6V20Q18 17 22 19Z" fill="#fff"/></svg>':cls==='best'?icon('star'):cls==='great'?'<svg viewBox="0 0 24 24"><path fill="white" d="M2 10H6V21H2ZM8 10L13 3Q16 2 16 5L15 9H21Q23 9 22 13L20 20Q20 21 17 21H8Z"/></svg>':cls==='good'?'<svg viewBox="0 0 24 24"><path d="M4 13L10 19L21 5" fill="none" stroke="white" stroke-width="4" stroke-linecap="round"/></svg>':mark
 return '<span class="badge '+cls+'" title="'+label+'" aria-label="'+label+'">'+artwork+'</span>'
}
function badge(i,alt=false){return symbolBadge(alt?signs.best:grade(i))}
$('legend').innerHTML=Object.values(signs).map(v=>'<div>'+symbolBadge(v)+v[0]+'</div>').join('')
