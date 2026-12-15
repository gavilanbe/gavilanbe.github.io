export function catalog(games,notes){
 return games.map(game=>{
  const copy=notes[game.name]
  const thumb=copy?.artwork?'assets/collection/'+game.name+'.svg':game.thumb||'assets/gavilanbe.svg'
  const preview=!copy?.artwork&&game.thumb?thumb.replace(/^thumbs\/([^/]+)\.\w+/,'thumbs/s/$1.webp'):''
  return {...game,thumb,preview,genre:copy?.genre||'Otros',short:copy?.short||game.tagline}
 })
}
