/* Match a position, including the side to move, castling rights and legal
 * en passant. Ignore the halfmove counter so move-order transpositions match.
 */
function openingKey(s){
 const ep=s.ep>=0 && legal(s).some(m=>m.j===s.ep&&s.b[m.i].toLowerCase()==='p')?sq(s.ep):'-'
 return s.b.map(p=>p||'.').join('').replace(/\.+/g,g=>g.length)+'/'+s.t+'/'+s.c+'/'+ep
}
function classifyOpening(g){
 const matches=[null]
 let current=''
 for(let i=1;i<g.positions.length;i++){
  const entry=openingPositions[openingKey(g.positions[i])]
  if(!entry || i>entry[0]){matches.push(null);current='';continue}
  const [end,eco,name]=entry
  if(name)current=eco+' · '+name
  matches.push(current||'Known opening position')
 }
 return matches
}
