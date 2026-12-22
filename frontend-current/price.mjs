export function cost(f,n,a,b){
 const nights=(Date.parse(b)-Date.parse(a))/86400000
 if(!Number.isInteger(nights)||nights<1||nights>366||!Number.isInteger(n)||n<1||n>f.guests)return 0
 let total=0
 for(let i=0;i<nights;i++){
  const day=new Date(Date.parse(a)+86400000*i).toISOString().slice(0,10)
  const p=f.periods.find(x=>x.from<=day&&day<=x.to)
  const base=(p?.prices||f.prices)[n-1]
  total+=n*(nights<15?Math.ceil(Math.round(base*100)*13/5000)*500:Math.round(base*100))
 }
 return total
}
