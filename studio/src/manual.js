import {cap} from './controls.js'

export function manual(icon,hasRoom){
 const tabs=['Mando','Habitación','Teclado']
 const pad=[['A','Jugar o insertar','play'],['B','Favorito','fav'],['X','Ver ficha','info'],['Y','Al azar','random']]
 const shortcuts=[['← →','Cambiar juego'],['↑ ↓','Recorrer baldas'],['1 – 4','Vistas'],['V','Ampliar'],['E','Ver acciones'],['C','Catálogo'],['/','Buscar'],['N','Luz'],['M','Sonido'],['Esc','Volver']]
 const tips=[
 ['home','Arrastra para mirar alrededor. Toca la radio, la ventana o el gato. El logotipo repite la entrada.'],
 ['shelf','Pulsa una placa para abrir su balda. Busca por número o título. Toca para insertar. Mantén pulsado para ver la ficha. También puedes arrastrar el cartucho hasta la consola.'],
 ['pad','Acércate a la consola para probar POWER y RESET. Toca el cartucho para extraerlo.'],
 ['pocket','Gira la portátil con el dedo. Pulsa SELECT para ampliarla y START para jugar.']]
 return '<section class="help manual"><h2 id="modalName">'+icon('pad')+'Controles</h2>'+
 '<div class="guideTabs" role="group" aria-label="Secciones de la guía">'+tabs.map((t,i)=>'<button data-guide="'+i+'" aria-pressed="'+(i===0)+'" aria-controls="guide'+i+'">'+t+'</button>').join('')+'</div>'+
 '<section id="guide0"><p>Puedes pulsar estos botones, tocarlos en el mando 3D o usar las mismas letras en tu teclado.</p>'+
 '<div class="padGrid">'+pad.map(([l,t,a])=>'<button data-test="'+a+'" aria-label="'+l+' · '+t+'">'+cap(l)+t+'</button>').join('')+'</div>'+
 '<div class="crossKeys"><button data-test="prev" aria-label="Anterior">'+icon('prev')+'</button><span>Cambiar de juego</span><button data-test="next" aria-label="Siguiente">'+icon('next')+'</button></div></section>'+
 '<section id="guide1" hidden><div class="sceneTips">'+tips.map(([key,t])=>'<div>'+icon(key)+'<p>'+t+'</p></div>').join('')+'</div>'+
 (hasRoom?'<button class="primary" data-test="reveal">'+icon('eye')+'Explorar la habitación</button>':'')+'</section>'+
 '<section id="guide2" hidden><div class="keyTable">'+shortcuts.map(([key,t])=>'<div><kbd>'+key+'</kbd>'+t+'</div>').join('')+'</div><p>Pulsa Intro para insertar o jugar. En la ficha, usa las flechas para girar el cartucho. Con <kbd>?</kbd> vuelves a esta guía.</p></section>'+
 '<a class="secondary" href="?lite'+location.hash+'">'+icon('pocket')+'Modo ligero · sin 3D</a>'+
 '<small>Los favoritos se guardan en este navegador. Los juegos web necesitan conexión.</small></section>'
}
export function chooseGuide(root,index){
 for(const b of root.querySelectorAll('[data-guide]')){
  const show=b.dataset.guide===index
  b.setAttribute('aria-pressed',String(show))
  root.querySelector('#guide'+b.dataset.guide).hidden=!show
 }
}
