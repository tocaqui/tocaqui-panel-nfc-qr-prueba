const {test}=require('node:test'),assert=require('node:assert/strict');
const lib=require('../studio-template-library.js');
test('visual library groups all physical formats, including unknown data, without changing template IDs',()=>{
 const rows=[{id:'pvc',name:'Tarjeta personal',category:'pvc-vertical'},{id:'p',name:'Google reseñas',category:'plaque-10x10'},{id:'s',name:'Carta',category:'10x15'},{id:'m',name:'Wi-Fi',category:'magnet-square'},{id:'u',name:'Otro',category:'legacy'}];
 assert.deepEqual(rows.map(lib.groupFor),['pvc','plaques','signs','magnets','other']);
 assert.deepEqual(lib.matchTemplates(rows,{group:'plaques'}).map(x=>x.id),['p']);
 assert.deepEqual(lib.matchTemplates(rows,{search:'10 x 10 reseñas'}).map(x=>x.id),['p']);
 assert.deepEqual(lib.matchTemplates(rows,{search:'wifi'}).map(x=>x.id),['m']);
 assert.deepEqual(lib.matchTemplates(rows,{theme:'reviews'}).map(x=>x.id),['p']);
 assert.equal(lib.matchTemplates(rows,{search:'carta',group:'pvc'}).length,0);
 assert.equal(lib.groupFor({category:'constructor'}),'other');
});
test('recent sort, alphabetical sort and pagination never lose data or mutate original',()=>{
 const rows=Array.from({length:21},(_,i)=>({id:String(i),name:'Diseño '+String(i).padStart(2,'0'),category:'pvc-horizontal',updatedAt:1000+i}));
 const snapshot=JSON.stringify(rows),sorted=lib.matchTemplates(rows,{order:'recent'});
 assert.equal(sorted[0].id,'20');assert.equal(lib.matchTemplates(rows,{order:'name'})[0].id,'0');assert.equal(lib.matchTemplates(rows,{order:'recent',savedId:'3'})[0].id,'3');
 const pages=Array.from({length:4},(_,i)=>lib.pageOf(sorted,i+1,6).items).flat();assert.equal(new Set(pages.map(x=>x.id)).size,21);assert.equal(lib.pageOf(sorted,99,6).page,4);assert.equal(JSON.stringify(rows),snapshot);
});
test('menús y reseñas se reconocen aunque cambien sus nombres o medidas',()=>{
 const rows=[
 {id:'m1',name:'Menú digital',category:'10x15'},
 {id:'m2',name:'Menús QR',category:'plaque-10x10'},
 {id:'m3',name:'Cartas para restaurantes',category:'plaque-12x12'},
 {id:'g1',name:'Google Reseña',category:'10x15'},
 {id:'g2',name:'Opiniones de clientes',category:'plaque-10x10'},
 {id:'other',name:'Fotografía sin nombre',category:'legacy'}];
 assert.deepEqual(lib.matchTemplates(rows,{theme:'catalog'}).map(x=>x.id),['m1','m2','m3']);
 assert.deepEqual(lib.matchTemplates(rows,{theme:'reviews'}).map(x=>x.id),['g1','g2']);
 assert.deepEqual(lib.matchTemplates(rows,{theme:'catalog',format:'plaque-10x10'}).map(x=>x.id),['m2']);
 assert.deepEqual(lib.matchTemplates(rows,{search:'menú'}).map(x=>x.id),['m1','m2','m3']);
 assert.equal(lib.matchTemplates(rows,{theme:'other'}).length,1);
});
test('legacy artwork titles from the original library have the appropriate subject',()=>{
 for(const name of ['Burger 3','Burgers 1','MENU HAMBURGUESAS','Comida casera 1','CATALOGO']) assert.equal(lib.themeFor({name}),'catalog',name);
 for(const name of ['INSTA BLANCO','INSTA NEON','TIKTOK1','WHATSAPP 2']) assert.equal(lib.themeFor({name}),'social',name);
 for(const name of ['Google 8x8','Google réseñas 10x10','Google nuevo 10x15 2']) assert.equal(lib.themeFor({name}),'reviews',name);
});
