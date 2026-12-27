/* Shared original local vector marks. Brand artwork is never tinted. Generic
 * controls use unmodified Lucide SVGs (pinned 0.468.0, ISC license in assets/icons). */
import {brandIcon} from './social-brand-v79.mjs';
const icons=Object.freeze({
 person:'user-round',share:'share-2',qr:'qr-code',more:'ellipsis',dots:'ellipsis',
 phone:'phone',mail:'mail',booking:'calendar-days',calendar:'calendar-days',
 website:'globe',map:'map-pin',pin:'map-pin',contact:'contact',vcard:'contact',
 gallery:'images',services:'layers',layers:'layers',spark:'sparkles',star:'star',
 check:'check',camera:'camera',music:'music',activity:'activity',book:'book-open',
 building:'building-2',shop:'store',store:'store',scissors:'scissors',sparkles:'sparkles',
 chef:'chef-hat',zap:'zap',signal:'radio-tower',wrench:'wrench',heart:'heart-handshake',
 scale:'scale',calculator:'calculator',home:'house',shield:'shield-check',
 helmet:'hard-hat',tooth:'stethoscope',gear:'settings',car:'car-front',
 briefcase:'briefcase-business',download:'download'
});
export const originalMask=(src,className)=>'<span aria-hidden="true" class="'+className+' tq-sector-icon" style="--tq-icon:url('+src+')"></span>';
export const originalIcon=(key,className)=>brandIcon(key,className)||originalMask('/identidades/assets/icons/'+(Object.prototype.hasOwnProperty.call(icons,key)?icons[key]:'sparkles')+'.svg',className);
