(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TocaquiCustomFormats=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
 const margin=5,gap=2,MIN=400,MAX=2870;
 const parse=id=>{
  const m=typeof id==='string'&&/^custom-([1-9]\d{2,3})x([1-9]\d{2,3})-r(0|[1-9]\d{0,3})-f([12])$/.exec(id);
  if(!m||m[0]!==id)return null;
  const [w,h,r,faces]=m.slice(1).map(Number);
  if(w<MIN||h<MIN||w>MAX||h>MAX||Math.min(w,h)>2000||r>Math.min(w,h)/2)return null;
  return {id,widthMm:w/10,heightMm:h/10,radiusMm:r/10,faces};
 };
 function encode({widthMm,heightMm,radiusMm=0,faces=1}){
  const raw=[widthMm,heightMm,radiusMm].map(Number);
  if(raw.some(n=>!Number.isFinite(n)||Math.abs(n*10-Math.round(n*10))>1e-7))throw Error('Usa medidas con precisión de 0,1 mm.');
  const [w,h,r]=raw.map(n=>Math.round(n*10));
  const id='custom-'+w+'x'+h+'-r'+r+'-f'+faces;
  if(!parse(id))throw Error('La medida debe caber en A4 con 5 mm de margen, mínimo 4 cm por lado; revisa esquinas y caras.');
  return id;
 }
 function layout(id){
  const f=parse(id);if(!f)return null;
  const {widthMm:cw,heightMm:ch,radiusMm:rx}=f;
  const choices=[[210,297],[297,210]].map(([w,h])=>{
   const cols=Math.floor((w-2*margin+gap+1e-7)/(cw+gap)),rows=Math.floor((h-2*margin+gap+1e-7)/(ch+gap));
   return {w,h,cols,rows,count:cols*rows};
  }).sort((a,b)=>b.count-a.count);
  const {w,h,cols,rows,count}=choices[0];
  const left=(w-cols*cw-(cols-1)*gap)/2,top=(h-rows*ch-(rows-1)*gap)/2;
  const rects=Array.from({length:count},(_,i)=>({x:left+(i%cols)*(cw+gap),y:top+Math.floor(i/cols)*(ch+gap),width:cw,height:ch,rx}));
  return {w,h,cols,rows,count,cw,ch,gx:gap,gy:gap,left,top,rects,xs:[...new Set(rects.flatMap(r=>[r.x,r.x+r.width]))],ys:[...new Set(rects.flatMap(r=>[r.y,r.y+r.height]))]};
 }
 function label(id){const f=parse(id);return f?f.widthMm/10+' × '+f.heightMm/10+' cm':null}
 function artworkDimensions(id){const f=parse(id);return f?[Math.round(f.widthMm*300/25.4),Math.round(f.heightMm*300/25.4)]:null}
 const standardFormats=new Set(['pvc-horizontal','pvc-vertical','10x15','plaque-8x8','plaque-10x10','plaque-12x12','magnet-horizontal','magnet-square']);
 // Art has no physical identity: only the target needs to be a valid size.
 function compatible(target,_category){return standardFormats.has(target)||!!parse(target)}
 function gridStyle(id){const g=layout(id);return g?{position:'absolute',inset:0,display:'grid',gridTemplateColumns:'repeat('+g.cols+','+g.cw+'mm)',gridTemplateRows:'repeat('+g.rows+','+g.ch+'mm)',gap:g.gy+'mm '+g.gx+'mm',justifyContent:'start',alignContent:'start',padding:g.top+'mm '+g.left+'mm',height:'100%',boxSizing:'border-box'}:undefined}
 function cardStyle(id){const f=parse(id);return f?{width:f.widthMm+'mm',height:f.heightMm+'mm',borderRadius:f.radiusMm+'mm','--custom-radius':f.radiusMm+'mm'}:undefined}
 return Object.freeze({parse,encode,layout,label,artworkDimensions,compatible,gridStyle,cardStyle});
});
