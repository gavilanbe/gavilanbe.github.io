// Los saltos aislados (abrir una pestaña, cambiar de ventana) no cuentan.
// Se mide también la entrada en la sala y el vuelo de los cartuchos.
export function resolution(economy){
 const limits=economy?[430000,620000,850000]:[480000,710000,1020000,1420000,1920000]
 let tier=limits.length-1,misses=0,good=0,cooldown=0
 function reset(){misses=good=0;cooldown=3}
 return {
  ratio(w,h,dpr){
   return Math.min(Math.sqrt(limits[tier]/(w*h)),1810/w,1510/h,Math.max(1,dpr),w<700?1.8:1.58)
  },
  reset,
  sample(ms,busy){
   if(cooldown){cooldown--;return false}
   if(ms<=0||ms>600)return false
   const late=ms>(busy?36:52)
   misses=late?misses+(ms>85?2:1):Math.max(0,misses-1)
   good=busy&&ms<22?good+1:0
   if(misses>=6&&tier>0)tier--
   else if(good>=100&&tier<limits.length-1)tier++
   else return false
   reset();return true
  }
 }
}
