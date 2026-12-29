const test=require('node:test'),a=require('node:assert/strict');
const d=require('../destinations.js');
const fixture={business:'Local ficticio',holder:'Empresa de prueba SpA',rut:'12.345.678-5',bank:'BancoEstado',accountType:'Cuenta corriente',account:'000123456789',email:'pagos@example.test'};
test('transfer destination requires valid account fields and explicit public sharing consent',()=>{
 a.equal(d.transferUrl(fixture,false),'');
 for(const patch of [{rut:'12345678-9'},{holder:''},{business:''},{bank:''},{account:'123 456X'},{accountType:'arbitraria'},{email:'invalid'},{holder:'Nombre\nextra'}])a.equal(d.transferUrl({...fixture,...patch},true),'');
 const url=d.transferUrl(fixture,true);
 a.match(url,/^https:\/\/go.tocaqui.store\/transferencia\/#/);
 a.deepEqual(d.parseTransferUrl(url),{...fixture,rut:'12345678-5'});
});
test('transfer URI rejects foreign origins, path changes, query, duplicate parameters and invalid values',()=>{
 const url=d.transferUrl(fixture,true);
 for(const bad of [url.replace('go.tocaqui.store','evil.example'),url.replace('/transferencia/','/wifi/'),url.replace('/#','/?x=#'),url+'&r=12345678-5',url.replace('v=1','v=2'),url.replace('000123456789','<script>')])a.equal(d.parseTransferUrl(bad),null);
 a.equal(d.parseTransferUrl('https://go.tocaqui.store/transferencia/'),null);
});
test('copy text preserves leading zeros and omits optional email when absent',()=>{
 const data=d.parseTransferUrl(d.transferUrl({...fixture,email:''},true));
 a.ok(data);a.match(d.transferText(data),/000123456789/);a.match(d.transferText(data),/12345678-5/);a.doesNotMatch(d.transferText(data),/Correo/);
 a.match(d.transferText(fixture),/Correo: pagos@example.test/);
});
