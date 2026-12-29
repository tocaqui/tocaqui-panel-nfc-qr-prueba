/** TOCAQUI V71 · única presentación para preview privado y páginas públicas. */
import {categoryFor,themeFor,PROFILE_THEMES} from './profile-categories.mjs';
import {founderV83Markup} from './profile-founder-v83.mjs?v=brand-v3-2';
import {professionProfileMarkup} from './profession-card-v77.mjs?v=brand-v3-2';
import {referenceSeriesMarkup} from './profession-series-card-v78.mjs?v=brand-v3-2';
import {referenceTemplateFor} from './profession-series-v78.mjs';
import {brandIcon} from './social-brand-v79.mjs';
import {addOptionalModules} from './profile-modules-v89.mjs?v=editorial96';
export const escapeProfile=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const photoUrl=path=>typeof path==='string'&&/^[a-f0-9-]+\/[a-f0-9-]+\/[a-z0-9-]+\.(webp|jpg|png)$/i.test(path)?
 'https://rbqfnhlbohhxkriozaqq.supabase.co/storage/v1/object/public/tocaqui-profile-showcase/'+path:'';
const link=v=>typeof v==='string'&&/^https:\/\/[^\s<>"]+$/i.test(v)?v:'';
const socials={instagram:'Instagram',facebook:'Facebook',tiktok:'TikTok',youtube:'YouTube',linkedin:'LinkedIn',x:'X',whatsapp:'WhatsApp',spotify:'Spotify'};
const phoneLink=v=>{const n=String(v||'').replace(/\D/g,'');return n.length>=8&&n.length<=15?'https://wa.me/'+n:''};
export function publicProfileMarkup(info,categoryId,options={}){
 if((info?.presentationVariant||info?.presentation_variant)==='tocaqui-founder')return addOptionalModules(founderV83Markup(info,options),info,options);
 if((info?.presentationVariant||info?.presentation_variant)==='profession-v77')return addOptionalModules(referenceTemplateFor(categoryId)?referenceSeriesMarkup(info,categoryId,options):professionProfileMarkup(info,categoryId,options),info,options);
 const category=categoryFor(categoryId),baseTheme=themeFor(info?.themeId||info?.theme_id||category.theme);
 const accent=/^#[0-9A-F]{6}$/i.test(info?.accent||info?.accent_color)?(info.accent||info.accent_color):baseTheme.accent;
 const name=info?.name||info?.display_name||'Nombre profesional',headline=info?.headline||category.title;
 const company=info?.company||'',intro=info?.intro||'',phone=info?.phone||'',email=info?.email||'';
 const website=link(info?.website),booking=link(info?.bookingUrl||info?.booking_url);
 const whatsapp=phoneLink(info?.whatsapp||phone),address=info?.address||'';
 const paths=info?.galleryPaths||info?.gallery_paths||[];
 const portrait=photoUrl(info?.portraitPath||info?.portrait_path);
 const details=info?.details||info?.detail_fields||{},soc=info?.socials||info?.social_links||{};
 const categoryFields=category.fields.filter(x=>String(details[x.id]||'').trim().length>0);
 const primary=category.ctaTarget==='bookingUrl'?booking||whatsapp:
 category.ctaTarget==='website'?website||booking||whatsapp:whatsapp||booking||website;
 const primaryText=category.ctaTarget==='bookingUrl'&&!booking&&whatsapp?'Consultar disponibilidad':category.cta;
 const style='--tqpp-bg:'+baseTheme.bg+';--tqpp-card:'+baseTheme.card+';--tqpp-fg:'+baseTheme.text+';--tqpp-accent:'+accent+';';
 const socialHtml=Object.entries(soc).filter(([k,v])=>socials[k]&&link(v)).map(([k,v])=>'<a href="'+escapeProfile(link(v))+'" target="_blank" rel="noopener noreferrer" class="tqpp-social">'+brandIcon(k,'tqpp-brand-icon')+'<span>'+escapeProfile(socials[k])+'</span></a>').join('');
 const rows=categoryFields.map(x=>'<div class="tqpp-detail"><span>'+escapeProfile(x.label)+'</span><strong>'+escapeProfile(details[x.id])+'</strong></div>').join('');
 const gallery=Array.isArray(paths)?paths.map(photoUrl).filter(Boolean).slice(0,6):[];
 return addOptionalModules('<article class="tqpp" style="'+style+'" aria-label="Tarjeta digital '+escapeProfile(name)+'">'+
 (options.preview?'<div class="tqpp-preview-label">VISTA PREVIA · '+escapeProfile(category.label)+'</div>':'')+
 '<div class="tqpp-topline"><span>TOCAQUI <b>·</b> PRESENTACIÓN DIGITAL</span><span class="tqpp-category">'+escapeProfile(category.group)+'</span></div>'+
 '<div class="tqpp-hero"><div class="tqpp-avatar">'+(portrait?'<img src="'+escapeProfile(portrait)+'" alt="Fotografía de '+escapeProfile(name)+'" loading="lazy">':'<span>'+escapeProfile(name[0]||'T')+'</span>')+'</div>'+
 '<div class="tqpp-hero-text"><span class="tqpp-eyebrow">'+escapeProfile(category.label)+'</span><h1>'+escapeProfile(name)+'</h1><p>'+escapeProfile(headline)+'</p>'+(company?'<span class="tqpp-company">'+escapeProfile(company)+'</span>':'')+'</div></div>'+
 (intro?'<div class="tqpp-intro">'+escapeProfile(intro)+'</div>':'')+
 '<div class="tqpp-actions">'+(primary?'<a class="tqpp-primary" href="'+escapeProfile(primary)+'" target="_blank" rel="noopener noreferrer">'+escapeProfile(primaryText)+'</a>':'<span class="tqpp-primary tqpp-disabled">'+escapeProfile(primaryText)+'</span>')+
 (whatsapp&&whatsapp!==primary?'<a href="'+escapeProfile(whatsapp)+'" target="_blank" rel="noopener noreferrer" class="tqpp-secondary">WhatsApp</a>':'')+
 (email?'<a class="tqpp-secondary" href="mailto:'+escapeProfile(email)+'">Correo</a>':'')+'</div>'+
 (rows?'<section class="tqpp-section"><h2>Información profesional</h2><div class="tqpp-details">'+rows+'</div></section>':'')+
 (gallery.length?'<section class="tqpp-section"><h2>Galería</h2><div class="tqpp-gallery">'+gallery.map(x=>'<img loading="lazy" alt="Galería profesional" src="'+escapeProfile(x)+'">').join('')+'</div></section>':'')+
 (address||phone?'<section class="tqpp-section"><h2>Contacto y ubicación</h2><div class="tqpp-contact">'+
 (address?'<span>⌖ '+escapeProfile(address)+'</span>':'')+
 (phone?'<a href="tel:'+escapeProfile(String(phone).replace(/[^+\d]/g,''))+'">'+escapeProfile(phone)+'</a>':'')+'</div></section>':'')+
 (socialHtml?'<section class="tqpp-section"><h2>Conecta en redes</h2><div class="tqpp-socials">'+socialHtml+'</div></section>':'')+
 '<div class="tqpp-footer"><span>Hecho con <strong>TOCAQUI</strong></span>'+(options.preview?'<span>Borrador privado</span>':'<button type="button" id="tqpp-save-contact">Guardar contacto</button>')+'</div></article>',info,options);
}
export function profileVcard(profile){
 const escape=s=>String(s||'').replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/[,;]/g,'\\$&');
 const name=escape(profile.name),company=escape(profile.company),role=escape(profile.headline);
 return ['BEGIN:VCARD','VERSION:3.0','FN:'+name,'ORG:'+company,'TITLE:'+role,
 'TEL:'+escape(profile.phone),'EMAIL:'+escape(profile.email),'URL:'+escape(profile.website),
 'END:VCARD'].join('\r\n');
}
