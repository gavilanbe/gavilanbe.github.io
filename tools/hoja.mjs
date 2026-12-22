// hoja de contactos: node tools/hoja.mjs salida cols w h archivos...
import sharp from 'sharp';import path from 'path';const [out,cols,w,h,...fs]=process.argv.slice(2);const C=+cols,W=+w,H=+h;
const it=await Promise.all(fs.map(async(f,i)=>({input:await sharp(f).resize(W,H,{fit:'cover'}).composite([{input:Buffer.from(`<svg width="${W}" height="18"><rect width="${W}" height="18" fill="#000a"/><text x="4" y="13" font-size="12" font-family="Arial" fill="#fff">${path.basename(f).replace(/\..*/,'')}</text></svg>`),top:0,left:0}]).toBuffer(),left:(i%C)*(W+4),top:(i/C|0)*(H+4)})));
await sharp({create:{width:C*(W+4),height:Math.ceil(fs.length/C)*(H+4),channels:3,background:'#222'}}).composite(it).jpeg({quality:80}).toFile(out);
