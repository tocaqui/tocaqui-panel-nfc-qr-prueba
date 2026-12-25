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
  return Object.freeze({paymentUrl,wifiData,wifiUrl,parseWifiUrl,directWifiPayload,infer});
});
