// Cada número es estable a través de todas las vistas y los filtros.
const alphabet=new Intl.Collator('es',{sensitivity:'base',numeric:true,ignorePunctuation:true})
export const byTitle=(a,b)=>alphabet.compare(a.full,b.full)||alphabet.compare(a.name,b.name)
export function collection(data,editions){
 const ids=Object.keys(editions)
 const games=data.map(g=>{
   const full=g.title.replace(/^[^\p{L}\p{N}¡¿]+\s+/u,'').trim()
   const pieces=full.match(/^(.*?)\s+[·—–]\s+(.+)$/)||full.match(/^(.*?)\s*\((.+)\)$/)||full.match(/^(.+?): (.+)$/)
   const label=pieces?.[1]||full
   const display=label===label.toUpperCase()?label.toLowerCase().replace(/(^|\s)(\p{L})/gu,(_,x,y)=>x+y.toUpperCase()):label
   const secondary=g.also?editions[g.also.model]:null
   const modelLabel=editions[g.model].model+(secondary?' + '+secondary.model:'')
   return {...g,full,label,modelLabel,secondary,sub:pieces?.[2]||'',display,edition:editions[g.model]}
 }).sort((a,b)=>ids.indexOf(a.model)-ids.indexOf(b.model)||byTitle(a,b))
 const counts={}
 for(const g of games)counts[g.display]=(counts[g.display]||0)+1
 games.forEach((g,i)=>{
  g.serial=String(i+1).padStart(2,'0')
  g.caption=counts[g.display]>1&&g.sub?g.display+' · '+g.sub.replace(/^Versión /,''):g.display
 })
 return games
}
export const byModel=(game,id)=>!id||game.model===id||game.also?.model===id
export const clean=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
export function matches(g,query){
 const q=clean(query)
 return !q||(/^#?\d+$/.test(q)?Number(g.serial)===Number(q.replace('#','')):clean(g.full+' '+g.name+' '+g.modelLabel+' '+g.genre).includes(q))
}

export const frontCount=n=>n<=7?n:n<=12?6:n<=17?5:4
