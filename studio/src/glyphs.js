// Cada pieza tiene un contorno continuo y uno o dos esmaltes. Los acentos
// heredan la tinta de la tecla cuando el fondo cambia a dorado.
const symbols={
 home:'<path fill="var(--enamel,#ff977d)" d="m2 10 8.6-7.1a2.3 2.3 0 0 1 2.8 0L22 10l-2 2-8-6.5L4 12z"/><path d="M4.6 12v6.8a2 2 0 0 0 2 2h3v-4.1a2.4 2.4 0 1 1 4.8 0v4.1h3a2 2 0 0 0 2-2V12"/><path stroke-width="2.8" d="M12 10.4h.01"/>',
 shelf:'<path d="M3 20.7V4.8c0-1 .6-1.6 1.7-1.6h14.6q1.7 0 1.7 1.6v15.9M3 12.5h18M3 19.8h18"/><path stroke="var(--enamel,#ffc675)" stroke-width="2.4" d="M7.4 7v3m4-3v3m4-3.1 1.4 3.1M7.5 16.3h3m3.7 0h2.3"/>',
 pad:'<path d="M8.2 5.2h7.6c3 0 4.3 1.9 5 5.8l1 5.4c.5 2.9-2.2 4.2-4.1 2.6l-3.5-3.3H9.8L6.3 19c-2 1.6-4.6.3-4.1-2.6l1-5.4c.7-3.9 2-5.8 5-5.8Z"/><path d="M5.7 10.5h4.2M7.8 8.4v4.2"/><path stroke="var(--enamel,#baafff)" stroke-width="2.7" d="M14.4 11.6h.01m2.8-2.2h.01"/>',
 pocket:'<path d="M7 1.8h10a2.3 2.3 0 0 1 2.3 2.3v13.6a4.5 4.5 0 0 1-4.5 4.5H7a2.3 2.3 0 0 1-2.3-2.3V4.1A2.3 2.3 0 0 1 7 1.8Z"/><path fill="var(--enamel,#8ceddc)" stroke="none" d="M7.5 5h9v6.4h-9z"/><path d="M7.2 16.2h3.4m-1.7-1.7v3.4m5-1.1h.05m2.1-1.8h.05"/>',
 grid:'<path fill="var(--enamel,currentColor)" stroke="none" d="M2 5q0-3 3-3h3q3 0 3 3v3q0 3-3 3H5q-3 0-3-3ZM2 16q0-3 3-3h3q3 0 3 3v3q0 3-3 3H5q-3 0-3-3ZM13 16q0-3 3-3h3q3 0 3 3v3q0 3-3 3h-3q-3 0-3-3Z"/><path stroke="none" fill="var(--special,#ff8558)" d="M17.5.5Q19 5 23 6.5q-4 1.2-5.5 5.8-1-4.2-5.6-5.8 4.4-1.4 5.6-6Z"/>',
 shuffle:'<path d="M6.5 2.6h11a4 4 0 0 1 4 4v11a4 4 0 0 1-4 4h-11a4 4 0 0 1-4-4v-11a4 4 0 0 1 4-4Z"/><path stroke="var(--enamel,#ffdd75)" stroke-width="3.3" d="M7.6 7.6h.01m8.8 0h.01M7.6 16.4h.01m8.8 0h.01M12 12h.01"/>',
 heart:'<path fill="var(--heart-fill,none)" d="M12 20.8C9.7 19 2 14.2 2 8.9 2 3.2 8.5 1 12 6c3.5-5 10-2.8 10 2.9 0 5.3-7.7 10.1-10 11.9Z"/>',
 info:'<path d="M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0Z"/><path stroke-width="2.4" d="M11 11.6h1.3v5.1m-1.6 0h3"/><circle cx="12" cy="7.6" r="1.45" stroke="none" fill="currentColor"/>',
 moon:'<path stroke="none" fill="#ffdb83" d="M11 2.2A10 10 0 1 0 22 14C14.3 18 7.7 9 11 2.2Z"/><path fill="currentColor" stroke="none" d="M17 1q.8 5.2 5 6-4.6 1-5 6-1-5-5-6 4-1 5-6"/>',
 sun:'<path stroke="var(--enamel,#ffdc89)" d="M12 1.5v2m0 17v2M1.5 12h2m17 0h2M4.6 4.6 6 6m12 12 1.4 1.4m0-14.8L18 6M6 18l-1.4 1.4"/><circle stroke="none" fill="#ffdc89" cx="12" cy="12" r="5.6"/>',
 star:'<path fill="#ffe579" stroke="#fd9144" stroke-width="1" d="M12 0C14 9 15 10 24 12 15 14 14 15 12 24 10 15 9 14 0 12 9 10 10 9 12 0Z"/>'
}
const cache={}
export function glyph(id){
 if(!symbols[id])return ''
 return cache[id]??=('<svg aria-hidden="true" class="glyph glyph-'+id+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round">'+symbols[id]+'</svg>')
}
