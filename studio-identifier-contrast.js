/* Screen and print share the same physical-position-aware black/white ink. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.TocaquiIdentifierContrast=api;
})(typeof globalThis==='object'?globalThis:this,function(){
 const sizes={'pvc-vertical':[54,85.6],'pvc-horizontal':[85.6,54],'10x15':[100,150],'plaque-8x8':[80,80],'plaque-10x10':[100,100],'plaque-12x12':[120,120],'magnet-horizontal':[60,40],'magnet-square':[50,50]};
 const pxPerMm=96/25.4,black='#000000',white='#ffffff';
 const linear=v=>{const x=v/255;return x<=0.04045?x/12.92:((x+0.055)/1.055)**2.4};
 function chooseInk(pixels){
  let blacks=0,whites=0,sum=0,count=0;
  for(let i=0;i+3<pixels.length;i+=4){
   const alpha=pixels[i+3]/255;
   const rgb=[0,1,2].map(k=>pixels[i+k]*alpha+255*(1-alpha));
   const l=0.2126*linear(rgb[0])+0.7152*linear(rgb[1])+0.0722*linear(rgb[2]);
   if((l+0.05)/0.05>=4.5)blacks++;
   if(1.05/(l+0.05)>=4.5)whites++;
   sum+=l;count++;
  }
  if(!count)return {color:black,outline:true};
  const darkInk=blacks===whites?sum/count>=Math.sqrt(0.0525)-0.05:blacks>whites;
  return {color:darkInk?black:white,outline:(darkInk?blacks:whites)<count*0.94};
 }
 function sizeFor(format){const f=(typeof module==='object'&&module.exports?require('./studio-custom-formats.js'):globalThis.TocaquiCustomFormats)?.parse(format);return f?[f.widthMm,f.heightMm]:sizes[format]||sizes['pvc-horizontal'];}
 function identifierRegion({format,position,length,fontSize=7,wrap=false,insetY=.05,lineMetrics=null}){
  const [mmW,mmH]=sizeFor(format),cardW=mmW*pxPerMm,cardH=mmH*pxPerMm;
  const metrics=lineMetrics?.length?lineMetrics:[{length,fontSize}];
  const widths=metrics.map(m=>Math.max(m.fontSize,m.length*m.fontSize*(lineMetrics?.length?.72:.65))+4);
  const w=Math.min(cardW*.9,Math.max(...widths));
  const h=Math.min(cardH*.96,metrics.reduce((sum,m,i)=>sum+(wrap?Math.max(1,Math.ceil(widths[i]/w)):1)*m.fontSize*1.5+2,0));

  const p=position==='back'?'bottom-right':position;
  const x=p?.endsWith('left')?cardW*0.05:p?.endsWith('center')?(cardW-w)/2:cardW*0.95-w;
  const y=p?.startsWith('top')?cardH*insetY:p?.startsWith('center')?(cardH-h)/2:cardH*(1-insetY)-h;
  return {x:Math.max(0,x),y:Math.max(0,y),w,h,cardW,cardH};
 }
 function sourceRegion(r,naturalW,naturalH,widthPct=100,bleedMm=0){
  const bleed=Math.max(0,bleedMm)*pxPerMm,scale=Math.max((r.cardW+2*bleed)/naturalW,(r.cardH+2*bleed)/naturalH);
  const scaleX=scale*Math.max(1,widthPct/100);
  const clip=(v,max)=>Math.max(0,Math.min(max,v));
  const x=clip(naturalW/2+(r.x-r.cardW/2)/scaleX,naturalW);
  const y=clip(naturalH/2+(r.y-r.cardH/2)/scale,naturalH);
  const right=clip(naturalW/2+(r.x+r.w-r.cardW/2)/scaleX,naturalW);
  const bottom=clip(naturalH/2+(r.y+r.h-r.cardH/2)/scale,naturalH);
  return {x,y,w:Math.max(0.001,right-x),h:Math.max(0.001,bottom-y)};
 }
 const cache=new Map();
 function artworkEntry(source){
  if(cache.has(source))return cache.get(source);
  const promise=new Promise((resolve,reject)=>{
   const img=new Image();
   let timer;const finish=(error)=>{clearTimeout(timer);img.onload=null;img.onerror=null;error?reject(error):resolve(img)};
   if(/^https?:/i.test(source)&&new URL(source,location.href).origin!==location.origin)img.crossOrigin='anonymous';
   img.onload=()=>finish();img.onerror=()=>finish(new Error('Imagen no disponible para análisis'));
   timer=setTimeout(()=>finish(new Error('Tiempo de análisis agotado')),3500);img.src=source;
  });
  const entry={promise,results:new Map()};cache.set(source,entry);
  if(cache.size>16)cache.delete(cache.keys().next().value);
  return entry;
 }
 function resolveInk(source,options){
  if(!source)return Promise.resolve({color:options.theme==='clean-white'?black:white,outline:false,state:'ready'});
  const entry=artworkEntry(source),key=JSON.stringify(options);
  if(entry.results.has(key))return entry.results.get(key);
  const result=entry.promise.then(img=>{
   const region=identifierRegion(options),parts=[];
   for(const bleed of new Set([0,options.bleedMm||0])){
    const s=sourceRegion(region,img.naturalWidth,img.naturalHeight,options.widthPct||100,bleed);
    const canvas=document.createElement('canvas');canvas.width=24;canvas.height=8;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    ctx.fillStyle='white';ctx.fillRect(0,0,24,8);
    ctx.drawImage(img,s.x,s.y,s.w,s.h,0,0,24,8);
    parts.push(...ctx.getImageData(0,0,24,8).data);
   }
   return {...chooseInk(parts),state:'ready'};
  }).catch(()=>({color:black,outline:true,state:'fallback'}));
  entry.results.set(key,result);
  if(entry.results.size>40)entry.results.delete(entry.results.keys().next().value);
  return result;
 }
 function shadowFor(ink){
  if(!ink.outline)return 'none';
  const color=ink.color===black?white:black;
  return ['-.45px 0',' .45px 0','0 -.45px','0 .45px'].map(offset=>offset.trim()+' '+color).join(',');
 }
 function waitForLabels(root,timeout=6000){
  return new Promise((resolve,reject)=>{
   const pending=()=>root.querySelector('[data-identifier-ink="pending"], [data-signature-ink="pending"]');
   if(!pending())return resolve();
   let timer;const observer=new MutationObserver(()=>{if(!pending()){clearTimeout(timer);observer.disconnect();resolve()}});
   observer.observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['data-identifier-ink','data-signature-ink']});
   timer=setTimeout(()=>{observer.disconnect();reject(new Error('Aún se está ajustando el contraste de los textos. Vuelve a intentar.'))},timeout);
  });
 }
 const signatureKinds=['web','whatsapp','email','address','custom'];
 function signatureText(kind,value){
  if(!signatureKinds.includes(kind))return '';
  const text=String(value??'').replace(/[\x00-\x1f\x7f]/g,' ').replace(/\s+/g,' ').trim().slice(0,60);
  return text?(kind==='whatsapp'?'WhatsApp '+text:text):'';
 }
 function signatureFont(format,length){const [w]=sizeFor(format);return Math.max(6,Math.min(7,Math.floor(w*pxPerMm*.86/Math.max(1,length)/.72*10)/10));}
 function signaturePosition(position){
  const [y,x]=String(position||'bottom-center').split('-');
  const style=y==='top'?{top:'5%'}:y==='center'?{top:'50%'}:{bottom:'2%'};
  Object.assign(style,x==='left'?{left:'5%',textAlign:'left'}:x==='right'?{right:'5%',textAlign:'right'}:{left:'50%',textAlign:'center'});
  const translate=[x==='center'?'translateX(-50%)':'',y==='center'?'translateY(-50%)':''].filter(Boolean).join(' ');if(translate)style.transform=translate;return style;
 }
 function signatureGroups(kinds,values,sizesByKind={},positions={}){
  const byPosition=new Map();
  for(const kind of signatureKinds.filter(k=>kinds.includes(k))){
   const text=signatureText(kind,values[kind]);if(!text)continue;
   const size=Math.min(16,Math.max(6,Number(sizesByKind[kind])||7));
   const requested=positions[kind]||'bottom-center';
   const position=/^(top|center|bottom)-(left|center|right)$/.test(requested)?requested:'bottom-center';
   if(!byPosition.has(position))byPosition.set(position,[]);
   byPosition.get(position).push({kind,text,size});
  }
  return [...byPosition].map(([position,lines])=>({position,lines}));
 }
 function overlap(a,b,margin=0.35){return !!a&&!!b&&a.width>0&&a.height>0&&b.width>0&&b.height>0&&a.left<b.right+margin&&a.right>b.left-margin&&a.top<b.bottom+margin&&a.bottom>b.top-margin;}
 function signatureCollision(root){
  if(!root)return false;
  for(const label of root.querySelectorAll('[data-print-signature]')){
    const a=label.getBoundingClientRect(),card=label.parentElement;if(a.width<=0||a.height<=0||!card)continue;
    const bounds=card.getBoundingClientRect();if(a.left<bounds.left||a.right>bounds.right||a.top<bounds.top||a.bottom>bounds.bottom)return true;
    for(const obstacle of card.querySelectorAll('[data-signature-obstacle], [data-identifier-ink], [data-print-signature]'))if(obstacle!==label&&overlap(a,obstacle.getBoundingClientRect()))return true;
  }
  return false;
 }
 return {chooseInk,identifierRegion,sourceRegion,resolveInk,shadowFor,waitForLabels,signatureText,signatureFont,signaturePosition,signatureGroups,overlap,signatureCollision};
});
