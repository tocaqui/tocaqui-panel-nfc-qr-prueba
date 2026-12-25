const test=require('node:test'),a=require('node:assert/strict'),d=require('../destinations.js');
test('merchant link, only recognized HTTPS host and path',()=>{
 a.equal(d.paymentUrl('https://mpago.la/TEST'),'https://mpago.la/TEST');
 for(const bad of ['http://mpago.la/TEST','https://mpago.la.evil.example/TEST','https://mpago.la@evil.example/TEST','https://foo:bar@mpago.la/TEST','https://mpago.la/','javascript:alert(1)','https://mpago.la:444/TEST'])a.equal(d.paymentUrl(bad),'');
});
test('valid guest credentials with explicit confirmation and URL round trip',()=>{
 const s='Invitados; café',p='clave;:⁑123';const url=d.wifiUrl(s,p,'WPA',true);
 a.equal(new URL(url).pathname,'/wifi/');a.deepEqual(d.parseWifiUrl(url),{ssid:s,password:p,security:'WPA'});
 a.equal(d.wifiUrl(s,p,'WPA',false),'');a.equal(d.wifiUrl('Red','123','WPA',true),'');
 a.equal(d.wifiUrl('x'.repeat(33),p,'WPA',true),'');
 a.equal(d.parseWifiUrl(url.replace('go.tocaqui.store','evil.example')),null);
 a.equal(d.parseWifiUrl('https://go.tocaqui.store/wifi/#v=1&s=red&t=WPA&p=x'),null);
});
test('open network and standard direct QR with escaped punctuation',()=>{
 const data=d.wifiData('Visitas','ignored','nopass');
 a.deepEqual(data,{ssid:'Visitas',password:'',security:'nopass'});
 a.equal(d.directWifiPayload(data),'WIFI:T:nopass;S:Visitas;;');
 a.equal(d.directWifiPayload(d.wifiData('A;B','abc:1234','WPA')),'WIFI:T:WPA;S:A\\;B;P:abc\\:1234;;');
});
test('infer new routes without reclassifying catalog/other HTTPS',()=>{
 a.equal(d.infer('https://mpago.la/demo'),'payment');
 a.equal(d.infer(d.wifiUrl('Visitas','abcdefgh','WPA',true)),'wifi_guest');
 a.equal(d.infer('https://catalogos.tocaqui.store/preview/index.html?negocio=sumo-sushi'),'');
});
