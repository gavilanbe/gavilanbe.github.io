// GAVILANBE — nueve letras, nueve bloques. Cada pieza vive en una celda de 100×100 (y hacia abajo).
export const COL={noche:'#1C2340',hueso:'#F3E9D8',ambar:'#FFAE12',brasa:'#F2482B',pizarra:'#4A5F8F'};
// Letras: trazo 36, esquinas de cuarto de círculo, ojales de radio 14. [ancho, contornos evenodd]
const O=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;
export const LETRAS={
  G:[100,`M100 0H50A50 50 0 0 0 50 100H100V44H54V60H66V68H50A18 18 0 0 1 50 32H100Z`],
  A:[100,`M0 100V50A50 50 0 0 1 100 50V100H65V82H35V100Z${O(50,50,14)}`],
  V:[104,`M0 0H37L52 56L67 0H104L74 84A23 23 0 0 1 30 84Z`],
  I:[36,`M0 0H36V100H0Z`],
  L:[84,`M0 0H36V50A18 18 0 0 0 54 68H84V100H50A50 50 0 0 1 0 50Z`],
  N:[100,`M0 100V0H50A50 50 0 0 1 100 50V100H64V50A14 14 0 0 0 36 50V100Z`],
  B:[96,`M0 0H60A27 27 0 0 1 81 47A28.5 28.5 0 0 1 67 100H0Z${O(48,29,10)}${O(50,71,11)}`],
  E:[90,`M50 0H90V32H50A14 14 0 0 0 38 40H84V62H38A14 14 0 0 0 50 68H90V100H50A50 50 0 0 1 50 0Z`],
};
export const NOMBRE='GAVILANBE';
// Posición de cada letra en el rótulo de una línea (con pares ajustados)
const PAR={AV:-7,VI:-3,LA:-3,GA:-1};
export const RENGLON=(()=>{let x=0;const r=[...NOMBRE].map((l,i)=>{x+=i?9+(PAR[NOMBRE[i-1]+l]||0):0;const o={l,x,w:LETRAS[l][0]};x+=o.w;return o});r.ancho=x;return r})();
// La cara del gavilán: por celda, fondo + capas [color, contorno]
const H=COL;
export const CARA=[
  {f:H.hueso, c:[[H.noche,'M100 0V100L0 40A100 100 0 0 1 100 0Z']]},
  {f:H.noche, c:[[H.pizarra,'M0 0H100L50 58Z']]},
  {f:H.hueso, c:[[H.noche,'M0 0V100L100 40A100 100 0 0 0 0 0Z']]},
  {f:H.noche, c:[[H.ambar,'M0 0L100 60V62A50 50 0 0 1 0 50Z'],[H.noche,'M38 22L83.5 49.4A23.5 23.5 0 1 1 38 22Z']]},
  {f:H.noche, c:[[H.ambar,'M50 34A50 50 0 0 1 100 84V100H0V84A50 50 0 0 1 50 34Z']]},
  {f:H.noche, c:[[H.ambar,'M100 0L0 60V62A50 50 0 0 0 100 50Z'],[H.noche,'M62 22L16.5 49.4A23.5 23.5 0 1 0 62 22Z']]},
  {f:H.hueso, c:[[H.brasa,'M0 0H100V20H0ZM10 40H100V60H22ZM40 80H100V100H70Z']]},
  {f:H.hueso, c:[[H.noche,'M0 0H100C100 34 62 40 50 90C38 40 0 34 0 0Z']]},
  {f:H.hueso, c:[[H.brasa,'M100 0H0V20H100ZM90 40H0V60H78ZM60 80H0V100H30Z']]},
];
