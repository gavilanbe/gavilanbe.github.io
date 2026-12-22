// Aplana los contornos de la marca (M L H V A a C Z) a polilíneas.
export function aplanar(d,paso=6){
  const t=d.match(/[MLHVAaCZ]|-?\d*\.?\d+/g);let i=0,c='',x=0,y=0,p=[];const out=[];const n=()=>+t[i++];
  const arco=(x1,y1,rx,ry,la,sw,x2,y2)=>{const dx=(x1-x2)/2,dy=(y1-y2)/2;let l=dx*dx/rx/rx+dy*dy/ry/ry;if(l>1){const s=Math.sqrt(l);rx*=s;ry*=s;}
    const k=(la===sw?-1:1)*Math.sqrt(Math.max(0,(rx*rx*ry*ry-rx*rx*dy*dy-ry*ry*dx*dx)/(rx*rx*dy*dy+ry*ry*dx*dx)));
    const cx=k*rx*dy/ry,cy=-k*ry*dx/rx,ox=cx+(x1+x2)/2,oy=cy+(y1+y2)/2;let a=Math.atan2((dy-cy)/ry,(dx-cx)/rx),b=Math.atan2((-dy-cy)/ry,(-dx-cx)/rx)-a;
    if(sw&&b<0)b+=2*Math.PI;if(!sw&&b>0)b-=2*Math.PI;const m=Math.max(2,Math.ceil(Math.abs(b)*180/Math.PI/paso));for(let j=1;j<=m;j++)p.push([ox+rx*Math.cos(a+b*j/m),oy+ry*Math.sin(a+b*j/m)])};
  while(i<t.length){if(/[A-Za-z]/.test(t[i]))c=t[i++];
    if(c==='Z'){if(p.length>1){const[a,b]=[p[0],p.at(-1)];if(Math.hypot(a[0]-b[0],a[1]-b[1])<.01)p.pop()}if(p.length>2)out.push(p);p=[];continue}
    if(c==='M'){x=n();y=n();p=[[x,y]];c='L';continue}
    if(c==='L'){x=n();y=n();p.push([x,y])}else if(c==='H'){x=n();p.push([x,y])}else if(c==='V'){y=n();p.push([x,y])}
    else if(c==='C'){const a=[n(),n(),n(),n(),n(),n()];for(let j=1;j<=14;j++){const u=j/14,v=1-u;p.push([v*v*v*x+3*v*v*u*a[0]+3*v*u*u*a[2]+u*u*u*a[4],v*v*v*y+3*v*v*u*a[1]+3*v*u*u*a[3]+u*u*u*a[5]])}x=a[4];y=a[5]}
    else if(c==='A'||c==='a'){const rx=n(),ry=n();n();const la=n(),sw=n();let X=n(),Y=n();if(c==='a'){X+=x;Y+=y}arco(x,y,rx,ry,la,sw,X,Y);x=X;y=Y}}
  return out}
