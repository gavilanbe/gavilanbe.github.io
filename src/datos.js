import crudo from '../data/games.json';import comandos from '../data/comandos.json';
// Un cajón por modelo, del más nuevo al más viejo. Son nueve: con más modelos, `ids` admite varios por cajón y `ns` guarda el nombre de cada uno.
export const MODELOS=[
  {id:'opus-5.6',ids:['opus-5.6'],n:'Opus 5.6',c:'#F582AE',t:'#1C2340'},
  {id:'astra-6.3',ids:['astra-6.3','astra'],ns:['Astra 6.3','Astra'],n:'Astra',c:'#A9D62F',t:'#1C2340'},
  {id:'fable-5.2',ids:['fable-5.2'],n:'Fable 5.2',c:'#FF6A4B',t:'#1C2340'},
  {id:'opus-5.5',ids:['opus-5.5'],n:'Opus 5.5',c:'#CDBEEA',t:'#1C2340',iris:1},
  {id:'fable-5.1',ids:['fable-5.1'],n:'Fable 5.1',c:'#79C3F0',t:'#1C2340'},
  {id:'fable',ids:['fable'],n:'Fable 5',c:'#7350DC',t:'#F3E9D8'},
  {id:'opus-4.8',ids:['opus-4.8'],n:'Opus 4.8',c:'#DDA02E',t:'#1C2340',oro:1},
  {id:'opus-4.7',ids:['opus-4.7'],n:'Opus 4.7',c:'#292B38',t:'#F3E9D8'},
  {id:'opus-4.6',ids:['opus-4.6'],n:'Opus 4.6',c:'#C6C0B4',t:'#1C2340'},
];
const nombreModelo=id=>{const m=MODELOS.find(m=>m.ids.includes(id));return m?.ns?.[m.ids.indexOf(id)]||m?.n||id};
// Juegos con controles táctiles comprobados. v = vertical, h = apaisado.
const MOVIL={barcanueva:'v',bitxo:'v',ceba:'h','chef-game':'v',chromara:'v',covada:'v',cuchi:'v','gacha-zoo':'v',glup:'h',kaizen:'v','la-ballena-alegre':'v',makinamon:'v',mambolas:'v','makinamon-pulso':'v','msemmen-clicker':'v','nagu-gavi':'h',nahugavi:'h',pantastic:'v',poketaktiks:'h',stratecorum:'h','poke-autobattler':'v','poke-wars':'h','rana-gba':'h','spore-quest':'v','sprout-game':'v','srak-l-zit':'v','srak-l-zit-2':'h',tamamon:'v','terminal-mundo':'v',torremon:'v',trazo:'h',westieware:'v'};
const SIN_VIDEO=new Set(['dakino','png-to-svg-app','la-ballena-alegre','gomi','monster-battler','pokechess','ceba','chef-game']);
// Sin captura: la portada se dibuja. Averiados: su página publicada no arranca.
const ARTE=new Set(['multiblex','sprout-gbc','dakino']);const ROTOS=new Set(['dakino']);
const partir=t=>{let r=t.trim();const m=r.match(/^(\S+)\s+(.+)$/);if(m&&!/[\p{L}\p{N}]/u.test(m[1]))r=m[2];const c=r.match(/^(.*?)\s+[·—–]\s+(.+)$/)||r.match(/^(.*?):\s+(.+)$/)||r.match(/^(.*?)\s*\((.+)\)$/);return c?[c[1],c[2]]:[r,'']};
export const JUEGOS=crudo.map(g=>{const[t,s]=partir(g.title);const mod=MODELOS.find(m=>m.ids.includes(g.model))||MODELOS.at(-1);
  return{id:g.name,titulo:t,sub:s,texto:g.tagline,url:g.play,repo:g.repo,mod,modelo:nombreModelo(g.model),con:g.also?`${g.also.note} ${nombreModelo(g.also.model)}`:'',nuevo:!!g.new,
    aparato:g.play?'consola':'pc',movil:g.play?MOVIL[g.name]||'':'',cmd:comandos[g.name]||[],video:g.play&&!SIN_VIDEO.has(g.name)?`media/pc/${g.name}.mp4`:'',videoM:g.play&&!['la-ballena-alegre','monster-battler'].includes(g.name)?`media/movil/${g.name}.mp4`:'',foto:g.thumb,arte:ARTE.has(g.name),roto:ROTOS.has(g.name)}})
  .sort((a,b)=>MODELOS.indexOf(a.mod)-MODELOS.indexOf(b.mod)||a.aparato.localeCompare(b.aparato)||a.titulo.localeCompare(b.titulo,'es'));
export const lista=f=>f.tipo==='modelo'?JUEGOS.filter(j=>j.mod.id===f.id):f.tipo==='portatil'?JUEGOS.filter(j=>j.movil):f.tipo==='todos'?JUEGOS:JUEGOS.filter(j=>j.aparato===f.tipo);
export const TOTAL={todos:JUEGOS.length,consola:lista({tipo:'consola'}).length,pc:lista({tipo:'pc'}).length,portatil:lista({tipo:'portatil'}).length};
