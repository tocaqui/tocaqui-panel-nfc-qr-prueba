(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports=api;
  else root.TocaquiDestinations=api;
})(typeof globalThis!=='undefined'?globalThis:this, function () {
  'use strict';
  const origin='https://go.tocaqui.store';
  const wifiPath='/wifi/';
  const paymentHosts=new Set(['mpago.la','mercadopago.cl','www.mercadopago.cl','link.mercadopago.cl']);
  const bytes=s=>new TextEncoder().encode(s).length;
  const hasControl=s=>/[\u0000-\u001f\u007f]/.test(s);
  function paymentUrl(raw) {
    try {
      const u=new URL(String(raw||'').trim());
      if(u.protocol!=='https:'||u.username||u.password||u.port||!paymentHosts.has(u.hostname.toLowerCase())||u.pathname==='/'||u.href.length>2048) return '';
      return u.href;
    } catch{return ''}
  }
  function wifiData(ssid,password,security='WPA') {
    ssid=String(ssid??'');password=String(password??'');
    if(!ssid.trim()||bytes(ssid)>32||hasControl(ssid)||!['WPA','nopass'].includes(security))return null;
    if(security==='WPA'&&(hasControl(password)||!((bytes(password)>=8&&bytes(password)<=63)||/^[0-9a-f]{64}$/i.test(password))))return null;
    return {ssid,password:security==='nopass'?'':password,security};
  }
  function wifiUrl(ssid,password,security,confirmed) {
    if(!confirmed)return '';
    const data=wifiData(ssid,password,security);if(!data)return '';
    const hash=new URLSearchParams({v:'1',s:data.ssid,t:data.security,p:data.password});
    return origin+wifiPath+'#'+hash.toString();
  }
  function parseWifiUrl(raw) {
    try{
      const u=new URL(raw,origin);
      if(u.origin!==origin||u.pathname!==wifiPath||u.search)return null;
      const h=new URLSearchParams(u.hash.slice(1));
      if(h.get('v')!=='1')return null;
      return wifiData(h.get('s'),h.get('p'),h.get('t'));
    }catch{return null}
  }
  const transferPath='/transferencia/';
  const accountTypes=Object.freeze(['Cuenta corriente','Cuenta vista','CuentaRUT','Cuenta de ahorro','Cuenta prepago']);
  const publicText=(v,max)=>typeof v==='string'&&v.trim().length>0&&v.trim().length<=max&&!hasControl(v)&&!/[<>\u202a-\u202e\u2066-\u2069]/.test(v)?v.trim():'';
  function normalizeRut(value) {
    if(typeof value!=='string'||!/^[0-9.kK-]+$/.test(value.trim()))return '';
    const raw=value.trim().replace(/[.-]/g,'').toUpperCase();
    if(!/^[1-9][0-9]{6,7}[0-9K]$/.test(raw))return '';
    const body=raw.slice(0,-1);let sum=0,m=2;
    for(let i=body.length-1;i>=0;i--){sum+=Number(body[i])*m;m=m===7?2:m+1;}
    const dv=11-sum%11;const check=dv===11?'0':dv===10?'K':String(dv);
    return check===raw.slice(-1)?body+'-'+check:'';
  }
  function transferData(value) {
    if(!value||typeof value!=='object')return null;
    const business=publicText(value.business,120),holder=publicText(value.holder,120),rut=normalizeRut(value.rut),bank=publicText(value.bank,60),accountType=value.accountType,account=typeof value.account==='string'?value.account.trim():'',email=typeof value.email==='string'?value.email.trim():'';
    if(!business||!holder||!rut||!bank||!accountTypes.includes(accountType)||!/^\d{1,24}$/.test(account)||value.email!=null&&typeof value.email!=='string'||email&&(!/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(email)||email.length>120||hasControl(email)))return null;
    return {business,holder,rut,bank,accountType,account,email};
  }
  function transferUrl(value,confirmed) {
    if(confirmed!==true)return '';
    const d=transferData(value);if(!d)return '';
    const hash=new URLSearchParams({v:'1',b:d.business,h:d.holder,r:d.rut,k:d.bank,t:d.accountType,a:d.account,e:d.email});
    const url=origin+transferPath+'#'+hash.toString();return url.length<=2048?url:'';
  }
  function parseTransferUrl(raw) {
    try{
      if(typeof raw!=='string'||raw.length>2048)return null;
      const u=new URL(raw);if(u.origin!==origin||u.username||u.password||u.pathname!==transferPath||u.search)return null;
      const h=new URLSearchParams(u.hash.slice(1));
      if(h.get('v')!=='1'||[...h.keys()].length!==8||!['v','b','h','r','k','t','a','e'].every(key=>h.getAll(key).length===1))return null;
      return transferData({business:h.get('b'),holder:h.get('h'),rut:h.get('r'),bank:h.get('k'),accountType:h.get('t'),account:h.get('a'),email:h.get('e')});
    }catch{return null;}
  }
  function transferText(value) {
    const d=transferData(value);if(!d)return '';
    return ['Titular: '+d.holder,'RUT: '+d.rut,'Banco: '+d.bank,'Tipo de cuenta: '+d.accountType,'Número de cuenta: '+d.account,...(d.email?['Correo: '+d.email]:[])].join('\n');
  }
  const escape=s=>String(s).replace(/[\\;,:"]/g,'\\$&');
  function directWifiPayload(data) {
    const d=data&&wifiData(data.ssid,data.password,data.security);
    if(!d)return '';
    return 'WIFI:T:'+d.security+';S:'+escape(d.ssid)+';'+(d.security==='WPA'?'P:'+escape(d.password)+';':'')+';';
  }
  function infer(raw) {
    if(parseWifiUrl(raw))return 'wifi_guest';
    if(paymentUrl(raw))return 'payment';
    return '';
  }
  return Object.freeze({paymentUrl,wifiData,wifiUrl,parseWifiUrl,directWifiPayload,infer,accountTypes,normalizeRut,transferData,transferUrl,parseTransferUrl,transferText});
});
