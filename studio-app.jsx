const { useState, useEffect, useLayoutEffect, useRef, useMemo } = React;

        const DEFAULT_PIN = '1234';

        const INITIAL_CLIENTS = [
            { id: 'CLI-001', name: 'Carlos Mendoza', company: 'Restaurante El Gaucho', email: 'carlos@elgaucho.cl', phone: '+56 9 8765 4321', createdAt: Date.now() - 86400000 * 10 },
            { id: 'CLI-002', name: 'Valeria Silva', company: 'Barbería Capital', email: 'contacto@barberiacapital.com', phone: '+56 9 1234 5678', createdAt: Date.now() - 86400000 * 5 },
            { id: 'CLI-003', name: 'Esteban Rocha', company: 'Café Central', email: 'esteban@cafecentral.cl', phone: '+56 9 5555 4444', createdAt: Date.now() - 86400000 * 2 }
        ];

        const INITIAL_QRS = [
            {
                id: 'TAG-94A12',
                trackingCode: 'TAG-94A12',
                status: 'active',
                clientId: 'CLI-001',
                functionType: 'review_gate',
                placeId: 'ChIJN1t_tDeuEmsRUsoyG83frY4',
                businessName: 'Restaurante El Gaucho',
                businessAddress: 'Av. Providencia 1234, Santiago',
                dynamicUrl: 'https://search.google.com/local/writereview?placeid=ChIJN1t_tDeuEmsRUsoyG83frY4',
                createdAt: Date.now() - 86400000 * 8,
                scans: 64,
                history: [
                    { timestamp: Date.now() - 86400000 * 8, type: 'creation', description: 'Tarjeta activada con Review Gate 5 Estrellas' }
                ]
            },
            {
                id: 'TAG-31B88',
                trackingCode: 'TAG-31B88',
                status: 'active',
                clientId: 'CLI-002',
                functionType: 'custom_url',
                placeId: null,
                businessName: 'Barbería Capital',
                businessAddress: 'Calle San Martín 560, Santiago',
                dynamicUrl: 'https://instagram.com/barberiacapital',
                createdAt: Date.now() - 86400000 * 4,
                scans: 38,
                history: [
                    { timestamp: Date.now() - 86400000 * 4, type: 'creation', description: 'Tarjeta activada con URL Instagram' }
                ]
            },
            { id: 'TAG-BT001', trackingCode: 'TAG-BT001', status: 'pending', clientId: null, businessName: 'Tarjeta Virgen #1', scans: 0, createdAt: Date.now(), history: [] },
            { id: 'TAG-BT002', trackingCode: 'TAG-BT002', status: 'pending', clientId: null, businessName: 'Tarjeta Virgen #2', scans: 0, createdAt: Date.now(), history: [] },
            { id: 'TAG-BT003', trackingCode: 'TAG-BT003', status: 'pending', clientId: null, businessName: 'Tarjeta Virgen #3', scans: 0, createdAt: Date.now(), history: [] },
            { id: 'TAG-BT004', trackingCode: 'TAG-BT004', status: 'pending', clientId: null, businessName: 'Tarjeta Virgen #4', scans: 0, createdAt: Date.now(), history: [] },
            { id: 'TAG-BT005', trackingCode: 'TAG-BT005', status: 'pending', clientId: null, businessName: 'Tarjeta Virgen #5', scans: 0, createdAt: Date.now(), history: [] },
            { id: 'TAG-BT006', trackingCode: 'TAG-BT006', status: 'pending', clientId: null, businessName: 'Tarjeta Virgen #6', scans: 0, createdAt: Date.now(), history: [] },
            { id: 'TAG-BT007', trackingCode: 'TAG-BT007', status: 'pending', clientId: null, businessName: 'Tarjeta Virgen #7', scans: 0, createdAt: Date.now(), history: [] },
            { id: 'TAG-BT008', trackingCode: 'TAG-BT008', status: 'pending', clientId: null, businessName: 'Tarjeta Virgen #8', scans: 0, createdAt: Date.now(), history: [] },
            { id: 'TAG-BT009', trackingCode: 'TAG-BT009', status: 'pending', clientId: null, businessName: 'Tarjeta Virgen #9', scans: 0, createdAt: Date.now(), history: [] },
            { id: 'TAG-BT010', trackingCode: 'TAG-BT010', status: 'pending', clientId: null, businessName: 'Tarjeta Virgen #10', scans: 0, createdAt: Date.now(), history: [] }
        ];

        const INITIAL_TEMPLATES = [
            {
                id: 'TPL-001',
                name: 'Azul Neón Corporativo',
                category: 'pvc-vertical',
                frontBg: '',
                backBg: '',
                defaultTheme: 'dark-neon',
                qrBgStyle: 'white-box',
                qrSizePx: 55,
                qrPosY: 'center',
                qrPosX: 'center'
            },
            {
                id: 'TPL-002',
                name: 'Oro & Negro Elegante',
                category: 'pvc-vertical',
                frontBg: '',
                backBg: '',
                defaultTheme: 'gold-luxury',
                qrBgStyle: 'glass',
                qrSizePx: 60,
                qrPosY: 'center',
                qrPosX: 'center'
            },
            {
                id: 'TPL-003',
                name: 'Blanco Limpio Impresión',
                category: 'pvc-vertical',
                frontBg: '',
                backBg: '',
                defaultTheme: 'clean-white',
                qrBgStyle: 'transparent',
                qrSizePx: 55,
                qrPosY: 'center',
                qrPosX: 'center'
            }
        ];

        const generateUID = () => 'TAG-' + Math.random().toString(36).substring(2, 7).toUpperCase();

        const sanitizeUrl = (url) => {
            if (!url) return '';
            let trimmed = url.trim();
            if (!/^https?:\/\//i.test(trimmed)) {
                trimmed = 'https://' + trimmed;
            }
            return trimmed;
        };

        const getCutGuideGeometry = (type) => {
            if(typeof TocaquiCustomFormats!=="undefined"&&TocaquiCustomFormats.parse(type))return TocaquiCustomFormats.layout(type);
            const formats={
                'pvc-vertical':{w:297,h:210,cols:5,rows:2,cw:54,ch:85.6,gx:2.5,gy:2.5},
                'pvc-horizontal':{w:210,h:297,cols:2,rows:5,cw:85.6,ch:54,gx:6,gy:2},
                '10x15':{w:297,h:210,cols:2,rows:1,cw:100,ch:150,gx:12,gy:0},
                'plaque-8x8':{w:210,h:297,cols:2,rows:3,cw:80,ch:80,gx:4,gy:4,rx:3.18},
                'plaque-10x10':{w:210,h:297,cols:2,rows:2,cw:100,ch:100,gx:2,gy:2,rx:3.18,left:4,top:5},
                'plaque-12x12':{w:210,h:297,cols:1,rows:2,cw:120,ch:120,gx:0,gy:8,rx:3.18,left:8,top:8},
                'magnet-horizontal':{w:210,h:297,cols:3,rows:6,cw:60,ch:40,gx:3,gy:3},
                'magnet-square':{w:210,h:297,cols:3,rows:5,cw:50,ch:50,gx:3,gy:3}
            };
            const f=formats[type]||formats['pvc-vertical'];
            const left=f.left??(f.w-(f.cols*f.cw+(f.cols-1)*f.gx))/2;
            const top=f.top??(f.h-(f.rows*f.ch+(f.rows-1)*f.gy))/2;
            const xs=[],ys=[];
            for(let i=0;i<f.cols;i++){const v=left+i*(f.cw+f.gx);xs.push(v,v+f.cw);}
            for(let i=0;i<f.rows;i++){const v=top+i*(f.ch+f.gy);ys.push(v,v+f.ch);}
            const rects=Array.from({length:f.rows*f.cols},(_,i)=>({x:left+(i%f.cols)*(f.cw+f.gx),y:top+Math.floor(i/f.cols)*(f.ch+f.gy),width:f.cw,height:f.ch,rx:f.rx||0}));
            return {w:f.w,h:f.h,xs:[...new Set(xs)],ys:[...new Set(ys)],rects};
        };
        // CUT_GUIDES_END
        const isPlaqueFormat=type=>['plaque-8x8','plaque-10x10','plaque-12x12'].includes(type);
        const isSingleFaceFormat=type=>type==='10x15'||isPlaqueFormat(type)||TocaquiCustomFormats.parse(type)?.faces===1;
        const productDisplayLabel=type=>({'pvc-horizontal':'PVC horizontal','pvc-vertical':'PVC vertical','10x15':'Letrero 10 × 15','plaque-8x8':'Placa 8 × 8','plaque-10x10':'Placa 10 × 10','plaque-12x12':'Placa 12 × 12','magnet-horizontal':'Imán 6 × 4','magnet-square':'Imán 5 × 5'})[type]||TocaquiCustomFormats.label(type)||'Otro formato';
        const getSupplementalRects=count=>Array.from({length:Math.min(2,count)},(_,i)=>({x:23+i*84,y:210,width:80,height:80,rx:3.18}));

        const getCanonicalTagUrl = (code) => `https://go.tocaqui.store/t/?tag=${encodeURIComponent(code)}`;
        const getBaseTagUrl = (code) => getCanonicalTagUrl(code);
        const getNfcTagUrl = (code) => getCanonicalTagUrl(code);

        // Use WhatsApp's international HTTPS link; Chilean mobile numbers may be entered locally.
        const makeWhatsAppLink = (value) => {
            const raw=String(value||'').trim();
            if(!raw || /[^0-9+()\s.-]/.test(raw) || (raw.match(/\+/g)||[]).length>1 || (raw.includes('+')&&!raw.startsWith('+'))) return '';
            let digits=raw.replace(/\D/g,'');
            if(/^9\d{8}$/.test(digits)) digits='56'+digits;
            if(!/^[1-9]\d{9,14}$/.test(digits)) return '';
            return 'https://wa.me/'+digits;
        };

        const makeSocialDestination = (type, value) => {
            const raw=String(value||'').trim();
            if(type==='payment') return window.TocaquiDestinations.paymentUrl(raw);
            if(type==='whatsapp' && !/^https:\/\//i.test(raw)) return makeWhatsAppLink(raw);
            if(type==='instagram' && /^@?[A-Za-z0-9._]{1,30}$/.test(raw)) return 'https://www.instagram.com/'+raw.replace(/^@/,'')+'/';
            if(type==='tiktok' && /^@?[A-Za-z0-9._]{2,24}$/.test(raw)) return 'https://www.tiktok.com/@'+raw.replace(/^@/,'');
            if(!/^https:\/\//i.test(raw)) return '';
            try {
                const u=new URL(raw), host=u.hostname.toLowerCase();
                if(u.protocol!=='https:' || u.username || u.password || !host.includes('.') || host.endsWith('.local') || host.endsWith('.localhost') || host.endsWith('.internal') || host.endsWith('.invalid') || host.endsWith('.test') || /^(localhost|0\.|10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host) || host.startsWith('[')) return '';
                const allow={whatsapp:['wa.me','api.whatsapp.com'],instagram:['instagram.com','www.instagram.com'],facebook:['facebook.com','www.facebook.com','m.facebook.com','fb.com','www.fb.com'],tiktok:['tiktok.com','www.tiktok.com','vm.tiktok.com'],youtube:['youtube.com','www.youtube.com','m.youtube.com','youtu.be']};
                if(type!=='custom_url' && (!allow[type] || !allow[type].includes(host))) return '';
                return u.href;
            } catch { return ''; }
        };

        const makeReleasedCard = (card, now) => {
            return {...card,status:'pending',clientId:null,businessName:null,businessAddress:null,placeId:null,functionType:null,destinationType:null,dynamicUrl:'',updatedAt:now,history:[...(Array.isArray(card.history)?card.history:[]),{timestamp:now,type:'release',description:'Tarjeta liberada para nueva asignación'}]};
        };

        const generateQRBase64 = async (text, size = 300) => {
            if (window.QRCode && window.QRCode.toDataURL) {
                try {
                    return await window.QRCode.toDataURL(text, {
                        width: size,
                        margin: 1,
                        color: { dark: '#000000', light: '#ffffff' }
                    });
                } catch (err) {
                    console.error("QR Generation error", err);
                }
            }
            return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(text)}`;
        };

        const compressImageToDataURL = (file, targetWidth = 600, targetHeight = 950, quality = 0.9, fitMode = 'stretch') => {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = (event) => {
                    const img = new Image();
                    img.onload = () => {
                        const canvas = document.createElement('canvas');
                        if(fitMode==='original'){
                            const scale=Math.min(1,Math.max(1800,targetWidth,targetHeight)/Math.max(img.naturalWidth,img.naturalHeight));
                            canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));
                            canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
                        }else{
                            canvas.width = targetWidth;
                            canvas.height = targetHeight;
                        }
                        const ctx = canvas.getContext('2d');

                        ctx.fillStyle = '#ffffff';
                        ctx.fillRect(0, 0, canvas.width, canvas.height);
                        ctx.imageSmoothingEnabled = true;
                        ctx.imageSmoothingQuality = 'high';
                        if(fitMode==='original'){ctx.drawImage(img,0,0,canvas.width,canvas.height);}
                        else if (fitMode === 'cover' || fitMode === 'contain') {
                            if (targetWidth > targetHeight && img.height > img.width) {
                                const rotated = document.createElement('canvas');
                                rotated.width = img.height; rotated.height = img.width;
                                const rc = rotated.getContext('2d');
                                rc.translate(rotated.width / 2, rotated.height / 2); rc.rotate(-Math.PI / 2);
                                rc.drawImage(img, -img.width / 2, -img.height / 2);
                                const scale = (fitMode === 'contain' ? Math.min : Math.max)(targetWidth / rotated.width, targetHeight / rotated.height);
                                const rw = rotated.width * scale, rh = rotated.height * scale;
                                ctx.drawImage(rotated, (targetWidth-rw)/2, (targetHeight-rh)/2, rw, rh);
                            } else {
                            const scale = (fitMode === 'contain' ? Math.min : Math.max)(targetWidth / img.width, targetHeight / img.height);
                            const renderW = img.width * scale, renderH = img.height * scale;
                            ctx.drawImage(img, (targetWidth - renderW) / 2, (targetHeight - renderH) / 2, renderW, renderH);
                            }
                        } else {
                            ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
                        }
                        resolve(canvas.toDataURL('image/jpeg', quality));
                    };
                    img.onerror = reject;
                    img.src = event.target.result;
                };
                reader.onerror = reject;
                reader.readAsDataURL(file);
            });
        };


        const artworkDimensions={'pvc-horizontal':[1712,1080],'pvc-vertical':[1080,1712],'10x15':[1200,1800],'plaque-8x8':[960,960],'plaque-10x10':[1200,1200],'plaque-12x12':[1440,1440],'magnet-horizontal':[1500,1000],'magnet-square':[1200,1200]};
        const artworkFitCache=new Map();
        const fitPrintArtwork=(source,format,mode='auto')=>{
            const key=JSON.stringify([source,format,mode]);
            if(artworkFitCache.has(key))return artworkFitCache.get(key);
            const promise=new Promise((resolve,reject)=>{
                const image=new Image();
                if(/^https?:/i.test(source)&&new URL(source,location.href).origin!==location.origin)image.crossOrigin='anonymous';
                image.onload=()=>{
                    try{
                        const [w,h]=artworkDimensions[format]||TocaquiCustomFormats.artworkDimensions(format)||artworkDimensions['pvc-horizontal'];
                        const sw=image.naturalWidth,sh=image.naturalHeight;
                        if(!sw||!sh)throw new Error('Imagen vacía');
                        if(Math.abs((sw/sh)/(w/h)-1)<0.002){resolve(source);return}
                        const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
                        const ctx=canvas.getContext('2d');ctx.fillStyle='#ffffff';ctx.fillRect(0,0,w,h);
                        ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
                        const scale=(mode==='cover'?Math.max:Math.min)(w/sw,h/sh);
                        const dw=Math.round(sw*scale),dh=Math.round(sh*scale),x=Math.floor((w-dw)/2),y=Math.floor((h-dh)/2);
                        if(mode==='auto'){
                            // Extend the actual edge colours, never stretch the image's text, circles or logos.
                            if(x>0)ctx.drawImage(image,0,0,1,sh,0,y,x,dh);
                            if(x+dw<w)ctx.drawImage(image,sw-1,0,1,sh,x+dw,y,w-x-dw,dh);
                            if(y>0)ctx.drawImage(image,0,0,sw,1,x,0,dw,y);
                            if(y+dh<h)ctx.drawImage(image,0,sh-1,sw,1,x,y+dh,dw,h-y-dh);
                        }
                        ctx.drawImage(image,x,y,dw,dh);
                        resolve(canvas.toDataURL('image/jpeg',0.95));
                    }catch(e){reject(e)}
                };
                image.onerror=()=>reject(new Error('No se pudo adaptar la imagen'));
                image.src=source;
            });
            artworkFitCache.set(key,promise);promise.catch(()=>artworkFitCache.delete(key));
            while(artworkFitCache.size>20)artworkFitCache.delete(artworkFitCache.keys().next().value);
            return promise;
        };

        const TocaquiThumb = ({src,alt='',className=''}) => {
            const [ready,setReady]=useState(false);
            const [failed,setFailed]=useState(false);
            useEffect(()=>{setReady(false);setFailed(false)},[src]);
            return (
                <span className={'relative overflow-hidden bg-slate-950 border border-slate-800 '+className}>
                    {!ready&&!failed&&<span className="absolute inset-0 animate-pulse bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900"></span>}
                    {src&&!failed
                        ? <img src={src} alt={alt} loading="lazy" decoding="async" onLoad={()=>setReady(true)} onError={()=>setFailed(true)} className={'w-full h-full object-contain transition-opacity duration-200 '+(ready?'opacity-100':'opacity-0')}/>
                        : <span className="absolute inset-0 flex items-center justify-center text-slate-600"><i className="fa-solid fa-image"></i></span>}
                </span>
            );
        };

        const TocaquiPicker = ({
            label='',value='',options=[],onChange,placeholder='Seleccionar…',searchPlaceholder='Buscar…',
            icon='fa-list',emptyText='Sin resultados',tone='blue',showSearch=true,className=''
        }) => {
            const [open,setOpen]=useState(false);
            const [search,setSearch]=useState('');
            const selected=options.find(option=>String(option.value)===String(value))||null;
            const term=search.trim().toLowerCase();
            const filtered=term
                ? options.filter(option=>[option.label,option.subLabel,option.meta].some(v=>String(v||'').toLowerCase().includes(term)))
                : options;
            const toneClasses=tone==='violet'
                ? 'border-violet-500/25 bg-violet-500/[0.07] text-violet-300'
                : tone==='cyan'
                ? 'border-cyan-500/25 bg-cyan-500/[0.07] text-cyan-300'
                : tone==='emerald'
                ? 'border-emerald-500/25 bg-emerald-500/[0.07] text-emerald-300'
                : 'border-blue-500/25 bg-blue-500/[0.07] text-blue-300';
            const choose=option=>{onChange?.(option.value,option);setOpen(false);setSearch('')};
            return (
                <div className={'relative '+className}>
                    {label&&<span className="block text-[9px] uppercase tracking-[.14em] text-slate-500 mb-1.5">{label}</span>}
                    <button type="button" onClick={()=>setOpen(v=>!v)} aria-expanded={open} className={'w-full min-h-[48px] rounded-2xl border px-3 py-2.5 flex items-center gap-3 text-left transition-all '+(open?toneClasses:'border-slate-700 bg-slate-950/55 hover:border-slate-600')}>
                        {selected?.thumb
                            ? <TocaquiThumb src={selected.thumb} alt="" className="w-11 h-9 rounded-lg shrink-0"/>
                            : <span className={'w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 '+toneClasses}><i className={'fa-solid '+(selected?.icon||icon)}></i></span>}
                        <span className="min-w-0 flex-1">
                            <span className="block text-[9px] uppercase tracking-wider text-slate-500">{label||'Selector'}</span>
                            <span className="block text-sm font-semibold text-white truncate">{selected?.label||placeholder}</span>
                            {(selected?.subLabel||selected?.meta)&&<span className="block text-[10px] text-slate-500 truncate mt-0.5">{selected?.subLabel||selected?.meta}</span>}
                        </span>
                        {selected?.count!==undefined&&<span className="shrink-0 rounded-full border border-slate-700 bg-slate-900 px-2 py-1 text-[9px] text-slate-400">{selected.count}</span>}
                        <i className={'fa-solid fa-chevron-down text-slate-500 text-[10px] transition-transform '+(open?'rotate-180':'')}></i>
                    </button>
                    {open&&<>
                        <TqTopDialog label={label||'Seleccionar'} onClose={()=>{setOpen(false);setSearch('')}}><div className="sticky top-0 z-[2] border-b border-slate-800 bg-[#050b16]/95 backdrop-blur p-3">
                                <div className="flex items-center justify-between gap-3 mb-2">
                                    <div><div className="text-[9px] uppercase tracking-[.16em] text-slate-500">{label||'Seleccionar'}</div><div className="text-sm font-bold text-white">{selected?.label||placeholder}</div></div>
                                    <button type="button" onClick={()=>{setOpen(false);setSearch('')}} className="w-9 h-9 rounded-xl bg-slate-800 text-slate-300"><i className="fa-solid fa-xmark"></i></button>
                                </div>
                                {showSearch&&options.length>5&&<div className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3">
                                    <i className="fa-solid fa-magnifying-glass text-slate-500 text-[10px]"></i>
                                    <input autoFocus value={search} onChange={e=>setSearch(e.target.value)} placeholder={searchPlaceholder} className="w-full bg-transparent py-2.5 text-xs text-white outline-none placeholder:text-slate-600"/>
                                </div>}
                            </div>
                            <div className="overflow-y-auto overscroll-contain p-2 max-h-[54dvh] sm:max-h-[320px] space-y-1">
                                {filtered.map(option=><button type="button" key={String(option.value)} onClick={()=>choose(option)} className={'w-full min-h-[48px] rounded-xl px-3 py-2.5 flex items-center gap-3 text-left border '+(String(option.value)===String(value)?toneClasses:'border-transparent hover:border-slate-800 hover:bg-slate-900/80')}>
                                    {option.thumb
                                        ? <TocaquiThumb src={option.thumb} alt="" className="w-12 h-9 rounded-lg shrink-0"/>
                                        : <span className={'w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 '+(String(option.value)===String(value)?toneClasses:'border-slate-800 bg-slate-900 text-slate-500')}><i className={'fa-solid '+(option.icon||icon)+' text-xs'}></i></span>}
                                    <span className="min-w-0 flex-1"><strong className="block text-xs text-white truncate">{option.label}</strong>{(option.subLabel||option.meta)&&<span className="block text-[9px] text-slate-500 truncate mt-0.5">{option.subLabel||option.meta}</span>}</span>
                                    {option.count!==undefined&&<span className="rounded-full bg-slate-900 border border-slate-700 px-2 py-1 text-[9px] text-slate-400">{option.count}</span>}
                                    {String(option.value)===String(value)&&<i className="fa-solid fa-check text-[10px]"></i>}
                                </button>)}
                                {!filtered.length&&<div className="p-6 text-center text-xs text-slate-500"><i className="fa-solid fa-magnifying-glass mb-2 block"></i>{emptyText}</div>}
                            </div>
                        </TqTopDialog>
                    </>}
                </div>
            );
        };

        let studioQrDecoderPromise=null;
        const loadStudioQrDecoder=()=>{
            if(typeof window.jsQR==='function')return Promise.resolve(window.jsQR);
            if(!studioQrDecoderPromise)studioQrDecoderPromise=new Promise((resolve,reject)=>{
                const script=document.createElement('script');script.src='./activar/assets/jsQR.min.js';script.async=true;
                const timer=setTimeout(()=>{script.remove();reject(new Error('Tiempo de carga del lector QR agotado.'))},9000);
                script.onload=()=>{clearTimeout(timer);typeof window.jsQR==='function'?resolve(window.jsQR):reject(new Error('No se pudo cargar el lector QR.'))};
                script.onerror=()=>{clearTimeout(timer);script.remove();reject(new Error('No se pudo cargar el lector QR.'))};
                document.head.appendChild(script);
            }).catch(error=>{studioQrDecoderPromise=null;throw error});
            return studioQrDecoderPromise;
        };
        const StudioIdentifier=({value,source,format,position,theme,widthPct,bleedMm,fontClass})=>{
            const api=window.TocaquiIdentifierContrast;
            const length=String(value??'').length,fontSize=Number(fontClass?.match(/([0-9]+)px/)?.[1])||7;
            const options=React.useMemo(()=>({format,position,theme,widthPct,bleedMm,length,fontSize}),[format,position,theme,widthPct,bleedMm,length,fontSize]);
            const [result,setResult]=React.useState(null);
            React.useEffect(()=>{if(!source)return;let live=true;api.resolveInk(source,options).then(ink=>{if(live)setResult({source,options,ink})});return()=>{live=false}},[source,options]);
            const ink=!source?{color:theme==='clean-white'?'#000000':'#ffffff',outline:false,state:'ready'}:
                result?.source===source&&result.options===options?result.ink:{color:'#000000',outline:true,state:'pending'};
            const location=position==='top-left'?{top:'5%',left:'5%'}:position==='top-right'?{top:'5%',right:'5%'}:
                position==='bottom-left'?{bottom:'5%',left:'5%'}:position==='top-center'?{top:'5%',left:'50%',transform:'translateX(-50%)'}:
                position==='bottom-center'?{bottom:'5%',left:'50%',transform:'translateX(-50%)'}:{bottom:'5%',right:'5%'};
            return <span className={`absolute z-10 font-mono font-bold ${fontClass}`} data-identifier-ink={ink.state}
                style={{...location,color:ink.color,opacity:1,textShadow:api.shadowFor(ink)}}>{value}</span>;
        };
        const StudioPrintSignature=({lines,source,format,position,theme,widthPct,bleedMm})=>{
            const api=window.TocaquiIdentifierContrast;
            const lineKey=JSON.stringify(lines);
            const options=React.useMemo(()=>({format,position,theme,widthPct,bleedMm,length:1,fontSize:7,wrap:true,insetY:position.startsWith('bottom')?.02:.05,lineMetrics:JSON.parse(lineKey).map(line=>({length:line.text.length,fontSize:line.size}))}),[format,position,theme,widthPct,bleedMm,lineKey]);
            const [result,setResult]=React.useState(null);
            React.useEffect(()=>{if(!source)return;let live=true;api.resolveInk(source,options).then(ink=>{if(live)setResult({source,options,ink})});return()=>{live=false}},[source,options]);
            const ink=!source?{color:theme==='clean-white'?'#000000':'#ffffff',outline:false,state:'ready'}:
                result?.source===source&&result.options===options?result.ink:{color:'#000000',outline:true,state:'pending'};
            return <span className="studio-print-signature" data-print-signature="true" data-signature-position={position} data-signature-ink={ink.state}
                style={{...api.signaturePosition(position),color:ink.color,textShadow:api.shadowFor(ink)}}>{lines.map(line=><span key={line.kind} data-signature-kind={line.kind} style={{fontSize:line.size+'px'}}>{line.text}</span>)}</span>;
        };
        const TqTopDialog=({children,onClose,label})=>{const ref=useRef(null);useEffect(()=>{const el=ref.current;if(el&&!el.open)el.showModal();return()=>{if(el?.open)el.close()}},[]);return <dialog ref={ref} className="tq-global-dialog" aria-label={label} onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===e.currentTarget)onClose()}}><div className="tq-global-dialog-body">{children}</div></dialog>};

        const PersonalClaimDialog=({card,session,onClose})=>{
            const [info,setInfo]=useState(null),[qr,setQr]=useState(''),[nfc,setNfc]=useState(''),[code,setCode]=useState(''),[busy,setBusy]=useState(false),[msg,setMsg]=useState(''),[error,setError]=useState(false),[confirm,setConfirm]=useState('');
            const lock=useRef(false),photoRef=useRef(null),photoLock=useRef(false);
            const [scanning,setScanning]=useState(false),[photoError,setPhotoError]=useState('');
            const expected=getCanonicalTagUrl(card.id);
            const legacy='https://nasdgjalsfxnwymqicio.supabase.co/functions/v1/tocaqui-admin-qr-test-r/'+card.id;
            const matches=value=>value===expected||value===legacy;
            const ready=matches(qr)&&matches(nfc)&&!scanning;
            const copyLink=async()=>{try{await navigator.clipboard.writeText(expected);setError(false);setMsg('Enlace de grabación copiado. Lee el chip después de grabarlo.')}catch{setError(true);setMsg('Mantén pulsado el enlace de grabación y cópialo.')}};
            const pasteRead=async which=>{try{const value=(await navigator.clipboard.readText()).trim();if(!value)throw Error('empty');(which==='qr'?setQr:setNfc)(value);if(which==='qr')setPhotoError('');setMsg('');}catch{setError(true);setMsg('Abre «Ingresar lectura manual» y pega el enlace copiado desde el lector.')}};
            const scanPhoto=async e=>{
                const file=e.target.files?.[0];e.target.value='';if(!file||photoLock.current)return;
                photoLock.current=true;setScanning(true);setQr('');setPhotoError('');setMsg('');
                let objectUrl;
                try{
                    const decoder=await loadStudioQrDecoder();
                    objectUrl=URL.createObjectURL(file);
                    const img=await new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error('No se pudo abrir la foto.'));i.src=objectUrl});
                    const canvas=document.createElement('canvas'),size=Math.max(img.naturalWidth,img.naturalHeight),scale=Math.min(1,1600/size);
                    canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
                    const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,canvas.width,canvas.height);
                    const data=decoder(ctx.getImageData(0,0,canvas.width,canvas.height).data,canvas.width,canvas.height,{inversionAttempts:'attemptBoth'});
                    if(!data?.data)throw Error('No encontré el QR. Acerca la cámara y vuelve a intentarlo.');
                    setQr(data.data.trim());
                }catch(err){setPhotoError(err.message||'No se pudo leer el QR. Intenta de nuevo.');}
                finally{if(objectUrl)URL.revokeObjectURL(objectUrl);photoLock.current=false;setScanning(false);}
            };
            const api=async(action,payload={})=>{const r=await fetch('https://nasdgjalsfxnwymqicio.supabase.co/functions/v1/tocaqui-personal-card',{method:'POST',headers:{'Content-Type':'application/json',apikey:'sb_publishable_b2pGQWqC4OtByq_l8r86oA_ZxLWZty3'},body:JSON.stringify({action,tag:card.id,secret:session,payload}),cache:'no-store',signal:AbortSignal.timeout(15000)});const v=await r.json();if(!r.ok||!v.ok)throw Error(v.error||'No se pudo completar la operación');return v};
            const run=async(action,payload={})=>{if(lock.current)return;lock.current=true;setBusy(true);setError(false);setMsg('');try{const r=await api(action,payload);setInfo(r);if(action==='prepare'){setCode(r.code);setQr('');setNfc('');setMsg('Código listo. Entrégalo en privado dentro del empaque.')}if(action==='revoke'){setCode('');setMsg('Código anulado.')}setConfirm('');}catch(e){setError(true);setMsg(e.message||'No se pudo conectar');}finally{lock.current=false;setBusy(false)}};
            useEffect(()=>{run('adminStatus')},[]);
            const shown=code?code.toUpperCase().match(/.{1,4}/g).join('-'):'';
            const copy=async()=>{try{await navigator.clipboard.writeText(shown);setError(false);setMsg('Código copiado.')}catch{setError(true);setMsg('Selecciona y copia el código manualmente.')}};
            const download=()=>{const body='TOCAQUI · ACTIVACIÓN PRIVADA\n\nTarjeta: '+card.id+'\nCódigo: '+shown+'\n\n1. Escanea el QR de tu tarjeta.\n2. Ingresa este código privado y crea tu contraseña.\n3. Completa tu presentación y publícala.\n\nConserva este código en privado. Solo funciona una vez.\nVence: '+new Date(info.expires).toLocaleDateString('es-CL')+'\n';const url=URL.createObjectURL(new Blob([body],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='Activacion-privada-'+card.id+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
            const prepared=info?.state==='prepared',claimed=info?.state==='claimed',eligible=card.status==='pending'&&!claimed;
            return <TqTopDialog label="Entrega de tarjeta personal" onClose={()=>{if(!busy)onClose()}}><section className="studio-personal-claim p-4 space-y-3"><header className="flex items-center justify-between gap-3"><div><p className="text-xs text-blue-300">IDENTIDADES · ENTREGA</p><h2 className="text-lg font-bold">Activación personal</h2></div><button type="button" className="tq-dialog-close" aria-label="Cerrar" disabled={busy} onClick={onClose}>×</button></header><div className="rounded-xl border border-slate-600 p-3"><strong className="font-mono">{card.serialNumber||card.id}</strong><p className="text-xs text-slate-400 break-all">{card.id}</p><p className="text-sm mt-2">{claimed?'Propietario registrado':prepared?'Código preparado':info?'Sin código de entrega':'Consultando estado…'}</p>{prepared&&info.expires&&<p className="text-xs mt-1">Vence el {new Date(info.expires).toLocaleDateString('es-CL')}</p>}</div>
            {claimed?<p className="text-sm">El cliente ya posee esta tarjeta. No se puede generar otro código de activación.</p>:eligible&&info&&!code?<><p className="text-sm text-slate-300">Prepara la entrega en dos lecturas. No necesitas escribir ninguna URL.</p>
            <div className="studio-claim-link"><span className="text-xs font-semibold">Enlace de grabación del chip</span><code className="block text-xs break-all select-all">{expected}</code><button type="button" className="studio-secondary w-full" onClick={copyLink}>Copiar enlace</button></div>
            <div className="studio-claim-step"><div className="flex items-center justify-between gap-2"><strong className="text-sm">1. QR impreso</strong><span className={matches(qr)?'text-emerald-300 text-xs':'text-slate-400 text-xs'}>{matches(qr)?'QR correcto':'Pendiente'}</span></div>
            <input ref={photoRef} type="file" accept="image/*" capture="environment" className="hidden" aria-label="Fotografía del QR" onChange={scanPhoto}/>
            <button type="button" className="studio-secondary w-full" disabled={scanning||busy} onClick={()=>photoRef.current?.click()}>{scanning?'Leyendo QR…':matches(qr)?'Volver a escanear QR':'Escanear QR'}</button>
            <p className="text-xs text-slate-400">Fotografía el QR físico de la tarjeta.</p>
            {qr&&!matches(qr)&&<p className="text-xs text-rose-300">El QR corresponde a otra tarjeta.</p>}{photoError&&<p className="text-xs text-rose-300">{photoError}</p>}</div>
            <div className="studio-claim-step"><div className="flex items-center justify-between gap-2"><strong className="text-sm">2. Chip NFC</strong><span className={matches(nfc)?'text-emerald-300 text-xs':'text-slate-400 text-xs'}>{matches(nfc)?'NFC correcto':'Pendiente'}</span></div>
            <p className="text-xs text-slate-400">En NFC Tools, toca Leer, acerca la tarjeta y copia el enlace que devuelve el chip. Regresa aquí y pulsa:</p>
            <button type="button" className="studio-secondary w-full" disabled={busy} onClick={()=>pasteRead('nfc')}>Pegar lectura NFC</button>
            {nfc&&!matches(nfc)&&<p className="text-xs text-rose-300">El NFC corresponde a otra tarjeta.</p>}</div>
            <details className="studio-claim-manual"><summary className="text-xs text-blue-300 cursor-pointer">Ingresar lectura manual</summary><p className="text-xs text-slate-400 mt-2">Pega el enlace original leído de cada soporte, no el destino final ni el enlace de grabación.</p><label className="block text-xs font-semibold mt-2">URL leída del QR<input className="glass-input w-full p-3 rounded-xl mt-1 text-sm" value={qr} onChange={e=>{setQr(e.target.value.trim());setPhotoError('')}} autoComplete="off"/></label><label className="block text-xs font-semibold mt-2">URL leída del NFC<input className="glass-input w-full p-3 rounded-xl mt-1 text-sm" value={nfc} onChange={e=>setNfc(e.target.value.trim())} autoComplete="off"/></label></details>
            <button type="button" className="studio-primary w-full" disabled={busy||!ready} onClick={()=>prepared?setConfirm('prepare'):run('prepare',{qr,nfc})}>{prepared?'Reemplazar código privado':'Generar código privado'}</button>{prepared&&<button type="button" className="studio-secondary w-full" disabled={busy} onClick={()=>setConfirm('revoke')}>Anular código pendiente</button>}</>:null}
            {code&&<div className="studio-claim-secret"><p className="text-xs">Código de un solo uso · guárdalo ahora</p><strong className="block font-mono break-all text-lg my-2 select-all">{shown}</strong><div className="flex flex-wrap gap-2"><button type="button" className="studio-primary flex-1" onClick={copy}>Copiar</button><button type="button" className="studio-secondary flex-1" onClick={download}>Descargar instrucciones</button></div><p className="text-xs text-slate-400 mt-3">El QR físico se mantiene. No imprimas este código en la cara pública de la tarjeta.</p></div>}
            {confirm&&<div className="rounded-xl border border-amber-500/50 p-3 space-y-2"><p className="text-sm">{confirm==='prepare'?'El código anterior dejará de funcionar.':'El cliente no podrá usar este código después de anularlo.'}</p><div className="flex gap-2"><button type="button" className="studio-secondary flex-1" onClick={()=>setConfirm('')}>Volver</button><button type="button" className="studio-primary flex-1" onClick={()=>run(confirm,confirm==='prepare'?{qr,nfc}:{})} disabled={busy||(confirm==='prepare'&&!ready)}>Confirmar</button></div></div>}
            {msg&&<p role="status" className={error?'text-sm text-rose-300':'text-sm text-emerald-300'}>{msg}</p>}{!info&&!busy&&<button type="button" className="studio-secondary w-full" onClick={()=>run('adminStatus')}>Reintentar</button>}</section></TqTopDialog>
        };

        const InternalSelect=({label,value,onChange,options})=>{
 const [open,setOpen]=useState(false);const trigger=useRef(null);const dialog=useRef(null);
 const close=()=>{setOpen(false);requestAnimationFrame(()=>trigger.current?.focus());};
 useEffect(()=>{if(open&&dialog.current){const el=dialog.current;if(typeof el.showModal==="function"&&!el.open)el.showModal();el.focus();}},[open]);
 return <><button ref={trigger} type="button" className="glass-input tq-select-trigger" aria-label={label} aria-haspopup="dialog" aria-expanded={open} onClick={()=>setOpen(true)}><span>{options.find(o=>o[0]===value)?.[1]||label}</span><i className="fa-solid fa-chevron-down" aria-hidden="true"/></button>{open&&<dialog ref={dialog} tabIndex={-1} aria-modal="true" aria-label={label} className="tq-select-dialog tq-native-dialog" onCancel={e=>{e.preventDefault();close();}} onClick={e=>{if(e.target===e.currentTarget)close();}} onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();close();}if(e.key==='Tab'){const items=e.currentTarget.querySelectorAll('button');const first=items[0],last=items[items.length-1];if(e.shiftKey&&(document.activeElement===first||document.activeElement===dialog.current)){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}}}><header><strong>{label}</strong><button type="button" aria-label="Cerrar" onClick={close}><i className="fa-solid fa-xmark"/></button></header><div className="tq-select-options">{options.map(([id,name])=><button type="button" key={id} aria-pressed={value===id} onClick={()=>{onChange(id);close();}}><span>{name}</span><i className={'fa-solid '+(value===id?'fa-circle-check':'fa-circle')} aria-hidden="true"/></button>)}</div></dialog>}</>;
};
            const workshopBrandAssets=Object.freeze({"whatsapp":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAAQuklEQVR4nK1aa5Bc1XH+us+5d167QmAwCAmEBZIlgSFYsVNBJCvZccWVhyEFM0jCJjYSLEI87JjEVUk5s1PxL2Ni8zJaWZJ5Cck7EIMTJ+UfLu2WEXYShEGI5SFk0BOFl5C0szNz7+nu/JgHAj0AS70/dmvqzjnfd7rv1326l/BRrVxmnDtKKFWl89Gkh6+d6VXmC/OFrDaLyM4A5GQABYANwDhgb5HRNhCep+CfRhSv33b5XS901x0qOjw321Cp6EeBQx/p2aEid4Cfu3rpGeM9Uky8XUJqcyLnCiF2oERgpoAGwNrLEwFMgCPAO8RNgQaribONTuwx53jo5ctW7uwSKVUVgB0/AlZmUOtkZt63bEYjR98IHBZy3p8ACeBGgKmpkakRCIAdbXsiYyJmijzYOWBM9gH8ADf8D17+6p1b37/nsRFonYgUy8V4w4UT/96r3cK5aGLaEFDQQAIigrEZyJkPEYEcA8wgYgAKMwCqMFEgKMwskDLIiMCAOnbIZ+BrsjejelvPXvvuxv4VaWfv359Ae4EzH1j2aWTDcirwZ0KjCdMQyBwDUCbnORMjo4Rmo9Fkkz0MvFzz2MOgMZgRgAIbnUbAOYH5tDgXZ0gF0gyAWTCAyaDkyPtMBqGB/04DX//agruf+iASRybQ/uK0ddcsQOSWS4QTpNEUAzHYFAzH2Rx4LK0D/pcm+PfI04bM5lO2jFYqyeGWnDM4GL1+0vMz4iSdKy79kjn9nPa4nI0ncAKBGRtMOB97pLTPUlq67YrBtUcjcXgC5T6PykiY/tDim5J8dLtqCogIjFhBxvkcaz2tRcIr8mm0cvQrd44eukZbrYqzDQPA4dTlnKH+2U3DdV5tsfVE+VCvqzMhI6hj50KUQZLYzf9XXH5HB9MHE+iAX7fkxtBjdyRNVRKAoTDnGZGHNVENIVves/D25wEABuobKLsRQFGpGI6sIIRymfrmgUfmVQTUem7GmhtmNiP8C8e4XMM4KJgqE0CMNJfhaDy9aXtpxZ2HI/FeAgeFjeR4bZBUTIXJyDiKGIHGPeHmVy5bsbL7/O+h3e8e1ntzytkPXX/NeFZu92w5bgQFgdQ5pci50EwX7C6t+sn7w+ldAm3ZmvzQTefHcWNDICmYKIzELJtlCm6Xa+oV2xcMbjhm4EchMmnN9Rf7HNYxyWQkiSqB4AhsmbFMEl380qI7Nh0ssS0CBgLK1Hfvq/ErhczjlOM52qgLGRGimMVoN41l/nznVXdsxvo+j/kjobspABRn24fR7A+09tpT7r/uvNBLv4gIp6OZKNiMs85JPXkKGL94Z3F2E6gYCMYAgGqRQRV9sdfdQj1+jtSTACPWiE3gam4cpRb48rvgKxVFqSooVQVU0dYhHKPNHwlYX/Y7r1q+mRsokrox8g4wsDSSEPXEn4b2fhNUUVSLDLReKkalYrMe/OaZ+/MHngVJAcEAgrlM5Nz+cM0rV65a2be+7EfmVwLKYFSgEx++emo+ys3LjlGWYJu2Xnn3r4+ZQMfWlz3mV8KZa5cuth630hp1IQQix1CJalyPL9h+1V2volymThjYWBxucblMLwUxBoxzsbMxefSVK1etRLmvDb7MqEDPXHvNRYVI/8fi5F7rSZeHbBie/Ej/BTAQrMzHTGB+JWB9n9++8J5VqIV/c7nIATARNS64XueTbwEwnDtKjFJVpg/1TyYkf0v1prERMRFrQw+Q9nyzteI8hRlhYMDOeWTJFIuaj0SIPu4OSGimaRIKiF0YXwqCoTp67KEEAMPzFABlTP9Bmul+sGMGEepNEyeLpgz1T0apKgwAQW2B63G9CKKkZJTNkk959fYrf/A7WDveqyUGkSXC/+gLudOsISmDPSlHqAeL4C77xEOLT0WpKu3y4disUlEMFfnlhSu2xk2sjDI5MrCpmHJvptcpLQAANjNS4FILqRkM6pyj8VDPS3w3DIQBAGaEUlUu+PHNE53gEq0HA5kjKIiUEFRDT/Zk8a4EAKiWjj2MAOC52QYDTdhXWO4PyDjIsRKBUjMDXQozokkP3zAzCo3fkresmAWXzXqtyc93LBj8KxgIBOuozvR1/ReI06dFgxkRGaFTOyvFGca4PtPzwt7Pjg5U065AH6uZEYjs7DX9/5GewH8p9TSA4SHUUKYL2Wu9z2UoG0zVzBAr4Mg9BoAwXHYAgIHWWg22XnWtABECFEArJRJbkgjlcUFjZu+fgGAYKh4XL/QNDzgYiFl+FqkCBrAGjSJkc8H6WKBzQswwgzKTT+pJ4gRPADAMQw8mkAG93crORADQRWhkYE8mUhfQbgAt9x8HGxmGgmD5JjbQWJIwk4eRWkxIWT7DDMykoGAQNGIQYffnD4SXAKBdmAEDrd9u/4QdYthmkYODKQEgGIxYKZdnbVJ528JVz3cT3fGwNoY0P3lL6vAaOQAgSBAohZlMhKkmrTTqmEAmW1f0r0jRCW+0UQ4V3YtLbj0A8v/lIw/tXhpJOAdnY/vu2rHwR9/DUNF1iR8fMwA0WqokSniZXfvlEgDgMxigk6Dt/ZhR97YHAFAuv1cK2yExsZZZjloaxIPaR2zMDBZ7hUCG515/l/jxsg4Wwh7iduCqgcAfYxgKrUtru3lgqAFAt1DrWEuX3eav3rFJzFZE2RybmZDB2XgwjeKBqfctnYXKSMBQ0R1XAm0sBhrrVlytW0f+UKUgOvLpFauKcpl79+PbWktfchnv2GAQM+9dL2fx49lD5RilqqB8lJKiXGYMFd1Rnzm8HZIgGYTxzsctR1gBwOFVhFr1x+g1q95uEl9taqk5NgORJE2xAv5oP+24v/sSH84TBupWsp1nPshjbSwGK3SinYhAhBoD9haYW9xUQeomAcARX8RSVVDu829cPrgBdfuW5rJOnAUjZanXxeUzV5xx3p41p9765QJKVcH6Pt89aSszCDbj3qXnT/vPb3xrzoPLPtUtyTteOZy1sZDiNDUFCCAmwOxtOmPoa49Txs+1RAIi8pZg2wRMmTFaqiQ4WIne74v1fQ7zR8KUnyxdzhO4Xw/UApHzMBMuZJw10l9nUrd0y4LBZwB0LyuT1vzdyQXfeEJP4ul+73g9YTySEt+967KVv+l6iN6zJwGwOYPXRm+cKC9ZzGchlYDYeUvDrxigF8xzC6YolG1SM+ybDuBQJXrXDPNGBFbmnaUfLtX9jSpP6PFQBDY4qzUEsfvjhtcN04au/s45jyyZgvkjoa9c9hyFB9IcTw9v7U+apDnK+i870OOTH1n20zMf/Prc94HvYni9188QotMptLIxPAGQFxjGT0ZNA8jY1EKUzcZAuAgGwjwc+SUjGAYqAAhnf3zKItsva11v1oMgABj1pgqnhdBL/yQWnpo8tPjWV2btus/n5YvaGBc4js1gaT0RU3GUwaWhJ/3V9DXX/wUAdMNpHhgGck4u8nkXwzQIg5F6+JDbyCFkh5MgDRAxgWFQBE6+BIJh3sBR23qoQAHDyPyK7Cjdsyjd37hbCjknPiJSZy6wyZhK4twp1BPdggIt0vqYMtQBgDBIGU5JzdXGUu9S1KIw9T17tNsvbOESmECMQESMhjRMohF+bdGdL4LsSY5jgzBZIzUwPjdtTf90gPCBUkdkMAPK4F0LVt2Ami6JNN5HhZxLHYxBQFC1WiLaCAIQd24LbAAZgUBkBGdBKTj97UHhwwAwbc1N08nR5yRJAQJx7M2cPblt0Z0vMogsk9Kj7BwRDFBT6/H5ZmTXdmTzqAQ6JCqtsntn6Z5VLvFzpRF+7nyGKZt1zoidAQYjbVexALV+jAxqKRVyzKk8O016n4GBUKoqBlqh6qixDPk454TEmcEiUCB5tMUbwPSh/sma2gtJFj0QUTgiMn4nGvef3XrVD18+jDIc2Q7qnp29ZumlYF2W+PTPqOBBiUBTMQMZW1veiNgXsgjNsDMK4W9+V1z9ZNfrlYp+as3Xp43FjafFhR4TNTCRCY3l4GZtKQ3uYgwV3ZbS4K5Y+H6XiWAENVGlPJ9IvvGnANC9F3wYq7TbLgbaeuU9j25dOPiFuuc/pDG5NWq4Z4my5OM8uzjPyORZ2NV13O6Tve6i3xVXPwmzVqJre/7tSG4LBd+rpmoEo1yGnEb3bSkN7sJQ0fk5e0/kjQZtPoQ9jggBakzwVkskYXkRAPDG6EcrzioVRQUtJSlW9U1aufFNYOPUH5f/Gbk3Z1PTZgkoZxl6M2V6dvdl9xw01CDttFVm3H/D4maWL0WtLkpExAaMpQcoRN8DQHhutlHnynbmuv7HXIG+lDYaKXuONOgbtYnx9L1fWLHvI4XQoUawMmF4mDH/0O5yF/hAm3gb/KQHF831+ewvnMZZC8JGKuj1nt9Ov/3ql1d/p9MjJQD44u03Zl46tT4qGUzTNA2Ujb015IkdpdVzf0/Qh7d2C/M9rZeDe6ztbD1z5XXnjZ/Q/IVEcrpvOjUio2zWpc104+6Tk4sxfFaCgVZr0QPA5knjZzB0KgQAkZF3CCRPdU+n0/c0EKpF7jtlNo0MQz/yrYtgwGFqrE6fdX41TFu3eG4zE34SS+Z0qTfVSEliT0hpLJPmrsb8HzU6NRUAeACIE3d+6CWnSVAYkRnBGz+LoaKbeu+r0bahYtrqgcKAqox0Nj5u7fWKAMAnhpYtkWj8dnPIo2kqTGTeKVzsJLFrdy66YxOGig5U6SZYDwCO5PyQiaCJCBFFMp4ogj6DRVXZ1mk8AJj605snJs2xc7MafbJJ7vHdpbtbd2cD9Q33uZHheR9uwIFhHhkYkY5np9+3dNaBQlxJYyn6BEBCqgQYs4Vs5FxNbnrtihVrUS57lCqHDjimVL/2MBeiy6SWpvAuQmqvR2yfdU2cnnLmU+btPCdhjrDMEKaTfD7mMJ7UMoFX5VI3OPqVwcOPmAYAVEfpSF4654EbZ5tPlwSWa7WQKfDYuLZSM6l5OOYIaZNu3nXFUUZMX7z9xsyWU8c2hSzN0NTUiJiUExjeIbKTkc+xOYMGaY1IRUAmwbN5H2dhNakLu1+Syc9ykjxBL9a3jFaqhx3yzS6X4+Yn35gOC3MbWflrGD4f5+Kc1hOYqhCMoaaUz7oQdL8m0r97wep1Rx3ynTV03SfVmk+To6xpqwMAYpij1mxXLbSjBCCz1l9GZMZGrEbec87DWwDV0kYg2qPgrUa6h0A1AGawHjI+jRXngHGay7tMygJtBEQpBSViBdQ58pTzCA39X5dkrtv+Icas3lQu1NhlOWirU2gwIzFVCAxggiMiJkegiEHsYGYIzQQmZKQmGG9aCgE8Z+H4LHbuLOKoW4srAFGFioIkINRDICN44pacOmbKZ9hq4R2/H7dt433fxYJq8mEG3d7BLkDk1IIGAJE5Is+OOMNszoHqAktCymI7JMimOISngnMfV6arfE92gm8aQkgBUzWxoGIABcA6RRu6V3GCEQymzAxHzJEHPMHGZB8f4LVBou/vWNgRhjIfrDZHJJCyfMb7iJGNYksFojyOVHaKYFMkspmFNpvgmVOyE3b9pvj9eueLZ6/96nf1nVAE8yUgP4ejqIDYmILAxGBqMGs1zIgIzNTqRUYApzEslZpCN0qKxwoHourWq+/aAaBbfnzYmRtNHbp6Exh7XOCNbPzseCZ6kkO8Y2fpXbBdM6M5K/r9xhP36sGunfrwDTORhvnmkz+AYZaSTTXQxwDkqdVuqgH2FoG2K4fnXZL/bRLl1792+b8e87/b/D9v6ZHYGSo3xAAAAABJRU5ErkJggg==","instagram":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAJkUlEQVR4nI2Xa6xdxXXHf2vN7Nc59+FrY6OU+EUwtoNxAZNYTUgVf2gU7ASUOiap0qYoEkiJ8ilCrZrwoW1eomn6qVVV9UNaokpGFmmoGpKoKkECghPAYINrXibGYATG93nuueecvWdm9cM+1w4gVZ2jpa0tbZ3/b9b815oZ4V1jz51PZuv9zHVmcZdYswnVg5LSTjW8WEISeEtkyfBp9Wm4aPgELhkugosWfOTFLHLEBz2rMZxM56ee/suT19S/rSe//XLgSydvUee/bhY/5F2mYgaxhhgQM9y7hLOU8KsAyfCR8dNwCXxy5JahEVLTJGdyLKX03buO3vSj9wB85vPH71Lv71FQ4gixhGCoGToWziyRpdVoQVYBfGKchVbcRdAEaiAmIIqTHEMsWLj7q0c//p2LAF/49FOfwusDYkElBXQsLCQ0RrQOuCa0wjGNl+BS+i9mwWgDwaniM4eoG8u0EOBQyay2+tCdv/qD++Xmmx8s3tdMPZZptsficCyekJRIw5rpaWXjVZNseH+HiUlPkStewUGbnfETA6KRRpF6saZ3dpmFFxZpFgO+zBFR2q8FpwVNis8WfnGv37rY2a0ar1dGqCWUhIWAl8DHbtvKRz67lXUbJ97t1f/XWHp1iZcPv8Qr972M4BHnSCikhJdsV2wmbvCeZlchuVqscRKRFHHacPDuPVy/fwsA82cXmH9pjnpxSBoGiG01YBeTi4igTtDCUcwUTF99GVOb13DDn+9h7bYpTnzzCSR5EIeZkrlMhhI/6Esdbi7EMB3hLJJGA37/T3dw/f4tjJZrHv3bRzjz85eRfoM3w5vhxrFqMDVplwCwlAijEdpxbL1tN9f+xT62/OE2+i/Ocebe5/FVSRJF05DM0hd9TnPQp4BYg4uB7oyw93PbAfjl9x7m9H3PMTVRkpeKZ1XYUBKaxpUigphCghSFy27dhZspeOUHv8ZJYvdff5Ir/3gn5x94kTSoMecxS1SS3+RzizvUIhkRVw/ZtOdyJi+fYOHMHOd+doq1E55cYjt7WnMyHKFq+CpDAVtpIIGoMrn7Cn73+wcA8BY5+8Mn2XbHXqqNM6zZPs3iE28jKiQMsxHeW+MzIoVFNIxYPzbc4gtvkS0PqKqCzAyHoU2Nethw6042fGIn1eZ1YDB89QIXfnqSCz85TpqdpZnt46crmO3j+0P6L5yn2jjDxOYJlh8/h+aOJErC4QsaCksUqYE0ojvpAYjzy1SpoTAlIyFNQ7624OpvfYa1N217h9s7V17G2n07WH/zTk7/2WFO/dE/ks1M0z91nqpS4nwfgHwqw6UGtQw1RxLDlxYoUqCwAKmmyMfNcVhTWE1ugksJ5wM7vvN51nxkG81sj7f+5SF6vz6NiDC19yo23L6PmX0fZNv3PscrX7mX9PoSWZYjmpC6AcDlgrOAWsQExAxfpobCArkFsBrvWjtraChsRG4goyHrD97Yil9Y4vQd/8DgmdfwRQXA20dfZuWXz7Pln77M9MevYd2B3Sz+x7No7oCIxND+pwNHQAkkaA1cWENhDaXVVDog0/bjTGs6xTJl3qOs+qw/cC0As//6M5rjL9GZqihypcgd1WSH0ROnmfvhQwDM7L8OJxFNAWcRsdQCaERpUIs4iygRrWRIx/fpFj0myx65b3dL72uqTo+q6tFZ11BuWgdA88xxOjORvFwhy4Z4rfESyXPH8PFTABSbLyOr3Djd4RIAhtMGR0Qtopbw3bJHqSMKN8JJD++biwBltUxW5mjmEWmXJisGUPVRb1h0WOOxxiN1u7bjdoRawExxtL0CaDc3IqoBUtu8dKLs0amW6VTLVNUy3o0BskBRrZB3B2TMEd881zr+wzvxOkdW9snKFbKqT1Yt45ij+9GrAAhnziMrA1Tama4CsAogAdHQAlVVn6rqU1R9ymoF79olcD6Sdwbk1ZCs7NMc/S8AJg4dpNp9Jdq8idM5nM4j9Zt0fm8L03/ySQBWHvwVmtoUCxEZF5aYIWNPqLQgviz7ZK4hczWOASpjgMLIygGuAikT8akHCc/tw+/ay/S3/obhjw/TnHgGksPtupHq0GfR6SlGjz5F/fBj+KoiWTtjcWOCEBHSpdCIz4vBRQCVIWorrWFKjy9HuFLbU0vTUP/gG8jtf4W79qNUt3+FineO+vGj9O75e1wWEHEwEsQiWrTNjVGD0h502hOX4PNiiPcNmWtQHSH1fJuBqSl8UaOlaw8zBVC/RfPPXyVefzPuhk8gGzaDQXrjNZpHfsHo4cfQ2kO3iwxHmIE6w810Wwcs9dvJWEIkIaL4rBgF74J3vsG5CPOvtAAbt+MmcsSPEKftdpsDocaOHSE88e+YdrHgSP0aqx2unECcIKNR6/CQcDMV+fYr2hI+8zbqBBv/MENdPno+rxp80eAmBWafxRbfRC7fiv/QAST1kCIhHUG6gkwoOlMiUx7Nh2g2wHUFN6lo0aB5jWY14gYwnGXi1g/jN26gee0CzanXUe/GVWFkIqivwv2drqGV4bqKMks69m9tKX76G7iP3Y5MTiCljSNBFZEyQBHaDMkyEpfaCIsQltDS6H7hANNf+yIAvXv/m7TQB23tkKE0Fh/1WWGvukpwCJo51E9iLx3B3r8T2bYft/+b2MIdMHcahosQRlgIEA2iYcEgGBYEzGNaQXctbtNV6O+0qe//+GGW73sILbqkcaPyotTEe72r3HNNRnJ5plJou4E4SM/8HTo4i3zgFmTNJliz6aLb33Gb+T9GPPc6gx89SO/wL1A/SQqtOEBtwUT0f/wb+fSJKzqDp6sJvyc6RXIPmQcn2Bv/CbOPwNQHoPM+8F2QHEwgATGNZ5+gjtgwYMtD0twSzW/O0Tx/lnC+RvMZUrL2NJUgU8cgxefmO4vHBGB4eP+n8k72gOROk/fgPeJdu38KYBFShJRa0ZiwJkIdsFHABgH6DbYcSEuR2IPUc8R+SRx0CIOKsNKlWemSQgfR3IaWDu088e37L2Yz/vy2u6Rb3SNFrphgzrcAqpeSbjaGiNBErAlQN9iwgZUG6zekXiAuRdKCEechLGSElRZABtPUdWUjc3dvP/HtS1ez1WGP33ELnerr+OxGytLhPISERXsvQAjQNFjdwLDBBjX0a9JyQ1oKxIWELYCbz2gWC/rLZQr9iWODYfHdq49//72X04sQT96ZMXn5dXi/C3UbMTkEugMxTzKwBCFgMUAToK6xUQ2DEbZSY72a1AuEhRDTnL0QLsiRZi4/m3rFydnzw6evOXnkHdfz/wXar/7EUwkTswAAAABJRU5ErkJggg==","facebook":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAAJAklEQVR4nM2aa4ycVRmAn/ec883O7hYCtOFSBBKkUbBCxBtRS61EjUGNQdcfYJSUsm1jNBqCQowZlh9CMP4iSLu0oIY0xk20MUTRqE0hqIFUbKUqAUQutS0LW9uyc/ku5/XHOV93dvYyM21pfJNvMvPNOee9X857jtAv1NQAhjHJAfianl5psdxY3kfOVQgrUC5BOBdhCAClqfA88IYoe8SysxD+ng7xMj+QaQBGNeEQngkp+iFH+iJ+RG2JYHitrvQJV6vyOZSPMMAgeRyn8enEVGJzQEpTld+JssM6fju9SZ7pxHESGVABUYDKel0hykaEL5gBLtAcIuEFiiDH1uxcW+OnIihgSUAc+AavCPymsGzK7pddnThPjIFSIiM6OHAGYxhuEMdyPJCTIljA9LTWXIY8UGCoSAI+5XWF76dT3MuENFitjp0UizGyONJRTRiXbHCdXuUt94nhyoi2lLbpk+iFWPGAx+Li7x2m4Nb6FtnVzaQWJqCmhnHJBm7Wtd7yc3FcSR5JB3vSiAcQDIKjQCnwONYUhkeqN+n1TEgRAofOK+x5Xs7YXnVUb8NyF8qMhR8XfeFjvsna9qXtu8diECCn1nxA7uykrYQOKaowEt5VR7WG4y4KPAX+eIg3As4GwrIcGinUW21PCs0MsiI4QxvHhgKPp8AxVr1JbwNgNJrYrKHtUFPHmOTVdXoDCQ9T4NG4YJ/gTCDQp1AZhKXDMFyFoWQGcyuHvICjTXizCYUHaadI8QhgMJqzrrVFtnb6RNvwoJ5kVK80hl8KLMfjAdsv8UagXoeLz4Or3wEfvBiuuAAuXArnnBYRC0zVYboF/56Ef01CbTscOAyJnZVGCgxGYV+hfD7fLE+2m5K0E8+XdHhgkF9LhVWk+H4lLxKkmBWwbhV8/eOw8vze57/nDvjrSzA0AL7d0hUlQTRjd0v4EONSL2kOBNYCI9VBvir2xIgfrsCDa+H+Lwficx/MpPCBqDJJK6AKhYb/GlkYO//iCBleEq4YgBpA6auGEbXcgSYb9b1quDWu3bfDaiTkO5+BGz8MxoTfzgRHtiaYVllRSGTaSPjPmR6QehTlxsp6XcEEnhG1htcQRNR6NkiFZXiKfiOOAdIMrrkUNq6ZsV978jJF0ILHS4WzLWwofcCwU/LKqL5TPZ8iO0ZPH+sGazQmSH+oAujC0tSOoqAcZ7qLLIjVg/dcX9molzIhRbQjrjVDnI8n65uBGA5Xvg3etXxuEdoOXmfCZB6dvZlDGp+ulZtiKcjMEOfanDUAjlt0WI+yhvz4bN8Y8C1YtQLOGp7RyFzcQcqvTsGPn4DtT8PhBhw8ErS2dBhenoKBpCMCzYNSMxS4jq/oNld5k4vEsIosctgnCyakey5aNhOJOm2/lMwLk3DdvbDnRXAD4T+RkKEnjwZnl274FUMOanl/ZZBzjC24DMfp0H+5IESbdnDhWeHdfNLzMTx+7xHY8xIsOS0kqyRGJ2ugYntUf/QEcZxuCj5gVLiaIm4z+gWBtIDhJXDmcHzVsYrXYGaTR+FPL4BxgaHOTVtX+28HRShQFVYaFS7v2En1DU4WjyICTE1Do3UcxC60pCKiXG6ApSe6Yi/TG3nIul1tvBeQgNQLK5zAJZGCnpf2GmxfJHwvpDsTEucVPjxz8kEXLc5ZTsHAeQ6o9jwtwoCLZUFkYMCC7YJcBKpJCJkVN5eBQkPN1BcIQ1Jdr9qLDYgEBGcMwU/WwZpLZ4fMxC4uQdWQuDpR5UUInw89Dt/46Uyd1KtVOzwNhMEexwNBAwNz9kaLg0iQfCckJkSpVw9BqwnDQ0EwPULDeGF/tP6eXbmM9X0gmhc0ZjjvYe8+oHNHtshUBFR43hh4ri+dnUQoy4uDR2H/YSCZ6xsLQvDBN4zC7tgpO+UslMQePAKvHQl7gp4YKLt7yh4nnr1UEAp6Noj2cFhCGZUWxjlTUpRQ7sD2HYJ9UzE69UKAoFiMeB533vCk5BwROC1y1tUKl1RnapheQZg7vvz94iSkdRg4I0SqRSHQaMg5Uhj2uhT2VwueIuFj5At3ITTWNI0Ubv0ZLFsS6xkfSuDaZ8OewPswrgSvQTsvvQ7f3Q5vvBm7DnF/7Aw8ewDcIBS95AHBk2A047G0zsuOcTms6/QXJuEaXYSBMDeo/Y/PB8JL508crP8orCQ0qOZTzFQDHv0bTB4itNfbbCVx4By92bCi4hAydvCwTDsAVf7g6xwQx7mx+7loL6gam1PtmbhbGWAEBiuQDASCZzmr9hxBPBbn6+xT4VcQuxLpVvmHMWzDMNPFXwRU5z69gOpMHTXr6W16YCABER5Nx+WfrFZn4spStNikGZMYDD0VF6cYFMVgNWWySPghqHA2apiQgi9i0h/Jc8BDJ7IveItBCVZ7T3af/IUacqwrwUTwnxaMkbGb5P9MC4qnglHPzuY09wMwRuwLAaFJpMK41MUyqp5Xoxv3W+C+FVBgEQr2WcM3eVim25u7bRFPlBG1jc3yJDl3UFa22nuGPukQcAuCWM+36pvkaWrq2g85ZofsCSkY1aS1Rbb6jNuxx1z61DNRng04DJ7a9LhsY0QtY7OtYm7OGQ+HpulWuZucGgaLxZxSJsojJoMh5/bm5njENIHvcsQEx/yhpqb5gNxZpNygngNUIhNvpXNr1HYFo8p+9axtjsvd8XYA8x23LlCOiTImnhG12VbZZj2fJmcHFoNFUPKTqhGN58UWwWE0Y5cpuK41Lg8xqgljsiCuxevJCTyr1dW3yK7mFNd65duqvC5VHDZ01QmR6ni0Up59pjgMDqvKfzTjntYhVjW2yJ8ZUcu4ZIst0mVnK8pOclBhQhop3JOs099Liw0KnzSDXEBOqMKUAhCd6fDNSoiq0fjKT7A4rDisb/IKyoRmbIoJlYizaxjvcWsebW9EbbZFdmVw8/AGXUnKJ8hZg+OawSWhMZAsUAZaGy8lOIQK0KJOxhMUbHc5j00/2HnZo/s9iT4YiBDuTFjOxMTbJc+cc4tunv4vF/qcy4DVHt5tYBnwdmAwqmE6TTlo4Vmfs9tY9maGp9KE/dwrR4BwxAuesf6u2/wPeXEQUqO6+gIAAAAASUVORK5CYII=","tiktok":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAADgElEQVR4nO2Xa2hbZRjHfznn5NI2bdOmWTK0mc28xLR1dENQmeAFtlnbKbjCivOCYkUcflAEFcQvQxEG9oOCePngZYKMCY4qbo6t2K0Kc5oNS/0w6SrtXNKmjdMsl3N5/NBY283EpKnWD3vgwHnPed7n+Z33Pe/zf18bYAE2VsiUlUp8GeB/A6BV0lmtrcXX+wA1Xi82EZKfDzBzKopVZhwLkKVc6iq/3H7wiHyVSsvJnC5Dr78ntzoby4pR8RQ4RWh3ObjBrrGxaxNdkY6y+i/LP2BJ/mZNgG0vPE2bN/DfAiy00H2d7H77TdZ2rAe7vaQ+Ff0DWw4cloRhysUWnZiUnR99LOHue8WBrVic5QOw0lkRy5qHMETkpw8+lUfcwYIxSl6GNqcLe3Mzmj+AZLOkoycQkUU+5rEoZ0d+xNt7NzU+LyoQclQR1KoKxv1nAEXBfctGfD3bCa/fQMdqP6vPxTm14zH2pGKLXX/9nU927ebbD99h55Z7iLS2Uh09XVTqigLYNI3G+x/k+r4nePiaEF2eOvx2DTQnw/VB9l2YYuEY2BSFjGmy5/gQXxwfpt3lIeRwM5o7vzSAus2dtD75FC9du5Y76t1/vTDNS4Z/HiL/tQlMBjMJBjOJYikKA2hNTQR2PERfS3AuuWlhDn2HfuBrkuMTxGdnsJZhF1EQwNW+jnVtrXR66gAwPhti8vnXeGP8JAcz00yLTqrJU/FOpiCAsyXEjY0NNGgqZHWy+w7RPx6lPzU+76Py99NQjhWshIrdzhVOx1zDMJhJJjmUmb7ISQVlQQjDoFymggB6PI5lmnON6irUtquxrMVC62wJUeP1ouWzWucSZAx9eQBSIz8wFsuvcxv4+3rYvLUbXC6wO3CGI/gefZybVvmoVVXI6WS/H+WMfqEsAChUilVV7nz5VZlZUFrjs7Py4v4Bue3d92XTkWOy6+ezMpXTRUTEPBqV05GtErG7yy3phbXA1RyUtw4PLhIZS0SmTEtiuiFG/pk5EZN0z7PyiicsSnHhKV+MrrwuLAP7B0R0Qy4xyxLzxKiktz8ne30bJKA6yxY0GyUcTAL1DTzTvY3eu7oJtKxBVRTkl2myw1EmvzzK3jMj9P82RszMljf5+cQlnYwUIOKo4+Z6P1fZq5Gszlj6PN/kkowaKawl1oSSAf4tW/FzwWWAP8WoclVZov0BohAe2P33q3QAAAAASUVORK5CYII=","youtube":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAACZUlEQVR4nO3Xy2tVVxQG8N85uQ9fscR4HZhqrQS5oJPiRKkoCHXiSMFRZ/4Ngvo/+BeIAwc6EQdOi5aCpVQJGnxUYoKGKr0p3Bps1Op9JKuDc/PAgebcxGSgH2wO7LO/9X1nn3X2WieJCKuJdFXVvxhAodFogBm8Rbtzo9S5ptg4vz7xYdPRCaWN1wsmWwvirUVh1kC1WtXqTPzAd/vYt5WdO6kU6SuyoZc1CWs6y0qdmO8jwTSaaLVoTPIOr//j5TP+meDZA+7/zK8viPIscxPrr3FxhukgPvW4yy9VtmdbQHKdiyshvHCMcLOXkiPsDdorbSCIYxxOv+cAej6QWJ8MB9mf7qK6GuIwyK70GwZysSoVzp6lr2/JBvrZaozfcr27SiWi1YoYG4s4fnxJOfAnd43wIBdx8+aIej3mcOVKxOBgVwZqPE7NH3rd4cQJhoY4dYpSvlDBOo8ZWdIOLMTwcMTRo4uONUEtLWZH6PJgxw4GFp/TKdLmcolfuMCePZw/v2hKmyiYL4Dd4c4dzpzhxo1u2O+Mcit3DjSbEVNTEadPR5TLXX+GNe4XppjM5bmnh0uXOHeOR4+6eeo51HhZeEptbx5Wvc7Jk0sSnsW//J2OM5qLNTOzLOIwypP0NreWLWJODDNkPcV7/LTSvcAEf3xNL9jNwENurpT4Xzw8zG5IyuWyBrZQ+JFjBzg0wLfb6E/4qsTa/qxeFGVN6ceal7asOW29oNnkbTD1nMk6z4f4/TJXn/CqjGR8fHyO9UZ2PJZke5PQU6LUMVDo0kArmH4la82nZW35bNlKvvwbfvYG/gfezLVaepIm3AAAAABJRU5ErkJggg==","google_review":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAFAklEQVR4nLVXW2xUVRRde99hpp3pdFKehYJiLZTysDyMPCSm0qAIajB+oNFEjP1AMdoETUBDAgZQJHw0GqMoIRp8kBhjNDRAgy9SBIqBQmgk0AEkLS2F0qGd6bQz52w/5nnn3rZTxPV179777LXOuefusw8hS2it8wE8KSJLAJQDKAbgjbtvA7gEoJGIDgPYz8y3s809FHGpUmqPUqpXsoRSKqSU2q21nnLHxCLiVkrtVEpFsyW2ERJRSu3QWucOd9ZTlVLn7pTYRsgZrXWJHRfZkM8VkYPMPDrTp661oO/XQ4icOonoFT90oAsQAef7YNxbDGf5XLgql8EommQ3qQ5mfoyITg8oQGs9VUTqM8lVWyuCuz5C35FfAJHBl48Irocr4FnzJozCCRYRRLSImS9aBGitPSJygpmnpw8K19Wip2Y7JNw7OHGmjlw3vOvehatiaaaIs0Q0n5l7AYATDhF5L5M89N2X6N6+adjkACC9IfQ3/GmxM/MsEdmcFBpXVSoi55jZSDjCdbXo3r7JNrmjuATOhxbBGF8EEEG1tqC/4SiizReSMTkrnoG3ej1Alm0GrXWUiMqY+SIBgFJqDzOvTgSoay24VfU8pC9sGmiML0Je9Xo45823FdZ/8hi6d26Fa3EF8taus41JE7HbMIwqEhGf1rqNmXMSzmDNGwj9fMw0YETZTPi21YC8XkuydEgoCHJ7Bo2JCwgRUSGLyIp0cun1w1W2C64HO5LBPHIU8rfsHJIcQFbkAMDMbgDLWWK1PTWD9n2AoeFe2gLPyssgp8DzylqwryCrxMOBiCxxIHawpIydvyWfnWVdcBTlwVm57K6Tx1HuQOxUSwkINpkijCkLAIdjwAyV24JZs21c6ULFdFOuYkbqSI0h0mF6pVzbEn5HaO2yVFEf2wX+X+iPWss4I9ZMpDBijOlVQhdwt+BxWYpSwIFYJzMqYaG8GZDO9mREW1cTxuooRrD9Pjj8jv1vd6lDo+pzcwkf57MI8DOAxnQLFTyafD7QNxHPtRaj9vLvtiSD4USzstimjjcyTY0c7+FSAsatQgQO7Oh5AJu75yIMA5+c/QY3w11Zk/eEBd8fj5hs94xmFGasABEdZgD7tdbJtaLcyfjMswE/hCcnAzvDAVT/sQ2B/u4hySMK2PJjHzqD5g33RLn5E8ZLcS3Hu9dv052rZq2B25FjGvD3LT9ePPg2jrT+NSD5ha4reHX/PjT4+032kR7CU3Mse+hrIupJHMdTRKSJObXTDlw5go3HamyJJucXYWHhHEzKKwQR4XrvTZy63oTGG+chEBjhErjbXwdFY+V787M5WFya+v5a60j8OG5OfhSl1A5mfiudaO/5n1Bz+qsBZzwYSHmR2/4aXp5XjtWPOE0+rfUHhmFsANJaMhFxa62PM/PM9OBD/9Rja8OnCEWH1xUZZKCq7AVUzXo6k7yRmRcQUdgkIO4sEZGjzGyqRm2hG/i4cS/qrtZDD9WUApg3dgaqZ7+EaQWmYwZa63ZmXkRE/oTNUhlEZLbW+lCmCAC4FuxA3dV6NLSfRXPgKm71BSAC+Fxe3OudgNljpqFy4kKUFtxnEaW1bieix5m50eK0CS5RSp25ixeT0yJSPCRxhohcpdSHSqnIfyDuV0q9LyI5QzMOvhpfKKWCwyAOKqV2aa3vHyq/tWceWIgXwHIxX899cXcAgB/x6zkR1RJRTzZ5/wXdyH6Xp9stNgAAAABJRU5ErkJggg=="});
            const WorkshopGlyph=({name,size=18})=><svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{name==='card'?<><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18m-9 4h6m-6 3h4"/><circle cx="7.5" cy="14" r="1.5"/></>:name==='user'?<><circle cx="12" cy="8" r="3"/><path d="M5 20v-2a7 7 0 0 1 14 0v2"/></>:name==='star'?<path d="m12 3 2.8 5.8 6.4.9-4.6 4.5 1.1 6.3-5.7-3-5.7 3 1.1-6.3L2.8 9.7l6.4-.9L12 3Z"/>:name==='link'?<><path d="m10 13 4-4m-6 5-1 1a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m5 5 1-1a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0" transform="translate(0 1) scale(.95)"/></>:name==='check'?<path d="m5 12 4 4 10-10"/>:name==='search'?<><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></>:name==='edit'?<><path d="m13.5 6.5 4 4M4 20l4.5-1 11-11a2.8 2.8 0 0 0-4-4l-11 11L4 20Z"/><path d="M12 20h8"/></>:name==='plus'?<path d="M12 5v14M5 12h14"/>:name==='chevron'?<path d="m6 9 6 6 6-6"/>:<><path d="M7 17 17 7m-8 0h8v8"/></>}</svg>;
            const activityDate = timestamp => new Intl.DateTimeFormat('es-CL',{timeZone:'America/Santiago',day:'2-digit',month:'2-digit',year:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(timestamp));
            const activityInfo = event => {
                const description=String(event?.description||event?.type||'Evento');
                const urlChange=description.match(/^Cambio de URL:\s*(.*?)\s+→\s+(.*)$/s);
                const labels={wifi_guest:'Wi-Fi de invitados',transfer:'Transferencia bancaria',payment:'Enlace de pago',google_review:'Google Reseñas',review_gate:'Experiencia + reseña',custom_url:'Enlace personalizado',whatsapp:'WhatsApp',instagram:'Instagram',facebook:'Facebook',tiktok:'TikTok',youtube:'YouTube'};
                const kind=String(event?.type||'').toLowerCase();
                if(urlChange||kind==='update') return {title:'Cambio de destino',subtitle:'Enlace actualizado',type:'update',description,urlChange};
                if(kind==='activation') {const code=description.match(/(?:función|·)\s+([a-z_]+)$/i)?.[1];return {title:'Tarjeta activada',subtitle:labels[code]||'Activación registrada',type:'activation',description};}
                if(kind==='assignment')return {title:'Cliente asignado',subtitle:'Asignación registrada',type:'assignment',description};
                return {title:'Cambio registrado',subtitle:'Ver detalle',type:'other',description};
            };
            const WifiFields=({value,onChange})=><div className="space-y-3" aria-label="Configurar Wi-Fi de invitados">
                <label className="block text-xs font-semibold">Nombre de la red de invitados<input aria-label="Nombre de red" className="glass-input w-full px-3 py-3 rounded-xl text-sm mt-1" value={value.ssid} onChange={e=>onChange({...value,ssid:e.target.value})} autoComplete="off" placeholder="Ej. Clientes del local"/></label>
                <div className="grid grid-cols-2 gap-2">{[['WPA','Con contraseña'],['nopass','Red abierta']].map(([k,l])=><button type="button" key={k} aria-pressed={value.security===k} className={'rounded-xl px-3 py-3 text-xs border '+(value.security===k?'border-blue-400 bg-blue-500/15 font-bold':'border-slate-500')} onClick={()=>onChange({...value,security:k,password:k==='nopass'?'':value.password})}>{l}</button>)}</div>
                {value.security==='WPA'&&<label className="block text-xs font-semibold">Contraseña de invitados<input type="password" autoComplete="new-password" aria-label="Contraseña de invitados" className="glass-input w-full px-3 py-3 rounded-xl text-sm mt-1" value={value.password} onChange={e=>onChange({...value,password:e.target.value})} placeholder="8–63 caracteres"/></label>}
                <label className="flex items-start gap-2 text-xs leading-relaxed"><input type="checkbox" checked={value.confirmed} onChange={e=>onChange({...value,confirmed:e.target.checked})}/><span>Es una red de invitados destinada al público. Cualquiera que escanee la tarjeta podrá conocer el acceso. No usar la red interna del negocio.</span></label>
                <p className="text-[11px] leading-relaxed">El TAG dinámico abre una página de acceso (requiere internet). Desde ahí se obtiene también el QR para conexión directa, que se imprime aparte y no cambia si editas el TAG.</p>
            </div>;
            const TransferFields=({value,onChange,businessLocked})=>{
                const set=(key,val)=>onChange({...value,[key]:val,confirmed:false});
                return <div className="space-y-3" aria-label="Configurar transferencia bancaria">
                    {[[ 'business','Negocio','text',120],[ 'holder','Titular de la cuenta','text',120],[ 'rut','RUT del titular','text',14],[ 'bank','Banco','text',60]].map(([key,label,type,max])=><label key={key} className="block text-xs font-semibold">{label}<input aria-label={label} type={type} maxLength={max} readOnly={key==='business'&&businessLocked} className="glass-input w-full px-3 py-3 rounded-xl text-sm mt-1" autoComplete="off" value={value[key]||''} onChange={e=>set(key,e.target.value)}/></label>)}
                    <div className="space-y-2"><span className="text-xs font-semibold">Tipo de cuenta</span><div className="grid grid-cols-2 gap-2">{window.TocaquiDestinations.accountTypes.map(type=><button type="button" key={type} aria-pressed={value.accountType===type} onClick={()=>set('accountType',type)} className={'rounded-xl px-3 py-3 text-xs border '+(value.accountType===type?'border-blue-400 bg-blue-500/15 font-bold':'border-slate-500')}>{type}</button>)}</div></div>
                    <label className="block text-xs font-semibold">Número de cuenta<input aria-label="Número de cuenta" inputMode="numeric" maxLength={24} autoComplete="off" className="glass-input w-full px-3 py-3 rounded-xl text-sm mt-1" value={value.account||''} onChange={e=>set('account',e.target.value)}/></label>
                    <label className="block text-xs font-semibold">Correo para comprobantes (opcional)<input aria-label="Correo para comprobantes (opcional)" type="email" maxLength={120} autoComplete="off" className="glass-input w-full px-3 py-3 rounded-xl text-sm mt-1" value={value.email||''} onChange={e=>set('email',e.target.value)}/></label>
                    <label className="flex items-start gap-2 text-xs leading-relaxed"><input type="checkbox" checked={value.confirmed} onChange={e=>onChange({...value,confirmed:e.target.checked})}/><span>Confirmo que los datos corresponden al negocio y pueden mostrarse públicamente.</span></label>
                    <p role="status" className="text-[11px] leading-relaxed">{window.TocaquiDestinations.transferData(value)?'Formato correcto. Verifica la titularidad con el negocio.':'Completa los datos y el RUT válido antes de guardar.'}</p>
                </div>
            };
            const ActivityRows = ({entries,onSelect}) => <ul className="tq-activity-list">{entries.map(item=>{
                const info=activityInfo(item.event);return <li key={item.card.id+':'+item.index}><button type="button" className="tq-activity-row" onClick={()=>onSelect(item)}>
                    <span className={'tq-activity-symbol tq-activity-'+info.type} aria-hidden="true"><WorkshopGlyph name={info.type==='activation'?'check':info.type==='assignment'?'user':'arrow'} size={17}/></span>
                    <span className="tq-activity-copy"><strong>{info.title}</strong><small>{(item.card.serialNumber||item.card.trackingCode||item.card.id)} · {info.subtitle}</small></span>
                    <time dateTime={new Date(item.event.timestamp).toISOString()}>{activityDate(item.event.timestamp)}</time><span className="tq-activity-chevron" aria-hidden="true">›</span>
                </button></li>})}</ul>;
            const ActivityDialog = ({modal,entries,onClose,onHistory,onSelect,onOpenCard}) => {
                const ref=useRef(null),[page,setPage]=useState(0);
                useEffect(()=>{const el=ref.current;if(el&&!el.open)el.showModal();return()=>{if(el?.open)el.close()}},[]);
                const pages=Math.max(1,Math.ceil(entries.length/20)),safePage=Math.min(page,pages-1);
                const item=modal.item,info=item?activityInfo(item.event):null;
                return <dialog ref={ref} className="tq-activity-dialog" aria-label={item?'Detalle del cambio':'Historial de tarjetas'} onCancel={e=>{e.preventDefault();onClose()}}>
                    <header><div>{item&&modal.fromHistory&&<button className="tq-history-back" type="button" onClick={onHistory}>‹ Volver al historial</button>}<h2>{item?'Detalle del cambio':'Historial de tarjetas'}</h2><p>{item?(item.card.serialNumber||item.card.trackingCode||item.card.id):entries.length+' cambios registrados'}</p></div><button className="tq-dialog-close" type="button" aria-label="Cerrar" onClick={onClose}>×</button></header>
                    <div className="tq-activity-dialog-body">
                    {item?<><div className="tq-detail-title"><span className={'tq-activity-symbol tq-activity-'+info.type}><WorkshopGlyph name={info.type==='activation'?'check':'arrow'} size={17}/></span><div><h3>{info.title}</h3><p>{activityDate(item.event.timestamp)}</p></div></div>
                        {info.urlChange?<dl className="tq-change-detail"><div><dt>Destino anterior</dt><dd>{info.urlChange[1]}</dd></div><div><dt>Destino nuevo</dt><dd>{info.urlChange[2]}</dd></div></dl>:<p className="tq-full-detail">{info.description}</p>}
                        <button type="button" className="tq-history-primary" onClick={()=>onOpenCard(item.card)}>Ir a la tarjeta <span aria-hidden="true">›</span></button></>:
                        <><ActivityRows entries={entries.slice(safePage*20,safePage*20+20)} onSelect={onSelect}/>{pages>1&&<div className="tq-history-pagination"><button type="button" disabled={safePage===0} onClick={()=>setPage(safePage-1)}>Anterior</button><span>{safePage+1} de {pages}</span><button type="button" disabled={safePage>=pages-1} onClick={()=>setPage(safePage+1)}>Siguiente</button></div>}</>}
                    </div>
                </dialog>;
            };

const CustomFormatDialog=({records,ready,retry,save,onClose,onChoose})=>{
 const [name,setName]=useState(''),[width,setWidth]=useState('10'),[height,setHeight]=useState('18'),[radius,setRadius]=useState('3.2'),[faces,setFaces]=useState(1),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const lock=useRef(false);
 let id=null,g=null,validation='';
 try{id=TocaquiCustomFormats.encode({widthMm:Number(width)*10,heightMm:Number(height)*10,radiusMm:Number(radius),faces});g=TocaquiCustomFormats.layout(id)}catch(e){validation=e.message}
 const duplicate=records.find(f=>f.id===id);
 const submit=async e=>{e.preventDefault();if(lock.current||!ready||!id||!name.trim())return;
  lock.current=true;setBusy(true);setError('');
  try{const f=duplicate||await save(name.trim(),id);onChoose(f.id)}
  catch(e){setError(e.message||'No se pudo guardar el formato.');setBusy(false);lock.current=false}
 };
 return <TqTopDialog label="Formatos de fabricación" onClose={()=>{if(!lock.current)onClose()}}><section className="tq-format-editor">
  <header><div><p>STUDIO / FABRICACIÓN</p><h2>Formatos de fabricación</h2><small>Define el tamaño una vez. Reutilízalo con cualquier diseño.</small></div><button type="button" className="tq-dialog-close" aria-label="Cerrar formatos" disabled={busy} onClick={onClose}>×</button></header>
  {!!records.length&&<details className="tq-format-saved"><summary>Formatos guardados · {records.length}</summary>{records.map(f=><button key={f.id} type="button" disabled={busy} onClick={()=>onChoose(f.id)}><span><strong>{f.name}</strong><small>{TocaquiCustomFormats.label(f.id)} · {TocaquiCustomFormats.layout(f.id).count}/A4</small></span><i className="fa-solid fa-chevron-right"/></button>)}</details>}
  {!ready&&<div role="status" className="tq-format-warning">No se confirmó la biblioteca de formatos. <button type="button" onClick={retry}>Actualizar</button></div>}
  <form onSubmit={submit}>
   <label>Nombre del formato<input aria-label="Nombre del formato" required value={name} maxLength="80" placeholder="Ej. Letrero XL" onChange={e=>setName(e.target.value)}/></label>
   <div className="tq-format-fields"><label>Ancho (cm)<input aria-label="Ancho (cm)" type="number" min="4" max="28.7" step=".01" required value={width} onChange={e=>setWidth(e.target.value)}/></label><label>Alto (cm)<input aria-label="Alto (cm)" type="number" min="4" max="28.7" step=".01" required value={height} onChange={e=>setHeight(e.target.value)}/></label></div>
   <div className="tq-format-fields"><label>Radio de esquina (mm)<input aria-label="Radio de esquina (mm)" type="number" min="0" step=".1" required value={radius} onChange={e=>setRadius(e.target.value)}/></label><div><span>Caras de impresión</span><div className="tq-format-faces">{[1,2].map(n=><button type="button" key={n} aria-pressed={faces===n} onClick={()=>setFaces(n)}>{n===1?'Una':'Dos'}</button>)}</div></div></div>
   {g?<div className="tq-format-geometry"><svg viewBox={`0 0 ${g.w} ${g.h}`} role="img" aria-label="Distribución automática A4"><rect x="0" y="0" width={g.w} height={g.h} rx="2" fill="#e2e8f0"/>{g.rects.map((r,i)=><rect key={i} x={r.x} y={r.y} width={r.width} height={r.height} rx={r.rx} fill="#1e6078" stroke="#10334a" strokeWidth=".5"/>)}</svg><div><span>CAPACIDAD A4</span><strong>{g.count} <small>piezas</small></strong><p>{g.w>g.h?'Horizontal':'Vertical'} · márgenes 5 mm</p><p>Corte con {Number(radius)>0?'esquinas redondeadas':'esquinas rectas'}.</p></div></div>:<p className="tq-format-warning">{validation}</p>}
   {duplicate&&<p className="text-xs text-cyan-300">Ya guardado como {duplicate.name}. Se reutilizará el mismo formato.</p>}
   {error&&<p role="alert" className="tq-format-warning">{error}</p>}
   <button type="submit" className="studio-primary w-full" disabled={!ready||busy||!id||!name.trim()}>{busy?'Guardando…':'Guardar y usar formato'}</button>
  </form>
 </section></TqTopDialog>
};

const App = ({cloud}) => {
            const focusSnapshotRef = useRef(null);

            useEffect(() => {
                const isEditable = el => !!el && (
                    el.matches?.('input:not([type="checkbox"]):not([type="radio"]):not([type="file"]), textarea, select, [contenteditable="true"]')
                );
                const scopeOf = el => el?.closest?.('[role="dialog"], form, .tocaqui-operation-page, main') || document.body;
                const scopeHint = scope => {
                    if (!scope || scope === document.body) return 'body';
                    return (
                        scope.getAttribute?.('aria-label') ||
                        scope.querySelector?.('h1,h2,h3,[data-focus-scope-title]')?.textContent ||
                        scope.className ||
                        scope.tagName ||
                        ''
                    ).toString().trim().slice(0,120);
                };
                const snapshot = el => {
                    if (!isEditable(el)) return null;
                    const scope = scopeOf(el);
                    const fields = [...scope.querySelectorAll('input:not([type="checkbox"]):not([type="radio"]):not([type="file"]),textarea,select,[contenteditable="true"]')];
                    return {
                        id: el.id || '',
                        name: el.getAttribute('name') || '',
                        placeholder: el.getAttribute('placeholder') || '',
                        aria: el.getAttribute('aria-label') || '',
                        autocomplete: el.getAttribute('autocomplete') || '',
                        tag: el.tagName,
                        type: el.getAttribute('type') || '',
                        scopeHint: scopeHint(scope),
                        index: fields.indexOf(el),
                        selectionStart: typeof el.selectionStart === 'number' ? el.selectionStart : null,
                        selectionEnd: typeof el.selectionEnd === 'number' ? el.selectionEnd : null,
                        selectionDirection: el.selectionDirection || 'none'
                    };
                };
                const remember = event => {
                    const snap=snapshot(event.target);
                    if(snap) focusSnapshotRef.current=snap;
                };
                const clearOnNavigation = event => {
                    const target=event.target?.closest?.('button,a,[role="button"]');
                    if(target && !isEditable(event.target)) focusSnapshotRef.current=null;
                };

                document.addEventListener('focusin',remember,true);
                document.addEventListener('input',remember,true);
                document.addEventListener('keydown',remember,true);
                document.addEventListener('pointerdown',clearOnNavigation,true);
                return () => {
                    document.removeEventListener('focusin',remember,true);
                    document.removeEventListener('input',remember,true);
                    document.removeEventListener('keydown',remember,true);
                    document.removeEventListener('pointerdown',clearOnNavigation,true);
                };
            }, []);

            useLayoutEffect(() => {
                const snap=focusSnapshotRef.current;
                if(!snap) return;

                const current=document.activeElement;
                if(current && current !== document.body && current.matches?.('input,textarea,select,[contenteditable="true"]')) {
                    return;
                }

                const fields=[...document.querySelectorAll('input:not([type="checkbox"]):not([type="radio"]):not([type="file"]),textarea,select,[contenteditable="true"]')];
                if(!fields.length) return;

                const getScopeHint = el => {
                    const scope=el.closest?.('[role="dialog"], form, .tocaqui-operation-page, main') || document.body;
                    if(scope===document.body) return 'body';
                    return (
                        scope.getAttribute?.('aria-label') ||
                        scope.querySelector?.('h1,h2,h3,[data-focus-scope-title]')?.textContent ||
                        scope.className ||
                        scope.tagName ||
                        ''
                    ).toString().trim().slice(0,120);
                };

                let best=null,bestScore=-1;
                for(const el of fields){
                    let score=0;
                    if(snap.id && el.id===snap.id) score+=120;
                    if(snap.name && el.getAttribute('name')===snap.name) score+=70;
                    if(snap.aria && el.getAttribute('aria-label')===snap.aria) score+=55;
                    if(snap.placeholder && el.getAttribute('placeholder')===snap.placeholder) score+=50;
                    if(snap.autocomplete && el.getAttribute('autocomplete')===snap.autocomplete) score+=15;
                    if(el.tagName===snap.tag) score+=8;
                    if((el.getAttribute('type')||'')===snap.type) score+=8;
                    if(getScopeHint(el)===snap.scopeHint) score+=35;

                    const scope=el.closest?.('[role="dialog"], form, .tocaqui-operation-page, main') || document.body;
                    const scoped=[...scope.querySelectorAll('input:not([type="checkbox"]):not([type="radio"]):not([type="file"]),textarea,select,[contenteditable="true"]')];
                    if(scoped.indexOf(el)===snap.index) score+=25;

                    if(score>bestScore){bestScore=score;best=el;}
                }

                if(!best || bestScore<45) return;
                try{
                    best.focus({preventScroll:true});
                    if(typeof best.setSelectionRange==='function' && snap.selectionStart!==null){
                        const max=String(best.value ?? '').length;
                        const start=Math.min(snap.selectionStart,max);
                        const end=Math.min(snap.selectionEnd ?? start,max);
                        best.setSelectionRange(start,end,snap.selectionDirection);
                    }
                }catch(e){}
            });

            const [qrs, setQrs] = useState(() => {
                try {
                    const saved = localStorage.getItem('nfc_qrs_v6');
                    return saved ? JSON.parse(saved) : [];
                } catch (e) {
                    return [];
                }
            });

            const [clients, setClients] = useState(() => {
                try {
                    const saved = localStorage.getItem('nfc_clients_v6');
                    return saved ? JSON.parse(saved) : [];
                } catch (e) {
                    return [];
                }
            });

            const [templates, setTemplates] = useState(() => {
                try {
                    const saved = localStorage.getItem('nfc_templates_v6');
                    return saved ? JSON.parse(saved) : [];
                } catch (e) {
                    return [];
                }
            });

            const [customFormats,setCustomFormats]=useState([]);
            const [customFormatsReady,setCustomFormatsReady]=useState(false);
            const [formatDialog,setFormatDialog]=useState(null);
            const openFormatDialog=(onChoose)=>setFormatDialog({onChoose});
            const customFormatLabel=id=>{const f=customFormats.find(x=>x.id===id);return f?f.name+' · '+TocaquiCustomFormats.label(id):TocaquiCustomFormats.label(id);};
            const customFormatOptions=customFormats.filter(f=>TocaquiCustomFormats.parse(f.id)).map(f=>({id:f.id,title:f.name,desc:TocaquiCustomFormats.label(f.id)+' · '+TocaquiCustomFormats.layout(f.id).count+'/A4',icon:'fa-ruler-combined'}));
            const [masterPin, setMasterPin] = useState(() => {
                try {
                    return localStorage.getItem('nfc_master_pin_v6') || DEFAULT_PIN;
                } catch (e) {
                    return DEFAULT_PIN;
                }
            });

            const [googleApiKey, setGoogleApiKey] = useState(() => {
                try { return localStorage.getItem('google_places_api_key_v6') || ''; } catch { return ''; }
            });
            const [placesBackendStatus, setPlacesBackendStatus] = useState({configured:false,loading:true,updatedAt:null});

            const [driveConfig, setDriveConfig] = useState(() => {
                try {
                    const saved = localStorage.getItem('gdrive_config_v6');
                    return saved ? JSON.parse(saved) : { clientId: '', folderId: '', isConnected: false };
                } catch (e) {
                    return { clientId: '', folderId: '', isConnected: false };
                }
            });

            const [googleCloudConfig, setGoogleCloudConfig] = useState(() => {
                try {
                    const saved = localStorage.getItem('tocaqui_google_cloud_config_v1');
                    return saved ? JSON.parse(saved) : { projectId: '', oauthClientId: '', configured: false };
                } catch (e) {
                    return { projectId: '', oauthClientId: '', configured: false };
                }
            });
            const [googleCloudKeys, setGoogleCloudKeys] = useState([]);

            const [cloudDbConfig, setCloudDbConfig] = useState(() => {
                try {
                    const saved = localStorage.getItem('cloud_db_config_v6');
                    return saved ? JSON.parse(saved) : { endpointUrl: '', apiKey: '', isEnabled: false };
                } catch (e) {
                    return { endpointUrl: '', apiKey: '', isEnabled: false };
                }
            });

            // Navigation
            const [roleMode, setRoleMode] = useState('admin');
            const [adminTab, setAdminTab] = useState('dashboard');
            const [inventoryRoute, setInventoryRoute] = useState({ status:'all', activity:'all', search:'' });
            const [templateSearch, setTemplateSearch] = useState('');
            const [templatePreview,setTemplatePreview] = useState(null);
            const [templateSaving,setTemplateSaving] = useState(false);
            const templateSaveLock = useRef(false);
            const templatePreviewDialog = useRef(null);
            useEffect(()=>{
                if(templatePreview && templatePreviewDialog.current && !templatePreviewDialog.current.open) {
                    templatePreviewDialog.current.showModal();
                }
            },[templatePreview]);
            const [templateCategory, setTemplateCategory] = useState('all');
            const [templateGroup,setTemplateGroup] = useState('all');
            const [templateTheme,setTemplateTheme] = useState('all');
            const [templateOrder,setTemplateOrder] = useState('recent');
            const [templatePage,setTemplatePage] = useState(1);
            const [templateLastSavedId,setTemplateLastSavedId] = useState('');
            const [clientSaveBusy, setClientSaveBusy] = useState(false);
            const clientSaveLock = useRef(false);
            const openInventory = (status='all', activity='all', search='') => {
                setInventoryRoute({status,activity,search});
                setAdminTab('qrs');
            };
            const [selectedClientDetailId, setSelectedClientDetailId] = useState(null);
            const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

            useEffect(() => {
                let cancelled = false;
                const checkBuild = async () => {
                    try {
                        const response = await fetch(location.pathname + '?buildcheck=' + Date.now(), { cache:'no-store' });
                        const html = await response.text();
                        const match = html.match(/TOCAQUI_BUILD\s*=\s*['"]([^'"]+)['"]/);
                        if (!cancelled && match?.[1] && match[1] !== TOCAQUI_BUILD) {
                            const active=document.activeElement;
                            const editing=!!active && active!==document.body && (
                                active.matches?.('input,textarea,select,[contenteditable="true"]') ||
                                !!active.closest?.('[role="dialog"],form')
                            );
                            if(editing){
                                window.__tocaquiPendingBuild=match[1];
                                return;
                            }
                            location.replace(location.pathname + '?v=' + encodeURIComponent(match[1]));
                        }
                    } catch (e) {}
                };
                const first = setTimeout(checkBuild, 2500);
                const interval = setInterval(checkBuild, 300000);
                const applyPending=()=>{
                    const pending=window.__tocaquiPendingBuild;
                    if(!pending)return;
                    const active=document.activeElement;
                    const editing=!!active && active!==document.body && active.matches?.('input,textarea,select,[contenteditable="true"]');
                    if(!editing){
                        window.__tocaquiPendingBuild='';
                        location.replace(location.pathname + '?v=' + encodeURIComponent(pending));
                    }
                };
                document.addEventListener('focusout',applyPending,true);
                return () => { cancelled = true; clearTimeout(first); clearInterval(interval); document.removeEventListener('focusout',applyPending,true); };
            }, []);

            // Print & Studio Configuration State
            const [printConfig, setPrintConfig] = useState({
                templateType: (()=>{try{const saved=localStorage.getItem('tocaqui_print_format_v2');return ['pvc-horizontal','pvc-vertical','10x15','plaque-8x8','plaque-10x10','plaque-12x12','magnet-horizontal','magnet-square'].includes(saved)||TocaquiCustomFormats.parse(saved)?saved:'pvc-horizontal'}catch{return 'pvc-horizontal'}})(),
                selectedTemplateId: null,
                activeSide: 'front', // 'front' (Anverso) | 'back' (Reverso)
                theme: 'dark-neon',
                customFrontBg: '',
                customBackBg: '',
                qrSizePx: (()=>{try{const n=Number(localStorage.getItem('tocaqui_print_qr_default_size_v1'));return n>=35&&n<=130?n:65;}catch{return 65;}})(),
                qrPosY: 'center',
                qrPosX: 'center',
                qrBgStyle: 'white-box',
                idPosition: 'bottom-right',
                idFontSize: 'text-[7px]',
                idOpacity: 'opacity-60',
                signatureEnabled:false,
                signatureKinds:['web'],
                signatureSizes:{},
                signaturePositions:{},
                signatureValues:{web:'tocaqui.store',whatsapp:'',email:'',address:'',custom:''},
                signatureSide:'front'
            });

            const [selectedQrIdsForSheet, setSelectedQrIdsForSheet] = useState([]);
            const [batchFormatRequest,setBatchFormatRequest]=useState('');
            const [batchOpenRequest,setBatchOpenRequest]=useState('');
            const [batchOpenOrigin,setBatchOpenOrigin]=useState('print');
            useEffect(()=>{try{localStorage.setItem('tocaqui_print_format_v2',printConfig.templateType)}catch{}},[printConfig.templateType]);
            const [printComposition, setPrintComposition] = useState(() => {
                try { return JSON.parse(localStorage.getItem('tocaqui_print_composition_v1') || '[]'); } catch { return []; }
            });
            const [printMixCardId, setPrintMixCardId] = useState('');
            const [printMixTemplateId, setPrintMixTemplateId] = useState('');
            const [printMixQty, setPrintMixQty] = useState(1);
            const [printMixBatchId, setPrintMixBatchId] = useState('');
            const [printSelectionEntry,setPrintSelectionEntry]=useState(false);
            const [resetConfirmText, setResetConfirmText] = useState('');
            const [resetOpen, setResetOpen] = useState(false);
            const [resetBusy, setResetBusy] = useState(false);
            const [resetChoices, setResetChoices] = useState({cards:false,clients:false,templates:false,events:false,feedback:false});

            // Modals & Notifications
            const [activateModal, setActivateModal] = useState({ open: false, qr: null });
            const [activationResult, setActivationResult] = useState(null);
            const [individualQr, setIndividualQr] = useState(null);
            const [personalClaimCard,setPersonalClaimCard]=useState(null);
            const [individualQrImage, setIndividualQrImage] = useState('');
            const [individualQrProtectedId, setIndividualQrProtectedId] = useState('');
            const [individualQrProtectionError, setIndividualQrProtectionError] = useState('');
            useEffect(() => {
                if (!individualQr) { setIndividualQrImage(''); return; }
                let active = true;
                generateQRBase64(getBaseTagUrl(individualQr.trackingCode), 720).then(img => {
                    if (active) setIndividualQrImage(img);
                });
                return () => { active = false; };
            }, [individualQr?.trackingCode]);
            const downloadIndividualQr = async () => {
                if (!individualQr || !individualQrImage) return;
                try {
                    await markCardsExposed([individualQr.id],'download');
                    const response = await fetch(individualQrImage);
                    const blob = await response.blob();
                    const objectUrl = URL.createObjectURL(blob);
                    const anchor = document.createElement('a');
                    anchor.href = objectUrl;
                    anchor.download = individualQr.trackingCode + '-QR.png';
                    document.body.appendChild(anchor);
                    anchor.click();
                    anchor.remove();
                    setTimeout(() => URL.revokeObjectURL(objectUrl), 2000);
                } catch (error) { showToast('No se pudo descargar el QR.', 'error'); }
            };
            const shareIndividualQr = async () => {
                if (!individualQr) return;
                if(individualQrProtectedId!==individualQr.id){showToast('Espera a que el QR esté preparado.','warning');return;}
                const url = getBaseTagUrl(individualQr.trackingCode);
                try {
                    if (navigator.share) {
                        if (individualQrImage && navigator.canShare) {
                            const encoded=individualQrImage.match(/^data:image\/png;base64,(.+)$/);
                            if(!encoded)throw new Error('No se pudo preparar la imagen del QR.');
                            const bytes=Uint8Array.from(atob(encoded[1]),c=>c.charCodeAt(0));
                            const blob = new Blob([bytes],{type:'image/png'});
                            const file = new File([blob], individualQr.trackingCode + '-QR.png', {type:'image/png'});
                            if (navigator.canShare({files:[file]})) {
                                await navigator.share({title:individualQr.trackingCode,files:[file]});
                                return;
                            }
                        }
                        await navigator.share({title:individualQr.trackingCode,url});
                    } else {
                        await navigator.clipboard.writeText(url);
                        showToast('Enlace QR copiado.', 'success');
                    }
                } catch(error) {
                    if(error?.name !== 'AbortError') showToast('No se pudo compartir el QR.', 'error');
                }
            };

            const [scanSimModal, setScanSimModal] = useState({ open: false, mode:'choose', code: '', reviewGateStep: 'stars', selectedStars: 0 });
            const [confirmModal, setConfirmModal] = useState({ open: false, title: '', message: '', onConfirm: null });
            const [templateModal, setTemplateModal] = useState({ open: false, isEditing: false, data: null });
            const [templateDraft, setTemplateDraft] = useState({ name:'', category:'pvc-horizontal', frontBg:'', backBg:'', frontName:'', backName:'' });
            const [templateImageBusy, setTemplateImageBusy] = useState({ front:false, back:false });
            const [toast, setToast] = useState({ show: false, msg: '', type: 'info' });
            useEffect(() => { try { void masterPin; } catch (e){} }, [masterPin]);
            useEffect(() => { try { localStorage.setItem('gdrive_config_v6', JSON.stringify(driveConfig)); } catch (e){} }, [driveConfig]);
            useEffect(() => { try { localStorage.setItem('tocaqui_google_cloud_config_v1', JSON.stringify(googleCloudConfig)); } catch (e){} }, [googleCloudConfig]);
            useEffect(() => { try { localStorage.setItem('cloud_db_config_v6', JSON.stringify(cloudDbConfig)); } catch (e){} }, [cloudDbConfig]);

            useEffect(()=>{try{localStorage.setItem('nfc_qrs_v6',JSON.stringify(qrs))}catch(e){}},[qrs]);
useEffect(()=>{try{localStorage.setItem('nfc_clients_v6',JSON.stringify(clients))}catch(e){}},[clients]);
useEffect(()=>{try{localStorage.setItem('nfc_templates_v6',JSON.stringify(templates))}catch(e){}},[templates]);
useEffect(()=>{try{localStorage.setItem('tocaqui_print_composition_v1',JSON.stringify(printComposition))}catch(e){}},[printComposition]);
const [pairCodeLogin,setPairCodeLogin]=useState(()=>new URLSearchParams(location.search).get('vincular')||'');
const [pairingBusyLogin,setPairingBusyLogin]=useState(false);
const [loginEmail,setLoginEmail]=useState('');
const [loginPassword,setLoginPassword]=useState('');
const [showLoginPassword,setShowLoginPassword]=useState(false);
const [loginBusy,setLoginBusy]=useState(false);
const [resumeChecking,setResumeChecking]=useState(()=>{
 try{return !sessionStorage.getItem('tocaqui_workshop_session') && /^[a-f0-9]{64}$/.test(localStorage.getItem('tocaqui_device_credential_v1')||'');}catch{return false;}
});
const [authRevision,setAuthRevision]=useState(0);
const [workshopSession,setWorkshopSession]=useState(()=>sessionStorage.getItem('tocaqui_workshop_session')||'');
const [cloudReady,setCloudReady]=useState(false);
useEffect(()=>{if(!workshopSession||!cloudReady)window.TocaquiPrintReadiness?.clearPrintSnapshot()},[workshopSession,cloudReady]);
const workshopApi=async(payload,accessToken)=>{
 const res=await fetch('https://nasdgjalsfxnwymqicio.supabase.co/functions/v1/tocaqui-private-workshop',{method:'POST',headers:{'Content-Type':'application/json','apikey':'sb_publishable_b2pGQWqC4OtByq_l8r86oA_ZxLWZty3',...(accessToken?{'Authorization':'Bearer '+accessToken}:{})},body:JSON.stringify(payload)});
 const json=await res.json();if(!res.ok||!json.ok){const err=new Error(json.error||'Acceso rechazado');err.status=res.status;throw err;}return json;
};
const markCardsExposed=async(cardIds,reason)=>{
 const ids=[...new Set(cardIds)];
 if(!workshopSession||!ids.length||ids.some(id=>!id))throw new Error('No se identificaron las tarjetas para proteger.');
 const result=await workshopApi({action:'markCardsExposed',session:workshopSession,cardIds:ids,reason,requestId:crypto.randomUUID()});
 if(result.count!==ids.length)throw new Error('No se confirmó la protección de todas las tarjetas.');
};
useEffect(()=>{
 setIndividualQrProtectedId('');
 setIndividualQrProtectionError('');
 if(!individualQr?.id)return;
 let live=true;
 markCardsExposed([individualQr.id],'share').then(()=>{if(live)setIndividualQrProtectedId(individualQr.id);}).catch(error=>{if(live){setIndividualQrProtectionError(error.message||'Error de conexión');showToast('No se pudo preparar el QR.','error');}});
 return ()=>{live=false;};
},[individualQr?.id,workshopSession]);
useEffect(()=>{
 if(!cloudReady||!workshopSession)return;
 let live=true;
 (async()=>{
  try{
   const legacy=String(googleApiKey||localStorage.getItem('google_places_api_key_v6')||'').trim();
   if(/^AIza[0-9A-Za-z_-]{20,}$/.test(legacy)){
    await workshopApi({action:'googlePlacesStoreKey',session:workshopSession,key:legacy});
    try{localStorage.removeItem('google_places_api_key_v6')}catch{}
    if(live)setGoogleApiKey('');
   }
   const localProject=String(googleCloudConfig.projectId||'').trim();
   const localOauth=String(googleCloudConfig.oauthClientId||'').trim();
   if(localProject&&localOauth){
    try{await workshopApi({action:'googleCloudConfigSet',session:workshopSession,projectId:localProject,oauthClientId:localOauth})}catch{}
   }
   const status=await workshopApi({action:'googlePlacesStatus',session:workshopSession});
   if(!live)return;
   setPlacesBackendStatus({configured:!!status.configured,loading:false,updatedAt:status.updatedAt||null});
   if(status.cloud?.configured){
    setGoogleCloudConfig(prev=>({...prev,projectId:status.cloud.projectId,oauthClientId:status.cloud.oauthClientId,configured:true}));
   }
  }catch(e){
   if(live)setPlacesBackendStatus({configured:false,loading:false,updatedAt:null,error:e.message||String(e)});
  }
 })();
 return()=>{live=false};
},[cloudReady,workshopSession,authRevision]);
const openRecognizedDeviceSession=async(credential)=>{
 const result=await workshopApi({action:'resume',credential});
 sessionStorage.setItem('tocaqui_workshop_session',result.session);
 setWorkshopSession(result.session);
 setAuthRevision(v=>v+1);
 setCloudError('');
 return result;
};
const pairWorkshopDevice=async()=>{
 setPairingBusyLogin(true);setCloudError('');
 try{
 const res=await fetch('https://nasdgjalsfxnwymqicio.supabase.co/functions/v1/tocaqui-device-activation',{method:'POST',headers:{'Content-Type':'application/json','apikey':'sb_publishable_b2pGQWqC4OtByq_l8r86oA_ZxLWZty3'},body:JSON.stringify({action:'pair',code:pairCodeLogin.trim().toLowerCase(),label:/iPhone|iPad/i.test(navigator.userAgent)?'iPhone TOCAQUI':'Computador TOCAQUI'})});
 const result=await res.json();if(!res.ok||!result.ok)throw new Error(result.error||'No se pudo vincular');
 localStorage.setItem('tocaqui_device_credential_v1',result.credential);setPairCodeLogin('');
 const pairedUrl=new URL(location.href);pairedUrl.searchParams.delete('vincular');
 history.replaceState(null,'',pairedUrl.pathname+pairedUrl.search+pairedUrl.hash);
 await openRecognizedDeviceSession(result.credential);
 }catch(e){setCloudError(e.message)}finally{setPairingBusyLogin(false)}
};
useEffect(()=>{
 if(workshopSession)return;
 const credential=localStorage.getItem('tocaqui_device_credential_v1')||'';
 if(!/^[a-f0-9]{64}$/.test(credential))return;
 let live=true;setResumeChecking(true);
 (async()=>{try{
   const result=await workshopApi({action:'resume',credential});
   if(!live)return;
   sessionStorage.setItem('tocaqui_workshop_session',result.session);
   setResumeChecking(false);setWorkshopSession(result.session);setAuthRevision(v=>v+1);setCloudError('');
 }catch(err){
   if(live){
     if(/revocado|no autorizado/i.test(err.message||''))localStorage.removeItem('tocaqui_device_credential_v1');
     setCloudError('Ingresa con tu cuenta para continuar.');
   }
 }finally{if(live)setResumeChecking(false)}})();
 return()=>{live=false};
},[workshopSession]);
const signInAdmin=async(e)=>{
 e.preventDefault();if(loginBusy||resumeChecking||pairingBusyLogin)return;
 setLoginBusy(true);setCloudError('');
 try{
  const authResponse=await fetch('https://nasdgjalsfxnwymqicio.supabase.co/auth/v1/token?grant_type=password',{
   method:'POST',headers:{'Content-Type':'application/json','apikey':'sb_publishable_b2pGQWqC4OtByq_l8r86oA_ZxLWZty3'},
   body:JSON.stringify({email:loginEmail.trim(),password:loginPassword})
  });
  const authResult=await authResponse.json();
  if(!authResponse.ok||!authResult.access_token)throw new Error(authResponse.status===429?'Demasiados intentos. Espera un momento y vuelve a intentar.':authResponse.status>=500?'Servicio de acceso temporalmente no disponible. Intenta nuevamente.':'Correo o contraseña incorrectos.');
  const result=await workshopApi({action:'accountLogin',label:/iPhone|iPad/i.test(navigator.userAgent)?'iPhone TOCAQUI':'Taller TOCAQUI'},authResult.access_token);
  if(!/^[a-f0-9]{64}$/.test(result.credential||'')||!/^[a-f0-9]{64}$/.test(result.session||''))throw new Error('No se pudo abrir la sesión. Intenta nuevamente.');
  localStorage.setItem('tocaqui_device_credential_v1',result.credential);
  sessionStorage.setItem('tocaqui_workshop_session',result.session);
  setLoginPassword('');setShowLoginPassword(false);setWorkshopSession(result.session);setAuthRevision(v=>v+1);
 }catch(err){setCloudError(err instanceof TypeError?'No se pudo conectar. Revisa tu conexión e intenta nuevamente.':err.message||'No se pudo iniciar sesión.');}finally{setLoginBusy(false)}
};
const [serverAnalytics,setServerAnalytics]=useState({scans:null,activations:null,perCard:{},perClient:{},perBusiness:{},updatedAt:null});
const getCardScans=(qr)=>Number(serverAnalytics.perCard?.[qr?.id]||0);
const getClientScans=(clientId)=>Number(serverAnalytics.perClient?.[clientId]||0);
useEffect(()=>{
  if(!cloudReady || !workshopSession)return;
  let alive=true;
  const load=async()=>{
    try{
      const result=await workshopApi({action:'analytics',session:workshopSession});
      if(alive)setServerAnalytics({
        scans:Number(result.totalScans||0),
        activations:Number(result.totalActivations||0),
        perCard:result.perCard||{},
        perClient:result.perClient||{},
        perBusiness:result.perBusiness||{},dailyScans:result.dailyScans||null,
        updatedAt:result.updatedAt||null
      });
    }catch(e){
      if(alive)setServerAnalytics(prev=>({...prev,scans:null,activations:null}));
    }
  };
  load();
  const interval=setInterval(load,30000);
  const onFocus=()=>load();
  window.addEventListener('focus',onFocus);
  return()=>{alive=false;clearInterval(interval);window.removeEventListener('focus',onFocus)};
},[cloudReady,workshopSession]);
const [cloudError,setCloudError]=useState('');
const saveCustomFormat=async(name,id)=>{
 if(!workshopSession||!cloudReady||!customFormatsReady)throw Error('No se pudo confirmar la biblioteca de formatos. Actualiza el taller.');
 const result=await workshopApi({action:'savePrintFormat',session:workshopSession,id,name});
 if(result.format?.id!==id||typeof result.format.name!=='string')throw Error('El servidor no confirmó el formato.');
 setCustomFormats(prev=>[...prev.filter(f=>f.id!==id),result.format]);
 return result.format;
};
const [templatesReady,setTemplatesReady]=useState(()=>templates.length>0);
const [templatesRefreshing,setTemplatesRefreshing]=useState(false);
const [templateError,setTemplateError]=useState('');
const [loadRetry,setLoadRetry]=useState(0);
const [templateRetry,setTemplateRetry]=useState(0);
const last=React.useRef({qrs:[],clients:[],templates:[]});
const initialized=React.useRef(false);
useEffect(()=>{let live=true;initialized.current=false;setCloudReady(false);setTemplateError('');
 const hasCachedTemplates=templates.length>0;
 setTemplatesReady(hasCachedTemplates);setTemplatesRefreshing(!!workshopSession);setCustomFormats([]);setCustomFormatsReady(false);
 if(!workshopSession){setTemplatesRefreshing(false);return;}
 (async()=>{try{
 const result=await workshopApi({action:'listCore',session:workshopSession});if(!live)return;
 last.current={qrs:result.cards,clients:result.clients,templates:hasCachedTemplates?templates:[]};
 setQrs(result.cards);setClients(result.clients);initialized.current=true;setCloudReady(true);setCloudError('');
 }catch(e){if(live){setTemplatesRefreshing(false);setCloudError(e.message);if(e.status===401){sessionStorage.removeItem('tocaqui_workshop_session');setWorkshopSession('');}}}})();
 return()=>{live=false};
},[workshopSession,authRevision,loadRetry]);
useEffect(()=>{
 if(!cloudReady||!workshopSession)return;
 let live=true;const hasCachedTemplates=templates.length>0;
 setTemplatesRefreshing(true);setTemplateError('');
 (async()=>{try{
 const full=await workshopApi({action:'listTemplates',session:workshopSession});if(!live)return;
 if(!Array.isArray(full.templates))throw new Error('La biblioteca no devolvió una lista válida.');
 const nextTemplates=full.templates;
 if(Array.isArray(full.formats)){setCustomFormats(full.formats.filter(f=>TocaquiCustomFormats.parse(f.id)&&typeof f.name==='string'));setCustomFormatsReady(true);}
 else setCustomFormatsReady(false);
 last.current={...last.current,templates:nextTemplates};
 setTemplates(nextTemplates);setTemplatesReady(true);setTemplatesRefreshing(false);
 }catch(err){if(!live)return;setTemplatesRefreshing(false);
 if(hasCachedTemplates){setTemplatesReady(true);setTemplateError('No se pudo actualizar la biblioteca; se mantiene la copia guardada.');}
 else {setTemplatesReady(false);setTemplateError(err.message||'No se pudieron cargar las plantillas.');}
 }})();return()=>{live=false};
},[cloudReady,workshopSession,templateRetry]);
useEffect(()=>{
 if(!cloudReady || !workshopSession)return;
 let alive=true;
 let lastRun=Date.now();
 const refreshCore=async(force=false)=>{
   const now=Date.now();
   if((!force&&now-lastRun<900) || !alive)return;
   const active=document.activeElement;
   if(!force && active && ['INPUT','TEXTAREA','SELECT'].includes(active.tagName)) return;
   lastRun=now;
   try{
     const result=await workshopApi({action:'listCore',session:workshopSession});
     if(!alive)return;
     last.current={...last.current,qrs:result.cards||[],clients:result.clients||[]};
     setQrs(result.cards||[]);
     setClients(result.clients||[]);
   }catch(e){}
 };
 const onFocus=()=>refreshCore();
 const onVisibility=()=>{if(document.visibilityState==='visible')refreshCore();};
 const onStorage=e=>{if(e.key==='tocaqui_core_signal_v1')refreshCore(true);};
 let channel=null;
 try{channel=new BroadcastChannel('tocaqui-sync-v1');channel.onmessage=()=>refreshCore(true);}catch(e){}
 window.addEventListener('focus',onFocus);
 window.addEventListener('storage',onStorage);
 document.addEventListener('visibilitychange',onVisibility);
 return()=>{alive=false;window.removeEventListener('focus',onFocus);window.removeEventListener('storage',onStorage);document.removeEventListener('visibilitychange',onVisibility);try{channel&&channel.close()}catch(e){}};
},[cloudReady,workshopSession]);
const queue=React.useRef(Promise.resolve());
const cardSyncGeneration=React.useRef(0);
const cardPatch=(previous,next)=>{
 const immutable=new Set(['id','trackingCode','serialNumber','batchId','batchName','canonicalUrl']);
 const patch={};
 for(const key of new Set([...Object.keys(previous),...Object.keys(next)])){
  if(JSON.stringify(previous[key])===JSON.stringify(next[key]))continue;
  if(immutable.has(key))throw new Error('No se puede modificar la identidad de la tarjeta.');
  patch[key]=Object.prototype.hasOwnProperty.call(next,key)?next[key]:null;
 }
 return patch;
};
const reloadCardsAfterConflict=async()=>{
 cardSyncGeneration.current++;
 const result=await workshopApi({action:'listCore',session:workshopSession});
 if(!Array.isArray(result.cards))throw new Error('No se pudo actualizar la lista de tarjetas.');
 last.current={...last.current,qrs:result.cards};setQrs(result.cards);
};
const sync=(name,table,items)=>{if(!cloudReady||!initialized.current||(name==='templates'&&!templatesReady))return;
 const prev=last.current[name];if(JSON.stringify(prev)===JSON.stringify(items))return;
 const generation=cardSyncGeneration.current;
 last.current={...last.current,[name]:items};
 queue.current=queue.current.then(async()=>{
 const kind=name==='qrs'?'cards':name;
 const changed=items.filter(x=>!prev.some(p=>p.id===x.id&&JSON.stringify(p)===JSON.stringify(x)));
 const deleted=prev.filter(x=>!items.some(y=>y.id===x.id)).map(x=>x.id);
 if(kind==='cards'){
  if(generation!==cardSyncGeneration.current)return;
  if(deleted.length||changed.some(card=>!prev.some(old=>old.id===card.id)))throw new Error('La creación y eliminación de tarjetas requieren una operación autorizada.');
  for(const card of changed){
   if(generation!==cardSyncGeneration.current)return;
   const expected=prev.find(old=>old.id===card.id), patch=cardPatch(expected,card);
   if(Object.keys(patch).length)await workshopApi({action:'patchCard',session:workshopSession,cardId:card.id,expected,patch});
  }
 }else{
  if(changed.length)await workshopApi({action:'save',session:workshopSession,kind,items:changed});
  if(deleted.length)await workshopApi({action:'delete',session:workshopSession,kind,ids:deleted});
 }
 }).catch(async e=>{
  if(name==='qrs'){try{await reloadCardsAfterConflict();}catch(reloadError){setCloudError('Error al recuperar tarjetas: '+reloadError.message);return;}}
  setCloudError('Error guardando: '+e.message);
 });
};
useEffect(()=>sync('qrs','tocaqui_admin_qr_cards',qrs),[qrs,cloudReady]);
useEffect(()=>sync('clients','tocaqui_admin_qr_clients',clients),[clients,cloudReady]);
useEffect(()=>sync('templates','tocaqui_admin_qr_templates',templates),[templates,cloudReady,templatesReady]);

const resetTestInventory = async () => {
                const choices=Object.keys(resetChoices).filter(key=>resetChoices[key]);
                if (resetConfirmText !== 'REINICIAR TOCAQUI' || resetBusy || !choices.length) return;
                setResetBusy(true);
                try {
                    if (!cloudReady || !workshopSession || !templatesReady) throw new Error('Espera a que termine la carga y verifica tu sesión.');
                    await queue.current;
                    const result=await workshopApi({action:'selectiveReset',session:workshopSession,choices});
                    if(!result?.ok) throw new Error(result?.error||'El servidor no confirmó el reinicio.');
                    const verify=await workshopApi({action:'list',session:workshopSession});
                    if((resetChoices.cards&&verify.cards?.length)||(resetChoices.clients&&verify.clients?.length)||(resetChoices.templates&&verify.templates?.length)) throw new Error('La verificación encontró datos que debían eliminarse.');
                    last.current={qrs:verify.cards,clients:verify.clients,templates:verify.templates};
                    setQrs(verify.cards);setClients(verify.clients);setTemplates(verify.templates);
                    if(resetChoices.cards){setSelectedQrIdsForSheet([]);setPrintComposition([]);setPrintMixCardId('');localStorage.removeItem('tocaqui_print_composition_v1');}
                    if(resetChoices.templates){setPrintComposition([]);setPrintMixTemplateId('');setTemplateDraft({ name:'', category:'pvc-horizontal', frontBg:'', backBg:'', frontName:'', backName:'' });setTemplateModal({open:false,isEditing:false,data:null});setPrintConfig(prev=>({...prev,selectedTemplateId:null,customFrontBg:'',customBackBg:'',theme:'dark-neon'}));localStorage.removeItem('tocaqui_print_composition_v1');}
                    if(resetChoices.events||resetChoices.cards){const a=await workshopApi({action:'analytics',session:workshopSession});setServerAnalytics({scans:Number(a.totalScans||0),activations:Number(a.totalActivations||0),perCard:a.perCard||{},perClient:a.perClient||{},perBusiness:a.perBusiness||{},dailyScans:a.dailyScans||null,updatedAt:new Date().toISOString()});}
                    setResetOpen(false);setResetConfirmText('');setResetChoices({cards:false,clients:false,templates:false,events:false,feedback:false});
                    showToast('Se eliminaron las categorías seleccionadas.','success');
                } catch(err) {setCloudError('Reinicio incompleto: '+err.message);showToast('Revisa el resultado del reinicio: '+err.message,'error');}
                finally {setResetBusy(false);}
            };
                        const showToast = (msg, type = 'info') => {
                setToast({ show: true, msg, type });
                setTimeout(() => setToast({ show: false, msg: '', type: 'info' }), 3500);
            };

            // Remember the scanned card during authorization in this browser, including another tab.
            useEffect(() => {
                const code=new URL(window.location.href).searchParams.get('activar');
                if(code && /^TAG-[A-Z0-9]{5,32}$/.test(code)) {
                    try { localStorage.setItem('tocaqui_pending_activation_v1',JSON.stringify({code,expires:Date.now()+15*60*1000})); } catch {}
                }
            }, []);
            useEffect(() => {
                if (!cloudReady || !workshopSession || !initialized.current) return;
                const url = new URL(window.location.href);
                let code = url.searchParams.get('activar');
                if(!code){
                    try {
                        const pending=JSON.parse(localStorage.getItem('tocaqui_pending_activation_v1') || 'null');
                        if(pending && Number.isFinite(pending.expires) && pending.expires>Date.now()) code=pending.code;
                    } catch {}
                }
                if (!code || !/^TAG-[A-Z0-9]{5,32}$/.test(code)) {
                    try { localStorage.removeItem('tocaqui_pending_activation_v1'); } catch {}
                    return;
                }
                const card = qrs.find(q => q.trackingCode === code || q.id === code);
                try { localStorage.removeItem('tocaqui_pending_activation_v1'); } catch {}
                url.searchParams.delete('activar');
                window.history.replaceState(null, '', url.pathname + url.search + url.hash);
                if (!card) { showToast('La tarjeta no está en el inventario de este equipo.', 'warning'); return; }
                setRoleMode('admin');
                setActivateModal({open:true,qr:card});
            }, [cloudReady, workshopSession, qrs]);

            // El número visible se asigna en Supabase; el TAG original permanece como destino QR/NFC.
            const cardNumber = card => card.serialNumber || card.trackingCode || card.id;
            const cardUpdateInFlight=React.useRef(new Set());
            const updateQR = async (id, fields) => {
                if(!cloudReady || !initialized.current){showToast('Inicia sesión para administrar tarjetas.','error');return;}
                if(cardUpdateInFlight.current.has(id))return;
                cardUpdateInFlight.current.add(id);
                await queue.current;
                const item=(last.current.qrs||[]).find(q=>q.id===id);if(!item){cardUpdateInFlight.current.delete(id);return;}
                const history=[...(item.history||[])];
                if(fields.dynamicUrl && fields.dynamicUrl!==item.dynamicUrl)history.push({timestamp:Date.now(),type:'update',description:'Destino actualizado'});
                if(fields.clientId && fields.clientId!==item.clientId)history.push({timestamp:Date.now(),type:'assignment',description:'Cliente asignado'});
                const updated={...item,...fields,history,updatedAt:Date.now()};
                try{
                    const result=await workshopApi({action:'patchCard',session:workshopSession,cardId:id,expected:item,patch:cardPatch(item,updated)});
                    if(!result.card||result.card.id!==id)throw new Error('No se confirmó la tarjeta.');
                    last.current={...last.current,qrs:(last.current.qrs||[]).map(q=>q.id===id?result.card:q)};
                    setQrs(previous=>previous.map(q=>q.id===id?result.card:q));
                    try{localStorage.setItem('tocaqui_core_signal_v1',String(Date.now()));const bc=new BroadcastChannel('tocaqui-sync-v1');bc.postMessage({type:'card',id});bc.close()}catch(e){}
                    showToast('Tarjeta guardada.','success');
                }catch(error){
                    try{await reloadCardsAfterConflict();}catch{}
                    setCloudError('Error al guardar tarjeta: '+(error?.message||error));
                    showToast('No se pudo confirmar el cambio; revisa los datos actualizados.','error');
                }finally{cardUpdateInFlight.current.delete(id);}
            };

            const releaseInFlight=React.useRef(false);
            const requestReleaseCard = (card) => {
                if(!card || card.status!=='active') return;
                setConfirmModal({
                    open:true,
                    title:'Liberar tarjeta '+(card.serialNumber||card.trackingCode),
                    message:'El QR dejará de abrir el destino actual y la tarjeta quedará por activar. Se conservarán su código, lote, QR/NFC, diseño e historial de lecturas. El cliente no se eliminará.',
                    onConfirm: async () => {
                        if(releaseInFlight.current)return;
                        releaseInFlight.current=true;
                        setConfirmModal({open:false,title:'',message:'',onConfirm:null});
                        try{
                            if(!cloudReady || !workshopSession || !initialized.current) throw new Error('Se requiere una sesión autorizada.');
                            const current=(last.current.qrs||[]).find(item=>item.id===card.id);
                            if(!current||current.status!=='active')throw new Error('La tarjeta cambió; actualiza la lista.');
                            const updated=makeReleasedCard(current,Date.now());
                            const result=await workshopApi({action:'patchCard',session:workshopSession,cardId:current.id,expected:current,patch:cardPatch(current,updated)});
                            const verified=result.card;
                            if(!verified || verified.status!=='pending' || verified.dynamicUrl || verified.clientId || verified.businessName || verified.placeId || verified.trackingCode!==current.trackingCode) throw new Error('No se pudo confirmar el estado final. Actualiza la lista antes de reintentar.');
                            cardSyncGeneration.current++;
                            last.current={...last.current,qrs:(last.current.qrs||[]).map(item=>item.id===verified.id?verified:item)};
                            setQrs(prev=>prev.map(item=>item.id===verified.id?verified:item));
                            try{sessionStorage.removeItem('tocaqui_activation_draft_v1:'+verified.id);}catch{}
                            showToast('Tarjeta liberada. Ya puedes asignarla nuevamente.','success');
                        }catch(error){showToast('No se confirmó la liberación: '+(error.message||error),'error');}
                        finally{releaseInFlight.current=false;}
                    }
                });
            };

            const requestResetCardScans = (card) => {
                if(!card) return;
                const currentScans=getCardScans(card);
                setConfirmModal({
                    open:true,
                    title:'Reiniciar escaneos · '+cardNumber(card),
                    message:'Se reiniciará únicamente el contador de escaneos de esta tarjeta ('+currentScans+'). La activación, negocio, cliente, diseño, TAG, QR/NFC y destino se conservarán.',
                    onConfirm: async () => {
                        setConfirmModal({open:false,title:'',message:'',onConfirm:null});
                        try{
                            if(!workshopSession) throw new Error('Se requiere una sesión autorizada.');
                            const result=await workshopApi({action:'resetCardScans',session:workshopSession,cardId:card.id});
                            setServerAnalytics(prev=>({...prev,scans:prev.scans==null?null:Math.max(0,prev.scans-Number(result.removed||0)),perCard:{...prev.perCard,[card.id]:0}}));
                            workshopApi({action:'analytics',session:workshopSession}).then(analytics=>setServerAnalytics({scans:Number(analytics.totalScans||0),activations:Number(analytics.totalActivations||0),perCard:analytics.perCard||{},perClient:analytics.perClient||{},perBusiness:analytics.perBusiness||{},dailyScans:analytics.dailyScans||null,updatedAt:analytics.updatedAt||null})).catch(()=>{});
                            showToast('Escaneos reiniciados: '+Number(result.removed||0)+' lectura(s) eliminada(s).','success');
                        }catch(error){
                            showToast('No se pudieron reiniciar los escaneos: '+(error.message||error),'error');
                        }
                    }
                });
            };

            const addClient = async (clientData) => {
                if (!cloudReady || !initialized.current || !workshopSession || clientSaveLock.current) return false;
                clientSaveLock.current = true;
                setClientSaveBusy(true);
                try {
                    const newClient = {
                        ...clientData,
                        id:'CLI-' + crypto.randomUUID().toUpperCase(),
                        createdAt:Date.now()
                    };
                    await workshopApi({action:'save',session:workshopSession,kind:'clients',items:[newClient]});
                    const verified = await workshopApi({action:'listCore',session:workshopSession});
                    const saved = verified.clients?.find(item=>item.id===newClient.id);
                    if (!saved) throw new Error('El servidor no devolvió el registro.');
                    const confirmed = [...last.current.clients.filter(item=>item.id!==saved.id), saved];
                    last.current = {...last.current,clients:confirmed};
                    setClients(confirmed);
                    showToast('Cliente registrado: '+saved.name,'success');
                    return true;
                } catch (error) {
                    showToast('No se confirmó el registro: '+error.message,'error');
                    return false;
                } finally {
                    clientSaveLock.current=false;
                    setClientSaveBusy(false);
                }
            };

            const exportForNFCTools = () => {
                let csv = "ID,TrackingCode,URL_Enlace_NFC,Estado,Cliente\n";
                qrs.forEach(q => {
                    const client = clients.find(c => c.id === q.clientId);
                    const clientName = client ? `"${client.name} - ${client.company}"` : "Sin Asignar";
                    csv += `${q.id},${q.trackingCode},${getNfcTagUrl(q.trackingCode)},${q.status},${clientName}\n`;
                });
                const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                const link = document.createElement("a");
                link.href = URL.createObjectURL(blob);
                link.download = `Export_NFC_Tools_${new Date().toISOString().slice(0,10)}.csv`;
                link.click();
                showToast("CSV descargado para NFC Tools (iOS).", "success");
            };

            const writeWebNFC = async (trackingCode) => {
                if ('NDEFReader' in window) {
                    try {
                        const ndef = new NDEFReader();
                        await ndef.write({
                            records: [{ recordType: "url", data: getNfcTagUrl(trackingCode) }]
                        });
                        showToast("¡Tarjeta NFC grabada con éxito!", "success");
                    } catch (error) {
                        showToast("Error al grabar NFC: " + error.message, "warning");
                    }
                } else {
                    showToast("Web NFC no disponible en este navegador/dispositivo. Usa NFC Tools en iOS.", "info");
                }
            };

            const BackToDashboardButton = ({ label = 'Volver al Panel Principal', targetTab = 'dashboard' }) => (
                <button
                    onClick={() => {
                        setAdminTab(targetTab);
                        if (targetTab !== 'client-detail') setSelectedClientDetailId(null);
                    }}
                    className="studio-back inline-flex items-center gap-2 text-xs font-semibold group"
                >
                    <i className="fa-solid fa-arrow-left text-blue-400 group-hover:-translate-x-0.5 transition-transform"></i>
                    <span>{label}</span>
                </button>
            );

            const openActivatorApp = async () => {
                try{
                    if(!workshopSession)throw new Error('Abre una sesión autorizada primero.');
                    const result=await workshopApi({action:'createPairing',session:workshopSession});
                    if(!result?.code)throw new Error('No se pudo preparar el Activador.');
                    const url='/activar/?vincular='+encodeURIComponent(result.code)+'&v=2026.11.26.1050-iosfix1';
                    const win=window.open(url,'_blank','noopener');
                    if(!win)location.href=url;
                    showToast('Activador preparado. En Safari puedes añadirlo a Inicio una sola vez.','success');
                }catch(e){showToast('No se pudo abrir el Activador: '+(e.message||e),'error');}
            };

            // Lucide local line icons (ISC license, see identidades/assets/icons/LICENSE).
            const studioIconNames={"fa-chart-pie":"layout-dashboard","fa-layer-group":"layers","fa-qrcode":"qr-code","fa-users":"users","fa-id-card":"contact-round","fa-swatchbook":"swatch-book","fa-print":"printer","fa-sliders":"settings-2","fa-gift":"gift","fa-plus":"plus","fa-credit-card":"credit-card","fa-circle-check":"badge-check","fa-box-open":"package-open","fa-plus-circle":"layers","fa-bolt":"nfc","fa-chart-line":"scan-line","fa-mobile-screen":"smartphone","fa-chevron-right":"chevron-right","fa-bars":"menu","fa-xmark":"x","fa-circle-half-stroke":"contrast","fa-user-shield":"shield-check","fa-user-tie":"user-round"};
            const StudioLineIcon=({icon,size=18})=><span className="studio-line-icon" data-icon={studioIconNames[icon]||icon} aria-hidden="true" style={{'--studio-icon-size':size+'px'}}/>;

            // --- HEADER & NAVIGATION ---
            const TopHeader = () => (
                <header className="app-shell-header bg-slate-900/95 border-b border-slate-800 sticky top-0 z-40 no-print backdrop-blur-md">
                    <div className="studio-header-row max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 min-h-16 py-2 flex items-center justify-between gap-2">
                        <div className="studio-header-brand flex items-center gap-2 sm:gap-3 min-w-0">
                            <button type="button" className="tq-appearance-trigger" aria-label="Apariencia" onClick={()=>window.tqOpenAppearance()}><StudioLineIcon icon="fa-circle-half-stroke"/></button><button onClick={() => setMobileSidebarOpen(true)} className="md:hidden w-11 h-11 -ml-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/70 flex items-center justify-center flex-shrink-0 transition-colors">
                                <StudioLineIcon icon="fa-bars"/>
                            </button>
                            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                                <img src="/branding-v3/studio-logo.svg" alt="TOCAQUI — logo Studio" className="h-9 sm:h-11 w-auto max-w-[190px] sm:max-w-[220px] object-contain flex-shrink-0 tq-original-logo" />
                                <div className="hidden sm:block">
                                    <span className="block text-[11px] font-medium text-slate-400 whitespace-nowrap">NFC · QR · Impresión A4</span>
                                    <span className="hidden sm:inline-block ml-2 px-2 py-0.5 text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full">Studio</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                            <div className="studio-mode-switch bg-slate-800 p-0.5 sm:p-1 rounded-xl flex items-center border border-slate-700/60">
                                <button
                                    onClick={() => setRoleMode('admin')}
                                    aria-pressed={roleMode==='admin'} aria-label="Modo Admin"
                                    title="Modo Admin"
                                    className={`w-10 h-10 sm:w-auto sm:h-auto sm:px-3 sm:py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${roleMode === 'admin' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
                                >
                                    <StudioLineIcon icon="fa-user-shield"/>
                                    <span className="hidden sm:inline">Modo Admin</span>
                                </button>
                                <button
                                    onClick={() => setRoleMode('client')}
                                    aria-pressed={roleMode==='client'} aria-label="Portal Cliente"
                                    title="Portal Cliente"
                                    className={`w-10 h-10 sm:w-auto sm:h-auto sm:px-3 sm:py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${roleMode === 'client' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
                                >
                                    <StudioLineIcon icon="fa-user-tie"/>
                                    <span className="hidden sm:inline">Portal Cliente</span>
                                </button>
                            </div>

                            <button
                                onClick={openActivatorApp}
                                aria-label="Abrir TOCAQUI Activador"
                                title="Abrir app rápida de activación"
                                className="w-10 h-10 sm:w-auto sm:h-auto sm:px-3 sm:py-1.5 bg-cyan-600/15 hover:bg-cyan-600/25 text-cyan-300 border border-cyan-500/25 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                            >
                                <StudioLineIcon icon="fa-bolt"/>
                                <span className="hidden lg:inline">Activador</span>
                            </button>

                            <button
                                onClick={() => setScanSimModal({ open: true, mode:'business', code: '', reviewGateStep: 'stars', selectedStars: 0 })}
                                aria-label="Asignar tarjeta"
                                title="Buscar negocio y asignar tarjeta"
                                className="w-10 h-10 sm:w-auto sm:h-auto sm:px-3 sm:py-1.5 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                            >
                                <StudioLineIcon icon="fa-id-card"/>
                                <span className="hidden sm:inline">Asignar</span>
                            </button>
                        </div>
                    </div>
                </header>
            );

            const AdminSidebar = () => {
                const menuItems = [
                    { id: 'dashboard', label: 'Panel Principal', icon: 'fa-chart-pie' },
                    { id: 'batch', label: 'Generar Lote A4', icon: 'fa-layer-group' },
                    { id: 'qrs', label: 'Gestión de Tarjetas', icon: 'fa-qrcode' },
                    { id: 'clients', label: 'Directorio Clientes', icon: 'fa-users' },
                    { id: 'identidades', label: 'Identidades profesionales', icon: 'fa-id-card' },
                    { id: 'templates', label: 'Biblioteca Plantillas', icon: 'fa-swatchbook' },
                    { id: 'print', label: 'Estudio Impresión A4', icon: 'fa-print' },
                    { id: 'settings', label: 'Configuración & APIs', icon: 'fa-sliders' }
                ];

                return (
                    <>
                        {mobileSidebarOpen && (
                            <div className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-sm" onClick={() => setMobileSidebarOpen(false)}></div>
                        )}

                        <aside className={`tocaqui-sidebar fixed top-16 bottom-0 left-0 z-50 w-[78vw] max-w-[280px] bg-slate-900 border-r border-slate-800 transform transition-transform duration-300 md:translate-x-0 ${mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:static md:w-64 md:max-w-none flex-shrink-0 flex flex-col justify-between overflow-hidden no-print`}>
                            <nav className="p-3 sm:p-4 space-y-1.5 overflow-y-auto min-h-0">
                                <div className="flex items-center justify-between gap-2 px-2 py-2">
                                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 font-mono">Menú de Control</div>
                                    <button type="button" onClick={()=>setMobileSidebarOpen(false)} className="md:hidden w-8 h-8 rounded-lg bg-slate-800 text-slate-400 flex items-center justify-center" aria-label="Cerrar menú"><StudioLineIcon icon="fa-xmark"/></button>
                                </div>
                                {menuItems.map(item => (
                                    <button
                                        key={item._printEntryId || item.id}
                                        aria-current={adminTab === item.id ? "page" : undefined}
                                        onClick={() => { setAdminTab(item.id); setMobileSidebarOpen(false); }}
                                        className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${adminTab === item.id ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25' : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'}`}
                                    >
                                        <StudioLineIcon icon={item.icon}/>
                                        {item.label}
                                    </button>
                                ))}
                                <a
                                    href="./loyalty/?v=2026.11.15.2120"
                                    onClick={()=>setMobileSidebarOpen(false)}
                                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-cyan-200 border border-cyan-500/20 bg-cyan-500/10 hover:bg-cyan-500/15 transition-colors"
                                >
                                    <StudioLineIcon icon="fa-gift"/>
                                    TOCAQUI Loyalty
                                    <span className="ml-auto text-[9px] rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-emerald-300">BETA</span>
                                </a>
                            </nav>

                            <div className="p-4 border-t border-slate-800">
                                <div className="glass-panel p-3 rounded-xl flex items-center justify-between">
                                    <div className="flex items-center gap-2.5">
                                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
                                        <div>
                                            <div className="text-xs font-semibold text-slate-200">A4 Master Mode</div>
                                            <div className="text-[10px] text-slate-400 font-mono">Sesión privada verificada</div>
                                            <div className="text-[9px] text-slate-600 font-mono mt-1">Build {TOCAQUI_BUILD}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </aside>
                    </>
                );
            };

            // 1. DASHBOARD VIEW
            const DashboardView = () => {
                const totalQRs = qrs.length;
                const activeQRs = qrs.filter(q => q.status === 'active').length;
                const totalScans = serverAnalytics.scans;
                const dayFormat=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Santiago',year:'numeric',month:'2-digit',day:'2-digit'});
                const scanDays=Array.from({length:7},(_,i)=>{const date=new Date(Date.now()-(6-i)*86400000);return {label:date.toLocaleDateString('es-CL',{weekday:'short',timeZone:'America/Santiago'}),value:Number(serverAnalytics.dailyScans?.[dayFormat.format(date)]||0)}});
                const scanMax=Math.max(1,...scanDays.map(d=>d.value));
                const scanPoints=scanDays.map((d,i)=>[20+i*46,100-d.value/scanMax*80]);
                const [dashboardLots,setDashboardLots]=useState([]);
                const [dashboardLotsStatus,setDashboardLotsStatus]=useState('loading');
                const [dashboardLotsRetry,setDashboardLotsRetry]=useState(0);
                useEffect(()=>{
                    let live=true;setDashboardLotsStatus('loading');
                    if(workshopSession)workshopApi({action:'listBatches',session:workshopSession})
                        .then(result=>{if(!Array.isArray(result.batches))throw new Error('Lotes incompletos');if(live){setDashboardLots(result.batches);setDashboardLotsStatus('ready')}})
                        .catch(()=>{if(live)setDashboardLotsStatus('error')});
                    return()=>{live=false};
                },[workshopSession,dashboardLotsRetry]);
                const dashboardLotGroups=useMemo(()=>{
                    const byId=new Map();
                    for(const q of qrs){if(!q.batchId)continue;const b=byId.get(q.batchId)||{id:q.batchId,name:q.batchName||q.batchId,total:0,active:0,at:0};b.total++;if(q.status==='active')b.active++;b.at=Math.max(b.at,Number(q.createdAt)||Date.parse(q.createdAt)||0);byId.set(b.id,b)}
                    for(const m of dashboardLots){if(!m.batchId)continue;if(m.archived){byId.delete(m.batchId);continue}const b=byId.get(m.batchId);if(m.reserved||b)byId.set(m.batchId,{...b,id:m.batchId,name:m.name||b?.name||m.batchId,total:m.reserved?m.quantity:b.total,active:m.reserved?0:b.active,reserved:!!m.reserved,at:Date.parse(m.createdAt)||Number(m.createdAt)||b?.at||0})}
                    return [...byId.values()].sort((a,b)=>b.at-a.at);
                },[qrs,dashboardLots]);
                const recentLots=dashboardLotGroups.slice(0,4);
                const reservedUnits=dashboardLotsStatus==='ready'?dashboardLotGroups.filter(b=>b.reserved).reduce((sum,b)=>sum+Number(b.total||0),0):'—';
                const openDashboardLot=id=>{setBatchOpenOrigin('dashboard');setBatchOpenRequest(id);setAdminTab('batch')};
                const kpiButton=([label,value,icon,go])=><button key={label} type="button" onClick={go} className="premium-kpi"><span className="tq-kpi-icon"><StudioLineIcon icon={icon}/></span><strong>{value}</strong><span>{label}</span></button>;
                const [activityModal,setActivityModal]=useState(null);
                const recentCardActivity = qrs.flatMap(card=>(Array.isArray(card.history)?card.history:[])
                    .map((event,index)=>({card,event,index})))
                    .filter(({event})=>event && Number.isFinite(event.timestamp))
                    .sort((a,b)=>b.event.timestamp-a.event.timestamp||b.index-a.index);

                return (
                    <div className="tocaqui-dashboard space-y-4">
                        <div className="dashboard-hero tq-dynamic-hero">
<div className="tq-hero-copy"><div className="text-[10px] tracking-[.18em] font-bold uppercase text-blue-200">TOCAQUI · Centro operativo</div><h1>Tu taller digital</h1><p>Diseña, fabrica y conecta tus tarjetas NFC y QR.</p><button type="button" onClick={()=>setAdminTab('batch')} className="tq-hero-action"><StudioLineIcon icon="fa-plus"/> Crear lote</button></div>
<div className="tq-hero-art" aria-hidden="true"><StudioLineIcon icon="nfc" size={76}/></div>
</div>
<div className="studio-dashboard-primary premium-kpis" aria-label="Producción del taller">
                            {[
                                ['TAG emitidos',totalQRs,'fa-credit-card',()=>openInventory()],
                                ['Tarjetas activas',activeQRs,'fa-circle-check',()=>openInventory('active')],
                                ['Por activar',qrs.filter(q=>q.status==='pending').length,'fa-box-open',()=>openInventory('pending')],
                                ['Unidades reservadas',reservedUnits,'fa-layer-group',()=>setAdminTab('batch')]
                            ].map(kpiButton)}
                        </div>
                        <h2 className="font-bold text-white">Estaciones de trabajo</h2><div className="dashboard-actions grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3"><button type="button" onClick={()=>setAdminTab('identidades')} className="glass-panel p-5 rounded-2xl text-left border border-blue-500/20"><div className="w-10 h-10 bg-blue-600/20 text-blue-400 rounded-xl flex items-center justify-center text-lg"><StudioLineIcon icon="fa-id-card"/></div><h3 className="font-bold text-white text-base">Identidades profesionales</h3><p className="text-xs text-slate-400 mt-1">Perfiles digitales y diseños recuperados.</p></button>
                            <button
                                onClick={() => setAdminTab('batch')}
                                className="glass-panel p-5 rounded-2xl text-left border border-blue-500/20 hover:border-blue-500/50 transition-all group"
                            >
                                <div className="w-10 h-10 bg-blue-600/20 text-blue-400 rounded-xl flex items-center justify-center mb-3 text-lg group-hover:scale-110 transition-transform">
                                    <StudioLineIcon icon="fa-plus-circle"/>
                                </div>
                                <h3 className="font-bold text-white text-base">Generar Lote A4</h3>
                                <p className="text-xs text-slate-400 mt-1">Crea lotes identificados para PVC y carteles.</p>
                            </button>

                            <button
                                onClick={() => setAdminTab('templates')}
                                className="glass-panel p-5 rounded-2xl text-left border border-purple-500/20 hover:border-purple-500/50 transition-all group"
                            >
                                <div className="w-10 h-10 bg-purple-600/20 text-purple-400 rounded-xl flex items-center justify-center mb-3 text-lg group-hover:scale-110 transition-transform">
                                    <StudioLineIcon icon="fa-swatchbook"/>
                                </div>
                                <h3 className="font-bold text-white text-base">Plantillas Guardadas</h3>
                                <p className="text-xs text-slate-400 mt-1">Reutiliza diseños guardados y envíalos al Estudio A4.</p>
                            </button>

                            <button
                                onClick={() => setAdminTab('print')}
                                className="glass-panel p-5 rounded-2xl text-left border border-indigo-500/20 hover:border-indigo-500/50 transition-all group"
                            >
                                <div className="w-10 h-10 bg-indigo-600/20 text-indigo-400 rounded-xl flex items-center justify-center mb-3 text-lg group-hover:scale-110 transition-transform">
                                    <StudioLineIcon icon="fa-print"/>
                                </div>
                                <h3 className="font-bold text-white text-base">Estudio Impresión A4</h3>
                                <p className="text-xs text-slate-400 mt-1">Prepara hojas A4, PVC y carteles con vista previa.</p>
                            </button>

                            <button
                                onClick={openActivatorApp}
                                className="glass-panel p-5 rounded-2xl text-left border border-emerald-500/20 hover:border-emerald-500/50 transition-all group"
                            >
                                <div className="w-10 h-10 bg-emerald-600/20 text-emerald-400 rounded-xl flex items-center justify-center mb-3 text-lg group-hover:scale-110 transition-transform">
                                    <StudioLineIcon icon="fa-bolt"/>
                                </div>
                                <h3 className="font-bold text-white text-base">Activador</h3>
                                <p className="text-xs text-slate-400 mt-1">Asigna y activa tarjetas NFC / QR.</p>
                            </button>
                        </div>


<h2 className="font-bold text-white studio-section-heading">Actividad y administración</h2>
<div className="premium-kpis studio-dashboard-secondary">
{[
 ['Lotes vigentes',dashboardLotsStatus==='ready'?dashboardLotGroups.length:'—','fa-layer-group',()=>setAdminTab('batch')],
 ['Clientes',clients.length,'fa-users',()=>setAdminTab('clients')],
 ['Plantillas',templatesReady?templates.length:'—','fa-swatchbook',()=>setAdminTab('templates')],
 ['Escaneos',totalScans??'—','fa-chart-line',()=>openInventory('all','scanned')],
 ['Activaciones registradas',serverAnalytics.activations??'—','fa-bolt',()=>openInventory('all','activated')],
 ['Dispositivos','Ver','fa-mobile-screen',()=>setAdminTab('settings')]
].map(kpiButton)}
</div>
<div className="studio-dashboard-insights"><section className="premium-panel tq-scan-chart"><div className="flex justify-between items-center"><h2 className="font-bold text-white">Actividad de escaneos</h2><span className="text-xs text-slate-400">Últimos 7 días</span></div>{serverAnalytics.dailyScans?<><div className="tq-progress-value">{scanDays.reduce((s,d)=>s+d.value,0).toLocaleString('es-CL')} <span>escaneos registrados</span></div><svg viewBox="0 0 316 120" width="100%" role="img" aria-label="Escaneos diarios de los últimos siete días"><defs><linearGradient id="tqScanFill" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#818cf8" stopOpacity=".45"/><stop offset="1" stopColor="#818cf8" stopOpacity="0"/></linearGradient></defs>{[20,40,60,80,100].map(y=><line key={y} x1="20" x2="296" y1={y} y2={y} stroke="#334155" strokeDasharray="4 4"/>)}<polygon points={'20,100 '+scanPoints.map(p=>p.join(',')).join(' ')+' 296,100'} fill="url(#tqScanFill)"/><polyline points={scanPoints.map(p=>p.join(',')).join(' ')} stroke="#818cf8" strokeWidth="2.5" fill="none"/>{scanPoints.map((p,i)=><g key={i}><circle cx={p[0]} cy={p[1]} r="3" fill="#a5b4fc"><title>{scanDays[i].label}: {scanDays[i].value}</title></circle><text x={p[0]} y="116" textAnchor="middle" fill="#94a3b8" fontSize="9">{scanDays[i].label}</text></g>)}</svg></>:<p className="text-xs text-slate-400 mt-3">Esperando estadísticas del servidor.</p>}</section>
<section className="premium-panel tq-production-summary"><div className="flex items-center justify-between gap-2"><h2 className="font-bold text-white">Estado de producción</h2><span className="text-xs text-slate-400">Inventario actual</span></div><div className="tq-progress-value">{totalQRs?Math.round(activeQRs/totalQRs*100):0}% <span>activado</span></div><div className="tq-progress-track" role="progressbar" aria-label="Tarjetas activadas" aria-valuemin={0} aria-valuemax={100} aria-valuenow={totalQRs?Math.round(activeQRs/totalQRs*100):0}><div style={{width:(totalQRs?activeQRs/totalQRs*100:0)+'%'}} /></div><div className="flex justify-between text-xs text-slate-400 mt-2"><span>{activeQRs} activas</span><span>{totalQRs} emitidas</span></div></section>
<section className="premium-panel tq-activity-panel">
                            <div className="tq-activity-heading"><div><h2>Actividad reciente de tarjetas</h2><p>Últimos movimientos del taller</p></div><span className="tq-history-count">{recentCardActivity.length}</span></div>
                            {recentCardActivity.length?<><ActivityRows entries={recentCardActivity.slice(0,4)} onSelect={item=>setActivityModal({item,fromHistory:false})}/><button type="button" className="tq-history-link" onClick={()=>setActivityModal({item:null})}>Ver historial completo <span aria-hidden="true">›</span></button></>:<p className="tq-activity-empty">Todavía no hay actividad en el historial de tarjetas.</p>}
                            {activityModal&&<ActivityDialog modal={activityModal} entries={recentCardActivity} onClose={()=>setActivityModal(null)} onHistory={()=>setActivityModal({item:null})} onSelect={item=>setActivityModal({item,fromHistory:true})} onOpenCard={card=>{setActivityModal(null);openInventory('all','all',card.id)}}/>}
                        </section>

                        <section className="premium-panel studio-recent-production"><div className="flex justify-between items-center mb-3"><h2 className="font-bold text-white">Últimos lotes</h2><button type="button" onClick={()=>setAdminTab('batch')} className="text-xs text-blue-300">Ver todos</button></div>
{recentLots.map(b=><button key={b.id} type="button" onClick={()=>openDashboardLot(b.id)} className="tq-recent-lot"><span className="flex items-center gap-2"><StudioLineIcon icon="fa-layer-group"/><strong className="min-w-0 flex-1 break-words">{b.name}</strong><span className={'text-xs shrink-0 '+(b.reserved?'text-amber-300':'text-emerald-300')}>{b.reserved?'Sin emitir':b.active+'/'+b.total}</span><StudioLineIcon icon="fa-chevron-right" size={14}/></span>{b.reserved?<span className="block text-xs text-slate-400 mt-1">{b.total} unidades reservadas</span>:<span className="tq-progress-track"><span style={{width:(b.total?b.active/b.total*100:0)+'%'}}/></span>}</button>)}
{dashboardLotsStatus==='loading'&&<p className="text-xs text-slate-400 mt-2">Consultando reservas recientes…</p>}
{dashboardLotsStatus==='error'&&<p className="text-xs text-amber-300 mt-2">No se pudieron consultar las reservas. <button type="button" onClick={()=>setDashboardLotsRetry(v=>v+1)} className="underline">Reintentar</button></p>}
{dashboardLotsStatus==='ready'&&!recentLots.length&&<p className="text-xs text-slate-400">No hay lotes vigentes.</p>}</section>

</div>
                    </div>
                );
            };

            // 2. BATCH GENERATOR VIEW
            // Keep the reset dialog mounted while selecting options and typing.
            const dashboardViewLatest=useRef(DashboardView);
            dashboardViewLatest.current=DashboardView;
            const StableDashboardView=useMemo(()=>function StableDashboardView(){return dashboardViewLatest.current();},[]);

            const BatchView = () => {
                const [count, setCount] = useState(10);
                const [batchName, setBatchName] = useState('Lote nuevo');
                const [fromPrint]=useState(!!batchFormatRequest||(!!batchOpenRequest&&batchOpenOrigin==='print'));
                const [productType, setProductType] = useState(batchFormatRequest||'pvc-horizontal');
                const [selectedBatchId, setSelectedBatchId] = useState(batchOpenRequest||'');
                const [batchQuery,setBatchQuery] = useState('');
                const [batchProgress,setBatchProgress] = useState('all');
                const [batchProductFilter,setBatchProductFilter] = useState('all');
                const [batchDateFilter,setBatchDateFilter] = useState('');
                const [batchArchiveFilter,setBatchArchiveFilter] = useState('active');
                const [batchMetadata,setBatchMetadata] = useState([]);
                const [batchMetadataError,setBatchMetadataError] = useState('');
                const [batchMetadataReady,setBatchMetadataReady] = useState(false);
                const [batchMetadataRetry,setBatchMetadataRetry] = useState(0);
                const [batchEditName,setBatchEditName] = useState('');
                const [batchDescription,setBatchDescription] = useState('');
                const [batchNotes,setBatchNotes] = useState('');
                const [batchManageBusy,setBatchManageBusy] = useState(false);
                const [batchTargetQuantity,setBatchTargetQuantity] = useState(1);
                const [batchConfirmAction,setBatchConfirmAction] = useState('');
                const [batchDeleteText,setBatchDeleteText] = useState('');
                const [batchHistory,setBatchHistory] = useState([]);
                const [batchHistoryStatus,setBatchHistoryStatus] = useState('idle');
                const [batchLayout,setBatchLayout] = useState('list');
                const [creatingBatch, setCreatingBatch] = useState(false);
                const [createBatchOpen,setCreateBatchOpen]=useState(!!batchFormatRequest&&!batchOpenRequest);
                useEffect(()=>{if(batchFormatRequest)setBatchFormatRequest('');if(batchOpenRequest)setBatchOpenRequest('');setBatchOpenOrigin('print')},[]);
                const pendingReservationRequest=React.useRef(null);
                const pendingManagementRequest=React.useRef(null);
                const [selectedBatchTab, setSelectedBatchTab] = useState('summary');
                const [distributionTemplateId, setDistributionTemplateId] = useState('');
                const [distributionQty, setDistributionQty] = useState(1);
                const [distributionBusy, setDistributionBusy] = useState(false);
                const [bulkSelectedIds, setBulkSelectedIds] = useState([]);
                const [bulkPickQty, setBulkPickQty] = useState(10);
                const [bulkClientId, setBulkClientId] = useState('');
                const [bulkBusinessName, setBulkBusinessName] = useState('');
                const [bulkBusinessAddress, setBulkBusinessAddress] = useState('');
                const [bulkFunctionType, setBulkFunctionType] = useState('custom_url');
                const [bulkWifi,setBulkWifi]=useState({ssid:'',password:'',security:'WPA',confirmed:false});
                const [bulkPlaceId, setBulkPlaceId] = useState('');
                const [bulkUrl, setBulkUrl] = useState('');
                const [bulkPin, setBulkPin] = useState('');
                const [bulkBusy, setBulkBusy] = useState(false);
                const [bulkResult, setBulkResult] = useState(null);

                const formatMeta = {
                    'pvc-horizontal': { label:'PVC horizontal · 85.6 × 54 mm', icon:'fa-address-card', perSheet:10 },
                    'pvc-vertical': { label:'PVC vertical · 54 × 85.6 mm', icon:'fa-id-card', perSheet:10 },
                    '10x15': { label:'Letrero 10 × 15 cm', icon:'fa-image', perSheet:2 },
                    'plaque-8x8': { label:'Placa adhesiva 8 × 8 cm', icon:'fa-square', perSheet:6 },
                    'plaque-10x10': { label:'Placa adhesiva 10 × 10 cm', icon:'fa-square', perSheet:4 },
                    'plaque-12x12': { label:'Placa adhesiva 12 × 12 cm', icon:'fa-square', perSheet:2 },
                    'magnet-horizontal': { label:'Imán horizontal · 6 × 4 cm', icon:'fa-magnet', perSheet:18 },
                    'magnet-square': { label:'Imán cuadrado · 5 × 5 cm', icon:'fa-square', perSheet:15 },
                    ...Object.fromEntries(customFormatOptions.map(f=>[f.id,{label:f.title+' · '+TocaquiCustomFormats.label(f.id),icon:f.icon,perSheet:TocaquiCustomFormats.layout(f.id).count}]))
                };
                const activeFormat = formatMeta[productType] || (TocaquiCustomFormats.parse(productType)?{label:customFormatLabel(productType),perSheet:TocaquiCustomFormats.layout(productType).count}:formatMeta['pvc-horizontal']);
                const estimatedSheets = Math.ceil(Math.max(1, Number(count)||1) / activeFormat.perSheet);

                useEffect(()=>{
                    setBatchMetadataReady(false);
                    setBatchMetadata([]);
                    setBatchMetadataError('');
                    if (!workshopSession) return;
                    let live=true;
                    workshopApi({action:'listBatches',session:workshopSession})
                        .then(result=>{if(!Array.isArray(result.batches))throw new Error('Respuesta de lotes incompleta');if(live){setBatchMetadata(result.batches);setBatchMetadataError('');setBatchMetadataReady(true);}})
                        .catch(error=>{if(live){setBatchMetadataReady(false);setBatchMetadataError(error.message||'No se pudo consultar la gestión de lotes.');}});
                    return ()=>{live=false;};
                },[workshopSession,batchMetadataRetry]);

                const batchGroups = useMemo(() => {
                    const map = new Map();
                    qrs.filter(q=>q.batchId).forEach(card => {
                        const id = card.batchId;
                        if (!map.has(id)) {
                            map.set(id, {
                                id,
                                name: card.batchName || 'Lote sin nombre',
                                productType: card.productType || 'pvc-horizontal',
                                cards: [],
                                createdAt: card.createdAt || 0
                            });
                        }
                        const group = map.get(id);
                        group.cards.push(card);
                        group.createdAt = Math.min(group.createdAt || card.createdAt || 0, card.createdAt || group.createdAt || 0);
                    });
                    batchMetadata.filter(item=>item.reserved&&!map.has(item.batchId)).forEach(item=>map.set(item.batchId,{id:item.batchId,name:item.name,productType:item.productType,cards:[],createdAt:item.createdAt||0}));
                    return [...map.values()].map(group=>{
                        const metadata=batchMetadata.find(item=>item.batchId===group.id);
                        return {...group,...(metadata||{}),id:group.id,name:metadata?.name||group.name,productType:metadata?.productType||group.productType};
                    }).sort((x,y)=>(new Date(y.createdAt||0).getTime()||0)-(new Date(x.createdAt||0).getTime()||0));
                }, [qrs,batchMetadata]);

                const batchDateKey=value=>{if(!value)return '';const d=new Date(value);return Number.isFinite(d.getTime())?new Intl.DateTimeFormat('en-CA',{timeZone:'America/Santiago',year:'numeric',month:'2-digit',day:'2-digit'}).format(d):''};
                const batchDateOptions=[['','Todas las fechas'],...[...new Set(batchGroups.map(b=>batchDateKey(b.createdAt)).filter(Boolean))].sort().reverse().map(d=>[d,'Desde '+d.split('-').reverse().join('/')])];
                const visibleBatches = batchGroups.filter(batch=>{
                    const query=batchQuery.trim().toLowerCase();
                    const active=batch.cards.filter(card=>card.status==='active').length;
                    const progress=batch.reserved?'reserved':active===0?'pending':active===batch.cards.length?'active':'partial';
                    return (batchProgress==='all'||batchProgress===progress)
                        && (batchArchiveFilter==='all'||(batchArchiveFilter==='archived'?!!batch.archived:!batch.archived))
                        && (batchProductFilter==='all'||batch.productType===batchProductFilter)
                        && (!batchDateFilter||batchDateKey(batch.createdAt)>=batchDateFilter)
                        && (!query||[batch.name,batch.id].some(value=>String(value).toLowerCase().includes(query)));
                });

                useEffect(()=>{
                    if(!selectedBatchId)return;
                    const close=event=>{if(event.key==='Escape')setSelectedBatchId('');};
                    window.addEventListener('keydown',close);
                    return ()=>window.removeEventListener('keydown',close);
                },[selectedBatchId]);

                const selectedBatch = batchGroups.find(batch=>batch.id===selectedBatchId) || null;
                useEffect(()=>{
                    if(!selectedBatchId||selectedBatchTab!=='history'||!batchMetadataReady)return;
                    let live=true;
                    setBatchHistoryStatus('loading');
                    workshopApi({action:'listBatchHistory',session:workshopSession,batchId:selectedBatchId})
                        .then(result=>{if(!Array.isArray(result.history))throw new Error('Historial incompleto');if(live){setBatchHistory(result.history);setBatchHistoryStatus('ready');}})
                        .catch(()=>{if(live)setBatchHistoryStatus('error');});
                    return ()=>{live=false;};
                },[selectedBatchId,selectedBatchTab,batchMetadataReady,workshopSession]);
                useEffect(()=>{
                    if(!selectedBatch)return;
                    setBatchEditName(selectedBatch.name||'');
                    setBatchDescription(selectedBatch.description||'');
                    setBatchNotes(selectedBatch.notes||'');
                    setBatchTargetQuantity(selectedBatch.reserved?selectedBatch.quantity:selectedBatch.cards.length);
                    setBatchConfirmAction('');
                },[selectedBatchId,selectedBatch?.revision]);

                const manageBatch = async (operation,payload={}) => {
                    if(!selectedBatch||batchManageBusy||!batchMetadataReady)return;
                    setBatchManageBusy(true);
                    try {
                        await queue.current;
                        const signature=JSON.stringify([selectedBatch.id,operation,selectedBatch.revision||0,payload]);
                        if(pendingManagementRequest.current?.signature!==signature)pendingManagementRequest.current={signature,id:crypto.randomUUID()};
                        const result=await workshopApi({action:selectedBatch.reserved?'manageReservation':'manageBatch',session:workshopSession,batchId:selectedBatch.id,operation,expectedRevision:selectedBatch.revision||0,payload,requestId:pendingManagementRequest.current.id});
                        if(!result.batch||result.batch.batchId!==selectedBatch.id)throw new Error('No se pudo confirmar el cambio del lote.');
                        if(!Array.isArray(result.cards)||result.cards.some(card=>!card.id||card.batchId!==selectedBatch.id)||new Set(result.cards.map(card=>card.id)).size!==result.cards.length)throw new Error('Respuesta de tarjetas incompleta. Actualiza antes de reintentar.');
                        if(operation==='resize'&&(selectedBatch.reserved?result.batch.quantity!==payload.quantity:result.cards.length!==payload.quantity))throw new Error('La cantidad no pudo confirmarse. Actualiza antes de reintentar.');
                        if(operation==='issue'&&(result.batch.reserved||result.cards.length!==selectedBatch.quantity||result.cards.some(card=>!/^TQ-\d{6,}$/.test(card.serialNumber||''))))throw new Error('No se confirmó la emisión. Actualiza antes de reintentar.');
                        if(operation==='delete'&&!result.batch.deleted)throw new Error('No se confirmó la eliminación.');
                        pendingManagementRequest.current=null;
                        setBatchMetadata(previous=>[...previous.filter(item=>item.batchId!==selectedBatch.id),...(result.batch.deleted?[]:[result.batch])]);
                        if(result.batch.deleted)setSelectedBatchId('');
                        if(Array.isArray(result.cards)){
                            const byId=new Map(result.cards.map(card=>[card.id,card]));
                            const mergeCards=previous=>{
                                if(result.batch.deleted)return previous.filter(card=>card.batchId!==selectedBatch.id);
                                const present=new Set(previous.map(card=>card.id));
                                return [...previous.map(card=>operation==='edit'&&byId.has(card.id)?{...card,batchName:byId.get(card.id).batchName}:card),...result.cards.filter(card=>!present.has(card.id))];
                            };
                            last.current={...last.current,qrs:mergeCards(last.current.qrs||[])};
                            setQrs(previous=>mergeCards(previous));
                        }
                        setBatchConfirmAction('');
                        showToast('Cambio del lote guardado.','success');
                        if(operation==='issue'&&fromPrint)openBatchInPrint({...selectedBatch,...result.batch,id:selectedBatch.id,cards:result.cards});
                    } catch(error) {
                        if(error.status===409){
                            try{const latest=await workshopApi({action:'listBatches',session:workshopSession});if(Array.isArray(latest.batches))setBatchMetadata(latest.batches);}catch{}
                        }
                        showToast(error.message||'No se pudo guardar el lote.','error');
                    }
                    finally {setBatchManageBusy(false);}
                };
                const selectedBatchTemplates = selectedBatch ? templates.filter(t=>t.category===selectedBatch.productType) : [];
                const distributedCards = selectedBatch ? selectedBatch.cards.filter(card=>card.designTemplateId) : [];
                const undistributedCards = selectedBatch ? selectedBatch.cards.filter(card=>!card.designTemplateId) : [];
                const selectedBulkCards = selectedBatch ? selectedBatch.cards.filter(card=>bulkSelectedIds.includes(card.id)) : [];

                const distributionGroups = useMemo(() => {
                    if (!selectedBatch) return [];
                    const map = new Map();
                    selectedBatch.cards.forEach(card => {
                        if (!card.designTemplateId) return;
                        const tpl = templates.find(t=>t.id===card.designTemplateId);
                        const key = card.designTemplateId;
                        const row = map.get(key) || {templateId:key,name:tpl?.name||card.designTemplateName||'Plantilla',count:0};
                        row.count++;
                        map.set(key,row);
                    });
                    return [...map.values()];
                }, [selectedBatchId, qrs, templates]);

                useEffect(() => {
                    setSelectedBatchTab('summary');
                    setBulkSelectedIds([]);
                    setBulkPickQty(10);
                    setBulkResult(null);
                    setDistributionTemplateId('');
                    setDistributionQty(1);
                }, [selectedBatchId]);

                const saveBatchCards = async updatedCards => {
                    if (!updatedCards.length) return;
                    const previousById=new Map(qrs.map(card=>[card.id,card]));
                    const assignments=updatedCards.map(card=>({id:card.id,expectedTemplateId:previousById.get(card.id)?.designTemplateId||null,templateId:card.designTemplateId||null}));
                    const result=await workshopApi({action:'setBatchDesign',session:workshopSession,assignments});
                    const returned=Array.isArray(result.cards)?result.cards:[];
                    const byId=new Map(returned.map(card=>[card.id,card]));
                    if(returned.length!==updatedCards.length || assignments.some(item=>!byId.has(item.id)||(byId.get(item.id).designTemplateId||null)!==item.templateId)) throw new Error('La distribución se envió, pero no se pudo confirmar. Actualiza antes de reintentar.');
                    last.current={...last.current,qrs:(last.current.qrs||[]).map(card=>byId.get(card.id)||card)};
                    setQrs(prev=>prev.map(card=>byId.get(card.id)||card));
                };

                const applyDistribution = async () => {
                    if (!selectedBatch || distributionBusy) return;
                    const tpl=selectedBatchTemplates.find(t=>t.id===distributionTemplateId);
                    if (!tpl) { showToast('Selecciona una plantilla.', 'warning'); return; }
                    const qty=Math.max(1,Math.min(Number(distributionQty)||1,undistributedCards.length));
                    if (!undistributedCards.length) { showToast('Todo el lote ya tiene diseño asignado.', 'info'); return; }
                    const now=Date.now();
                    const targets=undistributedCards.slice(0,qty).map(card=>({
                        ...card,
                        designTemplateId:tpl.id,
                        designTemplateName:tpl.name,
                        designAssignedAt:now
                    }));
                    setDistributionBusy(true);
                    try{
                        await saveBatchCards(targets);
                        setDistributionQty(1);
                        showToast(qty+' tarjeta(s) asignadas a '+tpl.name+'.','success');
                    }catch(e){
                        showToast('No se pudo guardar la distribución: '+(e.message||e),'error');
                    }finally{setDistributionBusy(false)}
                };

                const changeDistributionGroup = async (templateId, delta) => {
                    if(!selectedBatch || distributionBusy)return;
                    const template=selectedBatchTemplates.find(item=>item.id===templateId);
                    const card=delta>0 ? undistributedCards[0] : selectedBatch.cards.filter(item=>item.designTemplateId===templateId).slice(-1)[0];
                    if(!card || (delta>0 && !template)){showToast('No hay tarjetas disponibles para este cambio.','info');return;}
                    const next={...card};
                    if(delta>0){next.designTemplateId=template.id;next.designTemplateName=template.name;}
                    else{delete next.designTemplateId;delete next.designTemplateName;delete next.designAssignedAt;}
                    setDistributionBusy(true);
                    try{await saveBatchCards([next]);showToast(delta>0?'Tarjeta agregada al diseño.':'Tarjeta devuelta a pendientes de diseño.','success');}
                    catch(e){showToast('No se pudo actualizar la distribución: '+(e.message||e),'error');}
                    finally{setDistributionBusy(false);}
                };

                const removeDistributionGroup = async templateId => {
                    if (!selectedBatch || distributionBusy) return;
                    const targets=selectedBatch.cards.filter(card=>card.designTemplateId===templateId).map(card=>{
                        const next={...card};
                        delete next.designTemplateId; delete next.designTemplateName; delete next.designAssignedAt;
                        return next;
                    });
                    if(!targets.length)return;
                    setDistributionBusy(true);
                    try{await saveBatchCards(targets);showToast('Distribución retirada.','success')}
                    catch(e){showToast('No se pudo actualizar el lote.','error')}
                    finally{setDistributionBusy(false)}
                };

                const clearDistribution = async () => {
                    if (!selectedBatch || distributionBusy) return;
                    const targets=selectedBatch.cards.filter(card=>card.designTemplateId).map(card=>{
                        const next={...card};
                        delete next.designTemplateId; delete next.designTemplateName; delete next.designAssignedAt;
                        return next;
                    });
                    if(!targets.length)return;
                    setDistributionBusy(true);
                    try{await saveBatchCards(targets);showToast('Distribución del lote limpiada.','success')}
                    catch(e){showToast('No se pudo limpiar la distribución.','error')}
                    finally{setDistributionBusy(false)}
                };

                const selectBulkCount = countToSelect => {
                    if (!selectedBatch) return;
                    const source=selectedBatch.cards.filter(card=>card.status!=='active');
                    if(!source.length){setBulkSelectedIds([]);showToast('No hay tarjetas pendientes en este lote.','info');return;}
                    const amount=countToSelect==='all' ? source.length : Math.max(1,Math.min(Number(countToSelect)||1,source.length));
                    setBulkSelectedIds(source.slice(0,amount).map(card=>card.id));
                };

                const selectBulkByTemplate = templateId => {
                    if (!selectedBatch) return;
                    setBulkSelectedIds(selectedBatch.cards.filter(card=>card.designTemplateId===templateId).map(card=>card.id));
                };

                const bulkDeviceApi = async payload => {
                    const response=await fetch('https://nasdgjalsfxnwymqicio.supabase.co/functions/v1/tocaqui-device-activation',{
                        method:'POST',
                        headers:{'Content-Type':'application/json','apikey':'sb_publishable_b2pGQWqC4OtByq_l8r86oA_ZxLWZty3'},
                        body:JSON.stringify(payload)
                    });
                    const result=await response.json();
                    if(!response.ok||!result.ok)throw new Error(result.error||'Solicitud rechazada');
                    return result;
                };

                const activateSelectedBatchCards = async () => {
                    if (!selectedBatch || bulkBusy || !selectedBulkCards.length) return;
                    const credential=localStorage.getItem('tocaqui_device_credential_v1')||'';
                    if(!credential){showToast('Este navegador no está autorizado.','error');return}
                    if(!/^[0-9]{4}$/.test(bulkPin)){showToast('Ingresa el PIN de 4 dígitos.','warning');return}
                    if(!bulkBusinessName.trim()){showToast('Ingresa el nombre del negocio.','warning');return}
                    let finalUrl='';
                    const bulkIsUrl=['custom_url','payment','wifi_guest'].includes(bulkFunctionType);
                    if(bulkIsUrl){
                        finalUrl=bulkFunctionType==='wifi_guest'?window.TocaquiDestinations.wifiUrl(bulkWifi.ssid,bulkWifi.password,bulkWifi.security,bulkWifi.confirmed):bulkFunctionType==='payment'?window.TocaquiDestinations.paymentUrl(bulkUrl):sanitizeUrl(bulkUrl);
                        if(!/^https:\/\//i.test(finalUrl)){showToast('Ingresa una URL HTTPS válida.','warning');return}
                    }else{
                        if(bulkPlaceId.trim().length<8){showToast('Ingresa un Google Place ID válido.','warning');return}
                        finalUrl='https://search.google.com/local/writereview?placeid='+encodeURIComponent(bulkPlaceId.trim());
                    }
                    const now=Date.now();
                    const client=clients.find(c=>c.id===bulkClientId);
                    const cards=selectedBulkCards.map(card=>{
                        const history=[...(card.history||[])];
                        if(finalUrl!==card.dynamicUrl)history.push({timestamp:now,type:'update',description:'Destino actualizado por activación masiva'});
                        if(bulkClientId&&bulkClientId!==card.clientId)history.push({timestamp:now,type:'assignment',description:'Asignada a cliente: '+(client?.name||bulkClientId)});
                        history.push({timestamp:now,type:'activation',description:'Activación masiva · '+bulkFunctionType});
                        return {
                            ...card,
                            status:'active',
                            clientId:bulkClientId||card.clientId||null,
                            businessName:bulkBusinessName.trim(),
                            businessAddress:bulkBusinessAddress.trim(),
                            placeId:bulkIsUrl?null:bulkPlaceId.trim(),
                            functionType:bulkIsUrl?'custom_url':bulkFunctionType,
                            destinationType:bulkFunctionType,
                            dynamicUrl:finalUrl,
                            updatedAt:now,
                            history
                        };
                    });
                    setBulkBusy(true);setBulkResult(null);
                    try{
                        const result=await bulkDeviceApi({action:'bulkActivate',credential,pin:bulkPin,cards});
                        const returned=(result.successes||[]).map(row=>row.card).filter(Boolean);
                        const byId=new Map(returned.map(card=>[card.id,card]));
                        if(returned.length){
                            setQrs(prev=>prev.map(card=>byId.get(card.id)||card));
                            last.current={...last.current,qrs:(last.current.qrs||[]).map(card=>byId.get(card.id)||card)};
                        }
                        setBulkResult({requested:result.requested||cards.length,successCount:result.successCount||0,failureCount:result.failureCount||0,failures:result.failures||[],at:Date.now()});
                        setBulkPin('');
                        if((result.failureCount||0)===0)showToast((result.successCount||0)+' tarjetas activadas correctamente.','success');
                        else showToast((result.successCount||0)+' correctas · '+(result.failureCount||0)+' con error.','warning');
                    }catch(e){
                        setBulkResult({requested:cards.length,successCount:0,failureCount:cards.length,failures:[{error:e.message||String(e)}],at:Date.now()});
                        showToast('No se completó la activación masiva: '+(e.message||e),'error');
                    }finally{setBulkBusy(false)}
                };

                const openBatchInPrint = batch => {
                    if (!batch) return;
                    setPrintComposition([]);
                    setSelectedQrIdsForSheet([]);
                    try{sessionStorage.setItem('tocaqui_print_locked_batch_v1',batch.id)}catch{}
                    setPrintMixBatchId(batch.id);
                    const format=batch.productType||'pvc-vertical';
                    if(format!==printConfig.templateType)setPrintMixTemplateId('');
                    setPrintConfig(prev=>format===prev.templateType?prev:{...prev,templateType:format,selectedTemplateId:null,customFrontBg:'',customBackBg:'',theme:'dark-neon'});
                    setPrintSelectionEntry(true);setAdminTab('print');
                };

                const handleCreateBatch = async event => {
                    event.preventDefault();
                    if (creatingBatch||!batchMetadataReady) return;
                    setCreatingBatch(true);
                    try {
                        const quantity=Number(count);
                        if(!Number.isInteger(quantity)||quantity<1||quantity>500)throw new Error('Cantidad inválida (1 a 500).');
                        if(TocaquiCustomFormats.parse(productType)&&!customFormats.some(f=>f.id===productType))throw Error('Selecciona un formato guardado en tu cuenta.');
                        const signature=JSON.stringify([batchName.trim(),productType,quantity]);
                        if(pendingReservationRequest.current?.signature!==signature)pendingReservationRequest.current={signature,id:crypto.randomUUID()};
                        const result=await workshopApi({action:'createBatchReservation',session:workshopSession,name:batchName.trim(),productType,quantity,requestId:pendingReservationRequest.current.id});
                        if(!result.batch?.batchId||!result.batch.reserved||result.batch.quantity!==quantity||!Array.isArray(result.cards)||result.cards.length)throw new Error('No se confirmó la reserva. Actualiza antes de reintentar.');
                        pendingReservationRequest.current=null;
                        setBatchMetadata(previous=>[...previous,result.batch]);
                        setCreateBatchOpen(false);setSelectedBatchId(result.batch.batchId);
                        setBatchName('Lote nuevo');
                        showToast('Reserva creada. Emite las tarjetas cuando estés listo.','success');
                    } catch(error){
                        showToast(error.message||'No se pudo crear la reserva.','error');
                    } finally {
                        setCreatingBatch(false);
                    }
                };

                return (
                    <div className="tocaqui-operation-page max-w-6xl mx-auto space-y-5">
                        <BackToDashboardButton />

                        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
                            <div>
                                <div className="text-[10px] uppercase tracking-[.18em] text-blue-300 font-bold mb-1">Fabricación & trazabilidad</div>
                                <h1 className="text-2xl font-bold text-white tracking-tight">Centro de Lotes</h1>
                                {fromPrint&&<button type="button" onClick={()=>setAdminTab('print')} className="text-sm text-cyan-300 mt-2">← Volver al Estudio A4</button>}
                                <p className="text-slate-400 text-sm mt-1">Crea, revisa y prepara lotes de tarjetas con TAG únicos antes de asignar diseños o destinos.</p>
                            </div>
                            <div className="text-xs text-slate-500">
                                <span className="text-white font-semibold">{batchGroups.length}</span> lotes · <span className="text-white font-semibold">{qrs.filter(q=>q.batchId).length}</span> tarjetas
                            </div>
                        </div>

                        <div className="rounded-2xl border border-slate-800 bg-slate-900/55 overflow-hidden">
                            <div className="studio-batch-list">
                                {createBatchOpen&&<TqTopDialog label="Crear nuevo lote" onClose={()=>{if(!creatingBatch)setCreateBatchOpen(false)}}><section className="studio-batch-create p-4 sm:p-5">
                                    <div className="mb-4">
                                        <div className="studio-modal-title"><h2 className="text-lg font-bold text-white">Crear nuevo lote</h2><button type="button" aria-label="Cerrar" disabled={creatingBatch} className="tq-dialog-close" onClick={()=>setCreateBatchOpen(false)}>×</button></div>
                                        <p className="text-[11px] text-slate-500 mt-1">Primero reserva la cantidad. Los TAG se generan al emitir las tarjetas desde el detalle.</p>
                                    </div>

                                    <form onSubmit={handleCreateBatch} className="space-y-4">
                                        <div>
                                            <label htmlFor="batch-name" className="block text-xs font-semibold text-slate-300 mb-1.5">Nombre del lote</label>
                                            <input id="batch-name" type="text" maxLength="80" required value={batchName} onChange={e=>setBatchName(e.target.value)} placeholder="Ej. Pedido Restaurante Tokio" className="w-full glass-input px-3.5 py-2.5 rounded-xl text-sm" />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Formato</label>
                                            <div className="tq-choice-table ">
                                                <button type="button" className="tq-custom-new" aria-label="Nuevo formato personalizado" onClick={()=>openFormatDialog(setProductType)}>＋ Nuevo formato personalizado</button>
                                                {Object.entries(formatMeta).map(([value,meta])=>(
                                                    <button key={value} type="button" aria-pressed={productType===value} onClick={()=>setProductType(value)} className={`rounded-xl border px-2 py-2.5 text-center ${productType===value?'border-blue-400 bg-blue-500/15 text-white':'border-slate-700 bg-slate-950/40 text-slate-400'}`}>
                                                        <i className={`fa-solid ${meta.icon} block mb-1 text-blue-300`}></i>
                                                        <span className="block text-[10px] font-semibold leading-tight">{meta.label}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div>
                                            <div className="flex items-center justify-between gap-2 mb-1.5">
                                                <label className="text-xs font-semibold text-slate-300">Cantidad</label>
                                                <span className="text-[10px] text-slate-500">{activeFormat.perSheet} por A4 · aprox. {estimatedSheets} hoja(s)</span>
                                            </div>
                                            <input type="number" min="1" max="500" value={count} onChange={e=>setCount(Math.max(1,Math.min(500,parseInt(e.target.value)||1)))} className="w-full glass-input px-3.5 py-2.5 rounded-xl font-mono text-lg font-bold" required />
                                            <div className="flex flex-wrap gap-1.5 mt-2">
                                                {[2,5,10,20,50,100,200].map(val=>(
                                                    <button key={val} type="button" onClick={()=>setCount(val)} className={`min-w-10 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border ${count===val?'border-blue-400 bg-blue-500/20 text-blue-200':'border-slate-700 text-slate-400'}`}>{val}</button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="rounded-xl bg-slate-950/45 border border-slate-800 px-3 py-2.5 flex items-center justify-between gap-3">
                                            <div>
                                                <div className="text-[10px] uppercase tracking-wider text-slate-500">Resumen</div>
                                                <div className="text-xs text-slate-300 mt-0.5">{count} tarjetas por emitir · {activeFormat.label}</div>
                                            </div>
                                            <div className="text-right">
                                                <div className="text-lg font-bold text-white">{estimatedSheets}</div>
                                                <div className="text-[9px] text-slate-500">A4 aprox.</div>
                                            </div>
                                        </div>

                                        {batchMetadataError&&<div role="alert" className="text-xs text-rose-300">No se pudo cargar la gestión de lotes: {batchMetadataError} <button type="button" onClick={()=>setBatchMetadataRetry(value=>value+1)} className="underline font-semibold">Reintentar</button></div>}

                                        <button type="submit" disabled={creatingBatch||!batchMetadataReady} className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold text-sm">
                                            {creatingBatch?<><i className="fa-solid fa-spinner fa-spin mr-2"></i>Creando reserva…</>:<><i className="fa-solid fa-layer-group mr-2"></i>Reservar lote de {count}</>}
                                        </button>
                                    </form>
                                </section></TqTopDialog>}

                                <section className="min-w-0">
                                    <div className="px-4 sm:px-5 py-3 border-b border-slate-800 flex items-center justify-between">
                                        <div>
                                            <h2 className="text-sm font-bold text-white">Lotes recientes</h2>
                                            <p className="text-[11px] text-slate-500">Pulsa un lote para ver su detalle.</p>
                                        </div><button type="button" className="studio-primary" onClick={()=>setCreateBatchOpen(true)}><i className="fa-solid fa-plus"/> Nuevo lote</button>
                                    </div>

                                    <div className="premium-toolbar">
                                        <input aria-label="Buscar lotes" placeholder="Buscar por nombre o ID" value={batchQuery} onChange={event=>setBatchQuery(event.target.value)} className="glass-input"/>
                                        <InternalSelect label="Estado del lote" value={batchProgress} onChange={setBatchProgress} options={[["all","Todos los estados"],["reserved","Sin emitir"],["pending","Sin activaciones"],["partial","En progreso"],["active","Completos"]]} />
                                        <InternalSelect label="Archivo del lote" value={batchArchiveFilter} onChange={setBatchArchiveFilter} options={[["active","Lotes vigentes"],["archived","Archivados"],["all","Todos los lotes"]]} />
                                        <InternalSelect label="Filtrar lotes por producto" value={batchProductFilter} onChange={setBatchProductFilter} options={[["all","Todos los productos"],...Object.entries(formatMeta).map(([id,meta])=>[id,meta.label])]} />
                                        <InternalSelect label="Filtrar lotes desde fecha" value={batchDateFilter} onChange={setBatchDateFilter} options={batchDateOptions}/>
                                        <button type="button" className="premium-toggle" aria-pressed={batchLayout==='grid'} onClick={()=>setBatchLayout(value=>value==='grid'?'list':'grid')}>Vista de tarjetas</button>
                                    </div>
                                    {visibleBatches.length ? (
                                        <div className={batchLayout==='grid'?'premium-batch-grid':'divide-y divide-slate-800'}>
                                            {visibleBatches.map(batch=>{
                                                const meta=formatMeta[batch.productType]||formatMeta['pvc-vertical'];
                                                const active=batch.cards.filter(card=>card.status==='active').length;
                                                const pending=batch.cards.length-active;
                                                return (
                                                    <button type="button" key={batch.id} onClick={()=>setSelectedBatchId(batch.id)} className="w-full px-4 sm:px-5 py-3.5 text-left hover:bg-slate-800/35 transition-colors">
                                                        <div className="grid grid-cols-[1fr_auto] gap-3 items-center">
                                                            <div className="min-w-0">
                                                                <div className="flex flex-wrap items-center gap-2">
                                                                    <span className="text-sm font-semibold text-white truncate">{batch.name}</span>
                                                                    <span className="text-[9px] rounded-full border border-slate-700 px-2 py-0.5 text-slate-400">{meta.label}</span>
                                                                </div>
                                                                <div className="text-[10px] text-slate-500 font-mono mt-1 truncate">{batch.id}</div>
                                                                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] mt-1.5">
                                                                    <span className="text-slate-300">{batch.reserved?batch.quantity:batch.cards.length} {batch.reserved?'unidades reservadas':'TAG emitidos'}</span>
                                                                    {batch.reserved?<span className="text-amber-300 font-semibold">Sin emitir</span>:<><span className="text-emerald-300">{active} activas</span><span className="text-amber-300">{pending} pendientes</span></>}
                                                                    {batch.archived&&<span className="text-slate-400">Archivado</span>}
                                                                    <span className="text-slate-500">{batch.createdAt?new Date(batch.createdAt).toLocaleDateString('es-CL'):'Sin fecha'}</span>
                                                                </div>
                                                            </div>
                                                            <i className="fa-solid fa-chevron-right text-slate-600"></i>
                                                        </div>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    ) : (
                                        <div className="p-8 text-center text-sm text-slate-500">{batchGroups.length?"No hay lotes con estos filtros.":"Aún no hay lotes creados."}</div>
                                    )}
                                </section>
                            </div>
                        </div>

                        

                        {selectedBatch && (
                            <div className="fixed inset-0 z-[90] bg-black/65 backdrop-blur-sm no-print" onClick={()=>setSelectedBatchId('')}>
                                <aside role="dialog" aria-modal="true" aria-label="Detalle del lote" className="absolute inset-0 w-full bg-slate-950 overflow-y-auto overscroll-contain" onClick={e=>e.stopPropagation()}>
                                    <div className="sticky top-0 z-20 bg-slate-950/95 backdrop-blur border-b border-slate-800">
                                        <div className="px-4 sm:px-5 py-4 flex items-center justify-between gap-3">
                                            <div className="min-w-0">
                                                <div className="text-[10px] uppercase tracking-[.18em] text-blue-300 font-bold">Centro operativo del lote</div>
                                                <h3 className="text-lg font-bold text-white truncate mt-0.5">{selectedBatch.name}</h3>
                                                <div className="text-[10px] font-mono text-slate-500 truncate mt-0.5">{selectedBatch.id}</div>
                                            </div>
                                            <button type="button" autoFocus aria-label="Cerrar detalle del lote" onClick={()=>setSelectedBatchId('')} className="w-9 h-9 rounded-xl bg-slate-800 text-slate-300"><i className="fa-solid fa-xmark"></i></button>
                                        </div>
                                        <div className="px-3 sm:px-5 overflow-x-auto">
                                            <div className="flex min-w-max gap-1 pb-2">
                                                {[
                                                    ['summary','Resumen','fa-list-check'],
                                                    ['edit','Editar','fa-pen'],
                                                    ['history','Historial','fa-clock-rotate-left'],
                                                    ['distribution','Distribución','fa-swatchbook'],
                                                    ['activation','Activación','fa-bolt'],
                                                    ['print','Impresión','fa-print'],
                                                    ['verification','Verificación','fa-shield-halved']
                                                ].filter(tab=>!selectedBatch.reserved||['summary','edit','history'].includes(tab[0])).map(tab=>(
                                                    <button key={tab[0]} type="button" onClick={()=>setSelectedBatchTab(tab[0])}
                                                        className={selectedBatchTab===tab[0]?'px-3 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold':'px-3 py-2 rounded-lg text-slate-400 hover:bg-slate-800 text-xs font-semibold'}>
                                                        <i className={'fa-solid '+tab[2]+' mr-1.5'}></i>{tab[1]}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {(()=>{
                                        const meta=formatMeta[selectedBatch.productType]||formatMeta['pvc-vertical'];
                                        const total=selectedBatch.reserved?selectedBatch.quantity:selectedBatch.cards.length;
                                        const active=selectedBatch.cards.filter(card=>card.status==='active').length;
                                        const pending=total-active;
                                        const clientCount=new Set(selectedBatch.cards.map(card=>card.clientId).filter(Boolean)).size;
                                        const uniqueTags=new Set(selectedBatch.cards.map(card=>card.trackingCode||card.id)).size;
                                        const duplicateTags=selectedBatch.reserved?0:Math.max(0,total-uniqueTags);
                                        const distributionPercent=total?Math.round(distributedCards.length/total*100):0;
                                        return (
                                            <div className="p-4 sm:p-5">
                                                {selectedBatchTab==='summary'&&(
                                                    <div className="space-y-5">
                                                        {selectedBatch.reserved&&<p className="rounded-xl border border-cyan-500/30 p-3 text-sm text-cyan-200">Reserva sin TAG emitidos. Puedes cambiar la cantidad o eliminarla antes de generar las tarjetas.</p>}
                                                        <div className="grid grid-cols-4 gap-3 border-b border-slate-800 pb-5">
                                                            <div><div className="text-2xl font-bold text-white">{total}</div><div className="text-[10px] text-slate-500">Tarjetas</div></div>
                                                            <div><div className="text-2xl font-bold text-emerald-300">{active}</div><div className="text-[10px] text-slate-500">Activas</div></div>
                                                            <div><div className="text-2xl font-bold text-amber-300">{pending}</div><div className="text-[10px] text-slate-500">Pendientes</div></div>
                                                            <div><div className="text-2xl font-bold text-cyan-300">{distributedCards.length}</div><div className="text-[10px] text-slate-500">Con diseño</div></div>
                                                        </div>

                                                        <div className="divide-y divide-slate-800 text-sm">
                                                            <div className="py-3 flex justify-between gap-3"><span className="text-slate-500">Formato</span><span className="text-slate-200 font-semibold">{meta.label}</span></div>
                                                            <div className="py-3 flex justify-between gap-3"><span className="text-slate-500">Hojas A4 estimadas</span><span className="text-slate-200">{Math.ceil(total/meta.perSheet)}</span></div>
                                                            <div className="py-3 flex justify-between gap-3"><span className="text-slate-500">Creado</span><span className="text-slate-200">{selectedBatch.createdAt?new Date(selectedBatch.createdAt).toLocaleString('es-CL'):'Sin fecha'}</span></div>
                                                            <div className="py-3 flex justify-between gap-3"><span className="text-slate-500">Clientes asociados</span><span className="text-slate-200">{clientCount}</span></div>
                                                            <div className="py-3 flex justify-between gap-3"><span className="text-slate-500">Identidades TAG</span><span className={duplicateTags?'text-rose-300 font-semibold':'text-emerald-300 font-semibold'}>{selectedBatch.reserved?'Aún no emitidas':duplicateTags?duplicateTags+' duplicado(s)':'Todos únicos'}</span></div>
                                                        </div>

                                                        <div className="flex flex-col sm:flex-row gap-2 pt-1">
                                                            <button type="button" onClick={()=>setSelectedBatchTab('edit')} className="flex-1 rounded-xl border border-blue-500/40 px-4 py-3 text-sm font-bold text-blue-200 tq-action-edit"><i className="fa-solid fa-pen mr-2"></i>Editar lote</button>
                                                            {selectedBatch.reserved&&!selectedBatch.archived&&<button type="button" disabled={!batchMetadataReady||batchManageBusy} onClick={()=>{setSelectedBatchTab('edit');setBatchConfirmAction('issue')}} className="flex-1 rounded-xl bg-cyan-600 disabled:opacity-40 px-4 py-3 text-sm font-bold text-white">Emitir tarjetas</button>}
                                                            {!selectedBatch.reserved&&<button type="button" onClick={()=>setSelectedBatchTab('distribution')} className="flex-1 rounded-xl bg-cyan-600 hover:bg-cyan-500 px-4 py-3 text-sm font-bold text-white">Distribuir diseños</button>}
                                                            {!selectedBatch.reserved&&<button type="button" onClick={()=>setSelectedBatchTab('activation')} className="flex-1 rounded-xl bg-blue-600 hover:bg-blue-500 px-4 py-3 text-sm font-bold text-white">Activar tarjetas</button>}
                                                        </div>
                                                    </div>
                                                )}

                                                {selectedBatchTab==='edit'&&(
                                                    <div className="space-y-4">
                                                        <div><h4 className="text-base font-bold text-white">Editar lote</h4><p className="text-xs text-slate-400 mt-1">Los identificadores, números y enlaces de las tarjetas se conservan.</p></div>
                                                        {batchMetadataError&&<p role="alert" className="text-rose-300 text-sm">No está disponible la gestión de lotes: {batchMetadataError}</p>}
                                                        <label className="block text-xs text-slate-300">Nombre<input className="glass-input w-full mt-1" maxLength="80" value={batchEditName} onChange={e=>setBatchEditName(e.target.value)}/></label>
                                                        <label className="block text-xs text-slate-300">Descripción<textarea className="glass-input w-full mt-1" maxLength="1000" value={batchDescription} onChange={e=>setBatchDescription(e.target.value)}/></label>
                                                        <label className="block text-xs text-slate-300">Observaciones<textarea className="glass-input w-full mt-1" maxLength="2000" value={batchNotes} onChange={e=>setBatchNotes(e.target.value)}/></label>
                                                        <button type="button" disabled={!batchMetadataReady||batchManageBusy||!batchEditName.trim()||(selectedBatch.reserved&&selectedBatch.archived)} onClick={()=>manageBatch('edit',{name:batchEditName.trim(),description:batchDescription,notes:batchNotes})} className="w-full rounded-xl bg-blue-600 disabled:opacity-40 px-4 py-3 text-sm font-bold text-white">{batchManageBusy?'Guardando…':'Guardar cambios'}</button>
                                                        <div className="border-t border-slate-800 pt-4 space-y-2"><label className="block text-xs text-slate-300">Cantidad total de tarjetas<input type="number" min={selectedBatch.reserved?1:selectedBatch.cards.length} max="500" step="1" className="glass-input w-full mt-1" value={batchTargetQuantity} onChange={e=>setBatchTargetQuantity(Number(e.target.value))}/></label><p className="text-xs text-slate-400">{selectedBatch.reserved?'Puedes aumentar o reducir la reserva antes de emitir las tarjetas.':'Solo se permite aumentar la cantidad. Las tarjetas existentes conservan sus identificadores y enlaces.'}</p><button type="button" disabled={!batchMetadataReady||batchManageBusy||selectedBatch.archived||!Number.isInteger(batchTargetQuantity)||batchTargetQuantity<1||batchTargetQuantity>500||(selectedBatch.reserved?batchTargetQuantity===selectedBatch.quantity:batchTargetQuantity<=selectedBatch.cards.length)} onClick={()=>manageBatch('resize',{quantity:batchTargetQuantity})} className="w-full rounded-xl border border-blue-500/40 disabled:opacity-40 px-4 py-3 text-sm font-bold text-blue-200">{selectedBatch.reserved?'Guardar cantidad':'Agregar '+Math.max(0,batchTargetQuantity-selectedBatch.cards.length)+' tarjetas'}</button></div>
                                                        {!selectedBatch.reserved&&!batchConfirmAction&&<button type="button" disabled={!batchMetadataReady||batchManageBusy} onClick={()=>{setBatchDeleteText('');setBatchConfirmAction('delete')}} className="w-full rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm font-bold text-rose-200 tq-action-danger">Eliminar lote</button>}
                                                        {selectedBatch.reserved&&!batchConfirmAction&&<div className="flex gap-2"><button type="button" disabled={batchManageBusy||selectedBatch.archived} onClick={()=>setBatchConfirmAction('issue')} className="flex-1 rounded-xl bg-cyan-600 disabled:opacity-40 px-4 py-3 text-sm font-bold text-white">Emitir tarjetas</button><button type="button" disabled={batchManageBusy} onClick={()=>setBatchConfirmAction('delete')} className="flex-1 rounded-xl border border-rose-500/40 px-4 py-3 text-sm text-rose-200">Eliminar reserva</button></div>}
                                                        {!batchConfirmAction?<button type="button" disabled={!batchMetadataReady||batchManageBusy} onClick={()=>setBatchConfirmAction(selectedBatch.archived?'restore':'archive')} className="w-full rounded-xl border border-slate-700 disabled:opacity-40 px-4 py-3 text-sm text-slate-200">{selectedBatch.archived?'Restaurar lote':'Archivar lote'}</button>:<div role="alert" className="rounded-xl border border-amber-500/30 p-4 text-sm text-amber-100"><p>{batchConfirmAction==='issue'?'Al emitir se generan los TAG permanentes. La eliminación posterior requiere confirmación y tarjetas sin activar. ¿Continuar?':batchConfirmAction==='delete'?'¿Eliminar definitivamente este lote y sus tarjetas?':`¿${batchConfirmAction==='archive'?'Archivar':'Restaurar'} este lote?`}</p>{batchConfirmAction==='delete'&&<input className="glass-input w-full mt-3" autoComplete="off" placeholder="ELIMINAR LOTE" value={batchDeleteText} onChange={e=>setBatchDeleteText(e.target.value)}/>}<div className="flex gap-2 mt-3"><button type="button" disabled={batchManageBusy||(batchConfirmAction==='delete'&&batchDeleteText!=='ELIMINAR LOTE')} onClick={()=>manageBatch(batchConfirmAction,batchConfirmAction==='delete'?{confirmation:batchDeleteText}:{})} className="rounded-lg bg-blue-600 px-3 py-2">Confirmar</button><button type="button" onClick={()=>setBatchConfirmAction('')} className="rounded-lg border border-slate-600 px-3 py-2">Cancelar</button></div></div>}
                                                    </div>
                                                )}

                                                {selectedBatchTab==='history'&&(
                                                    <div className="space-y-4"><div><h4 className="text-base font-bold text-white">Historial del lote</h4><p className="text-xs text-slate-400 mt-1">Se muestran las modificaciones registradas desde la incorporación de esta gestión.</p></div>
                                                        {!batchMetadataReady&&<p className="text-sm text-slate-400">La gestión de lotes no está disponible.</p>}
                                                        {batchMetadataReady&&batchHistoryStatus==='loading'&&<p className="text-sm text-slate-400">Cargando historial…</p>}
                                                        {batchMetadataReady&&batchHistoryStatus==='error'&&<p role="alert" className="text-sm text-rose-300">No se pudo cargar el historial. Cierra y vuelve a abrir esta pestaña para reintentar.</p>}
                                                        {batchMetadataReady&&batchHistoryStatus==='ready'&&(batchHistory.length?<ul className="divide-y divide-slate-800">{batchHistory.map(event=><li key={event.id} className="py-3"><div className="text-sm text-slate-100">{({createReservation:'Reserva creada',edit:'Información actualizada',archive:'Lote archivado',restore:'Lote restaurado',resize:'Cantidad modificada',issue:'Tarjetas emitidas',delete:'Reserva eliminada'})[event.operation]||'Modificación del lote'}</div><div className="text-xs text-slate-500 mt-1">{event.createdAt?new Date(event.createdAt).toLocaleString('es-CL'):'Sin fecha'}</div></li>)}</ul>:<p className="text-sm text-slate-400">Aún no hay modificaciones registradas.</p>)}
                                                    </div>
                                                )}

                                                {selectedBatchTab==='distribution'&&(
                                                    <div className="space-y-5">
                                                        <div className="flex items-end justify-between gap-3 border-b border-slate-800 pb-4">
                                                            <div>
                                                                <h4 className="text-base font-bold text-white">Distribución de diseños</h4>
                                                                <p className="text-xs text-slate-500 mt-1">Asigna plantillas a TAG únicos sin modificar su QR ni su destino.</p>
                                                            </div>
                                                            <div className="text-right">
                                                                <div className="text-xl font-bold text-cyan-300">{distributedCards.length}/{total}</div>
                                                                <div className="text-[10px] text-slate-500">{distributionPercent}% distribuido</div>
                                                            </div>
                                                        </div>

                                                        <div className="grid grid-cols-1 sm:grid-cols-[1fr_110px] gap-2">
                                                            <TocaquiPicker
                                                                label="Plantilla"
                                                                value={distributionTemplateId}
                                                                onChange={setDistributionTemplateId}
                                                                placeholder="Seleccionar plantilla"
                                                                searchPlaceholder="Buscar plantilla…"
                                                                tone="violet"
                                                                icon="fa-swatchbook"
                                                                options={[{value:'',label:'Sin plantilla seleccionada',subLabel:'Elige un diseño para distribuir',icon:'fa-ban'},...selectedBatchTemplates.map(t=>({value:t.id,label:t.name,subLabel:t.category,thumb:t.frontBg}))]}
                                                            />
                                                            <input type="number" min="1" max={Math.max(1,undistributedCards.length)} value={distributionQty} onChange={e=>setDistributionQty(Math.max(1,Number(e.target.value)||1))} className="glass-input rounded-xl px-3 py-3 text-center font-bold" />
                                                        </div>
                                                        <div className="flex flex-wrap gap-1.5">
                                                            {[2,5,10,20,50,100,200].filter(n=>n<=Math.max(undistributedCards.length,2)).map(n=><button key={n} type="button" onClick={()=>setDistributionQty(Math.min(n,Math.max(1,undistributedCards.length)))} className="rounded-lg border border-slate-700 px-2.5 py-1.5 text-[11px] text-slate-300">{n}</button>)}
                                                            {undistributedCards.length>0&&<button type="button" onClick={()=>setDistributionQty(undistributedCards.length)} className="rounded-lg border border-cyan-500/30 px-2.5 py-1.5 text-[11px] text-cyan-300">Restantes {undistributedCards.length}</button>}
                                                        </div>
                                                        <button type="button" disabled={distributionBusy||!distributionTemplateId||!undistributedCards.length} onClick={applyDistribution} className="w-full rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 px-4 py-3 text-sm font-bold text-white">
                                                            {distributionBusy?'Guardando…':'Asignar '+Math.min(Number(distributionQty)||1,undistributedCards.length)+' diseño(s)'}
                                                        </button>

                                                        <div className="border-t border-slate-800 pt-3">
                                                            <div className="flex items-center justify-between mb-2">
                                                                <span className="text-[11px] uppercase tracking-wider font-bold text-slate-500">Distribución actual</span>
                                                                {distributionGroups.length>0&&<button type="button" onClick={clearDistribution} disabled={distributionBusy} className="text-[11px] text-rose-300">Limpiar todo</button>}
                                                            </div>
                                                            {distributionGroups.length ? (
                                                                <div className="divide-y divide-slate-800">
                                                                    {distributionGroups.map(group=>(
                                                                        <div key={group.templateId} className="py-3 flex items-center justify-between gap-3">
                                                                            <div className="min-w-0"><div className="text-sm font-semibold text-white truncate">{group.name}</div><div className="text-[10px] text-slate-500">{group.count} TAG asignado(s)</div></div>
                                                                            <div className="flex items-center gap-1"><button type="button" aria-label={'Quitar una tarjeta de '+group.name} onClick={()=>changeDistributionGroup(group.templateId,-1)} disabled={distributionBusy} className="w-8 h-8 rounded-lg border border-slate-700 text-slate-200 disabled:opacity-40">−</button><span className="w-8 text-center text-lg font-bold text-cyan-300">{group.count}</span><button type="button" aria-label={'Agregar una tarjeta a '+group.name} onClick={()=>changeDistributionGroup(group.templateId,1)} disabled={distributionBusy||!undistributedCards.length} className="w-8 h-8 rounded-lg border border-slate-700 text-slate-200 disabled:opacity-40">+</button><button type="button" aria-label={'Quitar todas las tarjetas de '+group.name} onClick={()=>removeDistributionGroup(group.templateId)} disabled={distributionBusy} className="w-8 h-8 rounded-lg text-rose-300 hover:bg-rose-500/10"><i className="fa-solid fa-xmark"></i></button></div>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            ) : <div className="py-6 text-center text-xs text-slate-500">Todavía no has distribuido diseños en este lote.</div>}
                                                        </div>
                                                    </div>
                                                )}

                                                {selectedBatchTab==='activation'&&(
                                                    <div className="space-y-5">
                                                        <div className="border-b border-slate-800 pb-4">
                                                            <div className="flex items-end justify-between gap-3">
                                                                <div><h4 className="text-base font-bold text-white">Activación masiva</h4><p className="text-xs text-slate-500 mt-1">Selecciona cualquier cantidad y aplica un mismo negocio/destino sin cambiar los TAG.</p></div>
                                                                <div className="text-right"><div className="text-xl font-bold text-blue-300">{bulkSelectedIds.length}</div><div className="text-[10px] text-slate-500">seleccionadas</div></div>
                                                            </div>
                                                        </div>

                                                        <div>
                                                            <div className="text-[11px] font-semibold text-slate-400 mb-2">Cantidad rápida</div>
                                                            <div className="flex flex-wrap gap-1.5">
                                                                {[2,5,10,20,50,100,200].filter(n=>n<=Math.max(selectedBatch.cards.length,2)).map(n=><button key={n} type="button" onClick={()=>selectBulkCount(n)} className="rounded-lg border border-slate-700 px-2.5 py-1.5 text-[11px] text-slate-300">{n}</button>)}
                                                                <button type="button" onClick={()=>selectBulkCount('all')} className="rounded-lg border border-blue-500/30 px-2.5 py-1.5 text-[11px] text-blue-300">Todo pendiente</button>
                                                                <button type="button" onClick={()=>setBulkSelectedIds(selectedBatch.cards.map(card=>card.id))} className="rounded-lg border border-violet-500/30 px-2.5 py-1.5 text-[11px] text-violet-300">Todo el lote</button>
                                                            </div>
                                                            <div className="grid grid-cols-[110px_1fr] gap-2 mt-2">
                                                                <input type="number" min="1" max={selectedBatch.cards.length} value={bulkPickQty} onChange={e=>setBulkPickQty(Math.max(1,Math.min(selectedBatch.cards.length,Number(e.target.value)||1)))} className="glass-input rounded-xl px-3 py-2.5 text-center text-sm font-bold"/>
                                                                <button type="button" onClick={()=>selectBulkCount(bulkPickQty)} className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs font-semibold text-slate-200">Seleccionar cantidad</button>
                                                            </div>
                                                            {distributionGroups.length>0&&<div className="flex flex-wrap gap-1.5 mt-2">{distributionGroups.map(group=><button key={group.templateId} type="button" onClick={()=>selectBulkByTemplate(group.templateId)} className="rounded-lg bg-slate-800 px-2.5 py-1.5 text-[10px] text-slate-300">{group.name} · {group.count}</button>)}</div>}
                                                            {bulkSelectedIds.length>0&&<div className="mt-2 text-[10px] text-slate-500 truncate">TAG: {bulkSelectedIds.slice(0,8).map(id=>cardNumber(selectedBatch.cards.find(c=>c.id===id)||{id})).join(', ')}{bulkSelectedIds.length>8?' …':''}</div>}
                                                        </div>

                                                        <div className="border-t border-slate-800 pt-4 space-y-3">
                                                            <TocaquiPicker
                                                                label="Cliente"
                                                                value={bulkClientId}
                                                                onChange={setBulkClientId}
                                                                placeholder="Sin cliente / asignar después"
                                                                searchPlaceholder="Buscar cliente o empresa…"
                                                                tone="blue"
                                                                icon="fa-user"
                                                                options={[{value:'',label:'Sin cliente',subLabel:'Asignar después',icon:'fa-user-slash'},...clients.map(c=>({value:c.id,label:c.name,subLabel:c.company||c.email||c.phone,icon:'fa-user-tie'}))]}
                                                            />
                                                            <input value={bulkBusinessName} onChange={e=>setBulkBusinessName(e.target.value)} className="glass-input w-full rounded-xl px-3 py-3 text-sm" placeholder="Nombre del negocio"/>
                                                            <input value={bulkBusinessAddress} onChange={e=>setBulkBusinessAddress(e.target.value)} className="glass-input w-full rounded-xl px-3 py-3 text-sm" placeholder="Dirección (opcional)"/>
                                                        </div>

                                                        <div className="border-t border-slate-800 pt-4">
                                                            <div className="tq-choice-table ">
                                                                {[
                                                                    ['custom_url','URL / Menú'],
                                                                    ['wifi_guest','Wi-Fi'],
                                                                    ['payment','Pago'],
                                                                    ['google_review','Google'],
                                                                    ['review_gate','Experiencia']
                                                                ].map(fn=><button key={fn[0]} type="button" aria-pressed={bulkFunctionType===fn[0]} onClick={()=>{if(bulkFunctionType!==fn[0]){setBulkUrl('');setBulkWifi({ssid:'',password:'',security:'WPA',confirmed:false});}setBulkFunctionType(fn[0]);}} className={bulkFunctionType===fn[0]?'rounded-xl border border-blue-400 bg-blue-500/15 px-2 py-3 text-xs font-bold text-white':'rounded-xl border border-slate-700 px-2 py-3 text-xs font-semibold text-slate-400'}>{fn[1]}</button>)}
                                                            </div>
                                                            {bulkFunctionType==='wifi_guest'?<WifiFields value={bulkWifi} onChange={setBulkWifi}/>:['custom_url','payment'].includes(bulkFunctionType)
                                                                ? <input type="url" value={bulkUrl} onChange={e=>setBulkUrl(e.target.value)} className="glass-input w-full rounded-xl px-3 py-3 text-xs font-mono mt-3" placeholder={bulkFunctionType==='payment'?'https://mpago.la/…':'https://menu.negocio.cl'}/>
                                                                : <input value={bulkPlaceId} onChange={e=>setBulkPlaceId(e.target.value)} className="glass-input w-full rounded-xl px-3 py-3 text-xs font-mono mt-3" placeholder="Google Place ID"/>
                                                            }
                                                        </div>

                                                        <div className="border-t border-slate-800 pt-4 space-y-3">
                                                            <input type="password" inputMode="numeric" maxLength="4" value={bulkPin} onChange={e=>setBulkPin(e.target.value.replace(/\D/g,'').slice(0,4))} className="glass-input w-full rounded-xl px-3 py-3 text-center text-xl tracking-[0.5em] font-mono font-bold" placeholder="••••"/>
                                                            <button type="button" onClick={activateSelectedBatchCards} disabled={bulkBusy||!bulkSelectedIds.length} className="w-full rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 px-4 py-3.5 text-sm font-bold text-white">
                                                                {bulkBusy?<><i className="fa-solid fa-spinner fa-spin mr-2"></i>Activando {bulkSelectedIds.length}…</>:<>Activar {bulkSelectedIds.length} tarjeta(s)</>}
                                                            </button>
                                                            <p className="text-[10px] text-slate-500 text-center">Una sola autorización · cada TAG conserva su QR fijo e identidad individual.</p>
                                                        </div>

                                                        {bulkResult&&(
                                                            <div className="border-t border-slate-800 pt-4">
                                                                <div className="grid grid-cols-3 gap-3 text-center">
                                                                    <div><div className="text-lg font-bold text-white">{bulkResult.requested}</div><div className="text-[10px] text-slate-500">Solicitadas</div></div>
                                                                    <div><div className="text-lg font-bold text-emerald-300">{bulkResult.successCount}</div><div className="text-[10px] text-slate-500">Correctas</div></div>
                                                                    <div><div className="text-lg font-bold text-rose-300">{bulkResult.failureCount}</div><div className="text-[10px] text-slate-500">Fallidas</div></div>
                                                                </div>
                                                                {bulkResult.failureCount>0&&<div className="mt-3 text-[10px] text-rose-300">{(bulkResult.failures||[]).slice(0,5).map((f,i)=><div key={i}>{f.id||'Operación'} · {f.error}</div>)}</div>}
                                                            </div>
                                                        )}
                                                    </div>
                                                )}

                                                {selectedBatchTab==='print'&&(
                                                    <div className="space-y-5">
                                                        <div className="border-b border-slate-800 pb-4">
                                                            <h4 className="text-base font-bold text-white">Preparar impresión</h4>
                                                            <p className="text-xs text-slate-500 mt-1">El Estudio A4 utilizará automáticamente la plantilla asignada a cada TAG. La Composición Mixta sigue disponible como ajuste manual.</p>
                                                        </div>
                                                        <div className="grid grid-cols-3 gap-4">
                                                            <div><div className="text-2xl font-bold text-white">{total}</div><div className="text-[10px] text-slate-500">Total</div></div>
                                                            <div><div className="text-2xl font-bold text-cyan-300">{distributedCards.length}</div><div className="text-[10px] text-slate-500">Con diseño</div></div>
                                                            <div><div className="text-2xl font-bold text-amber-300">{undistributedCards.length}</div><div className="text-[10px] text-slate-500">Sin diseño</div></div>
                                                        </div>
                                                        {undistributedCards.length>0&&<div className="text-xs text-amber-200 border-l-2 border-amber-400 pl-3">Las tarjetas sin diseño usarán el estilo actual del Estudio A4. Puedes distribuirlas antes de imprimir.</div>}
                                                        <button type="button" onClick={()=>openBatchInPrint(selectedBatch)} className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-3.5 text-sm font-bold text-white"><i className="fa-solid fa-print mr-2"></i>Abrir lote en Estudio A4</button>
                                                    </div>
                                                )}

                                                {selectedBatchTab==='verification'&&(
                                                    <div className="space-y-5">
                                                        <div className="border-b border-slate-800 pb-4">
                                                            <h4 className="text-base font-bold text-white">Verificación del lote</h4>
                                                            <p className="text-xs text-slate-500 mt-1">Control automático de identidad, distribución y estado de activación.</p>
                                                        </div>
                                                        <div className="divide-y divide-slate-800">
                                                            <div className="py-3 flex items-center justify-between gap-3"><span className="text-sm text-slate-300">TAG únicos</span><span className={duplicateTags?'text-rose-300 font-bold':'text-emerald-300 font-bold'}>{uniqueTags}/{total} {duplicateTags?'· '+duplicateTags+' duplicado(s)':'· OK'}</span></div>
                                                            <div className="py-3 flex items-center justify-between gap-3"><span className="text-sm text-slate-300">Distribución visual</span><span className={undistributedCards.length?'text-amber-300 font-bold':'text-emerald-300 font-bold'}>{distributedCards.length}/{total}</span></div>
                                                            <div className="py-3 flex items-center justify-between gap-3"><span className="text-sm text-slate-300">Activación</span><span className={pending?'text-amber-300 font-bold':'text-emerald-300 font-bold'}>{active}/{total}</span></div>
                                                            <div className="py-3 flex items-center justify-between gap-3"><span className="text-sm text-slate-300">Pendientes</span><span className={pending?'text-amber-300 font-bold':'text-emerald-300 font-bold'}>{pending}</span></div>
                                                        </div>
                                                        {bulkResult&&(
                                                            <div className="border-t border-slate-800 pt-4">
                                                                <div className="text-[11px] uppercase tracking-wider font-bold text-slate-500 mb-2">Última operación masiva</div>
                                                                <div className="flex items-center justify-between text-sm"><span className="text-slate-300">{bulkResult.requested} solicitadas</span><span className={bulkResult.failureCount?'text-amber-300':'text-emerald-300'}>{bulkResult.successCount} correctas · {bulkResult.failureCount} fallidas</span></div>
                                                            </div>
                                                        )}
                                                        <div className={duplicateTags||pending||undistributedCards.length?'text-xs text-amber-200 border-l-2 border-amber-400 pl-3':'text-xs text-emerald-200 border-l-2 border-emerald-400 pl-3'}>
                                                            {duplicateTags?'Revisa identidades duplicadas antes de fabricar.':pending||undistributedCards.length?'El lote es válido, pero todavía tiene trabajo pendiente.':'Lote completo: TAG únicos, diseños distribuidos y todas las tarjetas activas.'}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })()}
                                </aside>
                            </div>
                        )}
                    </div>
                );
            };

            // Keep the batch editor mounted while App state changes, while reading the latest data.
            const batchViewLatest=useRef(BatchView);
            batchViewLatest.current=BatchView;
            const StableBatchView=useMemo(()=>function StableBatchView(){return batchViewLatest.current();},[]);

            // 3. QR MANAGEMENT VIEW
            const QRManagementView = () => {
                const [search, setSearch] = useState(inventoryRoute.search);
                const [statusFilter, setStatusFilter] = useState(inventoryRoute.status);
                const [activityFilter,setActivityFilter] = useState(inventoryRoute.activity);
                const [batchFilter, setBatchFilter] = useState('all');
                const [batchPickerOpen, setBatchPickerOpen] = useState(false);
                const [batchSearch, setBatchSearch] = useState('');
                const [cardPage, setCardPage] = useState(1);
                const [nfcProgrammerOpen, setNfcProgrammerOpen] = useState(false);
                const [nfcProgrammerBatchId, setNfcProgrammerBatchId] = useState('');
                const [nfcProgrammerIndex, setNfcProgrammerIndex] = useState(0);
                const [nfcProgrammerBusy, setNfcProgrammerBusy] = useState(false);
                const pageSize = 20;

                const batchStats = useMemo(()=>{
                    const map=new Map();
                    for(const q of qrs){const id=q.batchId||'legacy';const b=map.get(id)||{id,name:q.batchName||(id==='legacy'?'Tarjetas anteriores':id),total:0,pending:0,active:0};b.total++;if(q.status==='active')b.active++;else if(q.status==='pending')b.pending++;map.set(id,b)}
                    return [...map.values()];
                },[qrs]);
                const batchOptions=batchStats.map(b=>b.id);
                const clientsById=useMemo(()=>new Map(clients.map(c=>[c.id,c])),[clients]);
                const filteredBatchStats = useMemo(() => {
                    const term=batchSearch.trim().toLowerCase();
                    if(!term)return batchStats;
                    return batchStats.filter(batch=>[batch.name,batch.id].some(v=>String(v||'').toLowerCase().includes(term)));
                }, [batchStats,batchSearch]);

                const filteredQrs = useMemo(() => {
                    const term=search.trim().toLowerCase();
                    return qrs.filter(q => {
                        if(activityFilter==='scanned'&&getCardScans(q)===0)return false;
                        if(activityFilter==='activated'&&!(Array.isArray(q.history)&&q.history.some(event=>event?.type==='activation')))return false;
                        const client=clientsById.get(q.clientId);
                        const matchCode = !term || [q.id,q.serialNumber,q.trackingCode,q.businessName,q.batchName,q.batchId,client?.name]
                            .some(value=>String(value||'').toLowerCase().includes(term));
                        const matchStatus = statusFilter === 'all' || q.status === statusFilter;
                        const matchBatch = batchFilter === 'all' || (q.batchId || 'legacy') === batchFilter;
                        return matchCode && matchStatus && matchBatch;
                    });
                }, [qrs, clients, search, statusFilter, batchFilter, activityFilter, serverAnalytics.perCard]);

                useEffect(()=>{setCardPage(1)},[search,statusFilter,batchFilter,activityFilter]);
                const [folderCardId,setFolderCardId]=useState(null);
                const cardFolders=useMemo(()=>{const groups=new Map();filteredQrs.forEach(q=>{const id=q.batchId||'legacy';if(!groups.has(id))groups.set(id,{id,name:q.batchName||'Tarjetas anteriores',cards:[]});groups.get(id).cards.push(q)});return Array.from(groups.values()).map(g=>({...g,cards:g.cards.sort((a,b)=>String(cardNumber(a)).localeCompare(String(cardNumber(b)),'es',{numeric:true}))})).sort((a,b)=>String(cardNumber(a.cards[0])).localeCompare(String(cardNumber(b.cards[0])),'es',{numeric:true}))},[filteredQrs]);
                const [openedCardFolders,setOpenedCardFolders]=useState(()=>new Set());
                useEffect(()=>{setOpenedCardFolders(search.trim()?new Set(cardFolders.map(f=>f.id)):new Set())},[search]);
                const toggleCardFolder=(id,open)=>setOpenedCardFolders(prev=>{if(prev.has(id)===open)return prev;const next=new Set(prev);if(open)next.add(id);else next.delete(id);return next});
                const pageCount=Math.max(1,Math.ceil(cardFolders.length/pageSize));
                const safePage=Math.min(cardPage,pageCount);
                const pagedFolders=cardFolders.slice((safePage-1)*pageSize,safePage*pageSize);
                const selectedBatch=batchFilter==='all'?null:batchStats.find(batch=>batch.id===batchFilter);
                const visibleActive=filteredQrs.filter(q=>q.status==='active').length;
                const visiblePending=filteredQrs.length-visibleActive;
                const nfcProgrammerCards=useMemo(()=>qrs
                    .filter(q=>(q.batchId||'legacy')===nfcProgrammerBatchId)
                    .sort((a,b)=>String(cardNumber(a)).localeCompare(String(cardNumber(b)),undefined,{numeric:true})),[qrs,nfcProgrammerBatchId]);
                const currentNfcCard=nfcProgrammerCards[Math.min(nfcProgrammerIndex,Math.max(0,nfcProgrammerCards.length-1))]||null;
                const nfcProgrammedCount=nfcProgrammerCards.filter(q=>['programmed','verified'].includes(q.nfcProgramming?.status)).length;
                const nfcVerifiedCount=nfcProgrammerCards.filter(q=>q.nfcProgramming?.status==='verified').length;

                useEffect(()=>{
                    if(!nfcProgrammerCards.length){setNfcProgrammerIndex(0);return;}
                    setNfcProgrammerIndex(i=>Math.min(i,nfcProgrammerCards.length-1));
                },[nfcProgrammerBatchId,nfcProgrammerCards.length]);

                const openNfcProgrammer=()=>{
                    const preferred=batchFilter!=='all'?batchFilter:(batchStats.find(b=>qrs.some(q=>(q.batchId||'legacy')===b.id && q.nfcProgramming?.status!=='verified'))?.id||batchStats[0]?.id||'');
                    setNfcProgrammerBatchId(preferred);
                    const cards=qrs.filter(q=>(q.batchId||'legacy')===preferred).sort((a,b)=>String(cardNumber(a)).localeCompare(String(cardNumber(b)),undefined,{numeric:true}));
                    const firstPending=Math.max(0,cards.findIndex(q=>q.nfcProgramming?.status!=='verified'));
                    setNfcProgrammerIndex(firstPending<0?0:firstPending);
                    setNfcProgrammerOpen(true);
                };

                const saveNfcProgramming=async(card,status)=>{
                    if(!card||nfcProgrammerBusy)return;
                    try{
                        setNfcProgrammerBusy(true);
                        if(!workshopSession)throw new Error('Se requiere una sesión autorizada.');
                        const result=await workshopApi({action:'markNfcProgramming',session:workshopSession,cardId:card.id,status});
                        if(!result?.card)throw new Error('No se recibió la tarjeta actualizada.');
                        setQrs(prev=>prev.map(q=>q.id===result.card.id?result.card:q));
                        if(status==='verified'){
                            showToast('NFC verificado · '+cardNumber(card)+' lista para activar.','success');
                            setTimeout(()=>setNfcProgrammerIndex(i=>Math.min(i+1,Math.max(0,nfcProgrammerCards.length-1))),180);
                        }else if(status==='programmed'){
                            showToast('NFC marcado como grabado · '+cardNumber(card)+'.','success');
                        }else{
                            showToast('Estado NFC reiniciado · vuelve a grabar y verificar esta tarjeta.','info');
                        }
                    }catch(error){
                        showToast('No se pudo actualizar el NFC: '+(error.message||error),'error');
                    }finally{setNfcProgrammerBusy(false);}
                };

                const copyProgrammerUrl=async(card)=>{
                    if(!card)return;
                    const url=getNfcTagUrl(card.trackingCode);
                    try{await navigator.clipboard.writeText(url);showToast('Enlace NFC copiado · '+cardNumber(card)+'. Pégalo en NFC Tools para grabarlo.','success');}
                    catch{showToast('Mantén pulsado el enlace para copiarlo.','info');}
                };

                const writeProgrammerWebNfc=async(card)=>{
                    if(!card)return;
                    if(!('NDEFReader' in window)){showToast('En iPhone usa NFC Tools. Web NFC no está disponible en Safari.','info');return;}
                    try{
                        setNfcProgrammerBusy(true);
                        const ndef=new NDEFReader();
                        await ndef.write({records:[{recordType:'url',data:getNfcTagUrl(card.trackingCode)}]});
                        setNfcProgrammerBusy(false);
                        await saveNfcProgramming(card,'programmed');
                    }catch(error){showToast('No se pudo grabar el NFC: '+(error.message||error),'warning');setNfcProgrammerBusy(false);}
                };

                return (
                    <div className="tocaqui-operation-page space-y-5">
                        <BackToDashboardButton />

                        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
                            <div>
                                <div className="text-[10px] uppercase tracking-[.18em] text-cyan-300 font-bold">Centro operativo</div>
                                <h1 className="text-2xl font-bold text-white tracking-tight mt-1">Gestión de Tarjetas NFC / QR</h1>
                                <p className="text-slate-400 text-sm mt-1">Encuentra un lote o una tarjeta sin recorrer listas largas ni tablas horizontales.</p>
                            </div>
                            <div className="grid grid-cols-2 sm:flex gap-2 w-full lg:w-auto">
                                <button onClick={openNfcProgrammer} className="col-span-2 sm:col-span-1 min-h-[42px] bg-violet-500/10 hover:bg-violet-500/15 border border-violet-500/30 text-violet-200 px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-2">
                                    <i className="fa-brands fa-nfc-symbol"></i> Programar NFC
                                </button>
                                <button onClick={exportForNFCTools} className="min-h-[42px] bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-2">
                                    <i className="fa-solid fa-file-export text-blue-400"></i> Exportar CSV
                                </button>
                                <button onClick={() => setAdminTab('batch')} className="min-h-[42px] bg-blue-600 hover:bg-blue-500 text-white px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 shadow-lg shadow-blue-600/25">
                                    <i className="fa-solid fa-plus"></i> Generar Lote
                                </button>
                            </div>
                        </div>

                        <section className="glass-panel p-3.5 sm:p-4 rounded-2xl border border-slate-800 space-y-3">
                            <div className="grid lg:grid-cols-[1fr_300px] gap-3">
                                <div className="relative">
                                    <i className="fa-solid fa-magnifying-glass absolute left-3.5 top-3.5 text-slate-500 text-sm"></i>
                                    <input
                                        type="text"
                                        placeholder="Buscar TAG, negocio, cliente o lote…"
                                        value={search}
                                        onChange={e => setSearch(e.target.value)}
                                        className="w-full glass-input pl-10 pr-4 py-2.5 rounded-xl text-sm"
                                    />
                                </div>

                                <div className="relative">
                                    <button
                                        type="button"
                                        onClick={()=>{setBatchPickerOpen(v=>!v);setBatchSearch('')}}
                                        className={'w-full min-h-[44px] rounded-xl border px-3.5 text-left flex items-center gap-3 '+(batchPickerOpen?'border-blue-400 bg-blue-500/10':'border-slate-700 bg-slate-950/40')}
                                    >
                                        <span className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-300 flex items-center justify-center shrink-0"><i className="fa-solid fa-layer-group"></i></span>
                                        <span className="min-w-0 flex-1">
                                            <span className="block text-[9px] uppercase tracking-wider text-slate-500">Lote de fabricación</span>
                                            <span className="block truncate text-xs font-semibold text-white">{selectedBatch?.name || 'Todos los lotes'}</span>
                                        </span>
                                        <span className="text-[10px] text-slate-400 shrink-0">{selectedBatch?.total ?? qrs.length}</span>
                                        <i className="fa-solid fa-chevron-down text-slate-500 text-xs"></i>
                                    </button>

                                    {batchPickerOpen && (
                                        <>
                                            <TqTopDialog label="Seleccionar lote de fabricación" onClose={()=>setBatchPickerOpen(false)}><div className="flex items-center justify-between px-3 py-2 border-b border-slate-800"><strong>Seleccionar lote</strong><button type="button" aria-label="Cerrar" onClick={()=>setBatchPickerOpen(false)} className="w-9 h-9 rounded-lg bg-slate-800"><i className="fa-solid fa-xmark"/></button></div><div className="p-2.5 border-b border-slate-800">
                                                    <div className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3">
                                                        <i className="fa-solid fa-magnifying-glass text-slate-500 text-xs"></i>
                                                        <input value={batchSearch} onChange={e=>setBatchSearch(e.target.value)} placeholder="Buscar lote…" className="w-full bg-transparent py-2.5 text-sm text-white outline-none placeholder:text-slate-600"/>
                                                    </div>
                                                </div>
                                                <div className="max-h-72 overflow-y-auto p-2 space-y-1">
                                                    <button type="button" onClick={()=>{setBatchFilter('all');setBatchPickerOpen(false)}} className={'w-full rounded-xl px-3 py-2.5 text-left flex items-center justify-between gap-3 '+(batchFilter==='all'?'bg-blue-500/15 text-white':'hover:bg-slate-900 text-slate-300')}>
                                                        <span><strong className="block text-xs">Todos los lotes</strong><span className="text-[10px] text-slate-500">Inventario completo</span></span>
                                                        <span className="text-[10px] rounded-full border border-slate-700 px-2 py-1">{qrs.length}</span>
                                                    </button>
                                                    {filteredBatchStats.map(batch=>(
                                                        <button type="button" key={batch.id} onClick={()=>{setBatchFilter(batch.id);setBatchPickerOpen(false)}} className={'w-full rounded-xl px-3 py-2.5 text-left flex items-center justify-between gap-3 '+(batchFilter===batch.id?'bg-blue-500/15 text-white':'hover:bg-slate-900 text-slate-300')}>
                                                            <span className="min-w-0"><strong className="block truncate text-xs">{batch.id==='legacy'?'Sin lote (anteriores)':batch.name}</strong><span className="block truncate text-[10px] text-slate-500">{batch.id} · {batch.pending} pendientes</span></span>
                                                            <span className="text-[10px] rounded-full border border-slate-700 px-2 py-1 shrink-0">{batch.total}</span>
                                                        </button>
                                                    ))}
                                                    {!filteredBatchStats.length && <div className="p-4 text-center text-xs text-slate-500">No se encontraron lotes.</div>}
                                                </div>
                                            </TqTopDialog>
                                        </>
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                {['all','pending','active'].map(st=>(
                                    <button
                                        key={st}
                                        type="button"
                                        aria-pressed={statusFilter===st} onClick={()=>setStatusFilter(st)}
                                        className={'min-h-[36px] px-3 rounded-xl text-xs font-semibold border '+(statusFilter===st?'bg-blue-600/25 text-blue-200 border-blue-500/60':'bg-slate-900/50 text-slate-400 border-slate-700/70')}
                                    >
                                        {st==='all'?'Todos':st==='pending'?'Por activar':'Activos'}
                                    </button>
                                ))}
                                {activityFilter!=='all' && <span className="text-xs text-blue-200">{activityFilter==='scanned'?'Con escaneos':'Con activación en el historial'}</span>}
                                {(search||statusFilter!=='all'||batchFilter!=='all'||activityFilter!=='all') && <button type="button" onClick={()=>{setSearch('');setStatusFilter('all');setBatchFilter('all');setActivityFilter('all')}} className="min-h-[36px] px-3 rounded-xl text-[11px] text-slate-400 hover:text-white">Limpiar filtros</button>}
                            </div>
                        </section>

                        <div className="tq-inventory-counts"><button type="button" onClick={()=>setStatusFilter('all')}><i className="fa-solid fa-layer-group text-blue-400"/> {filteredQrs.length} resultados</button><button type="button" onClick={()=>setStatusFilter('active')} className="text-emerald-300">{visibleActive} activas</button><button type="button" onClick={()=>setStatusFilter('pending')} className="text-amber-300">{visiblePending} pendientes</button></div>
                        <section className="space-y-2">
                            {pagedFolders.map(folder=><details key={folder.id} className="tq-card-folder glass-panel rounded-xl border border-slate-800" open={openedCardFolders.has(folder.id)} onToggle={e=>toggleCardFolder(folder.id,e.currentTarget.open)}><summary><i className="fa-solid fa-folder text-amber-300"/><span className="min-w-0 flex-1"><strong className="block truncate">{folder.name}</strong><small className="text-slate-400">{cardNumber(folder.cards[0])} – {cardNumber(folder.cards[folder.cards.length-1])}</small></span><span className="text-emerald-300 text-xs">{folder.cards.filter(q=>q.status==='active').length} activas</span><span className="text-amber-300 text-xs">{folder.cards.filter(q=>q.status!=='active').length} pendientes</span><i className="fa-solid fa-chevron-down tq-folder-arrow"/></summary>{openedCardFolders.has(folder.id)&&<div className="tq-folder-content">{folder.cards.map(qr=><div key={qr.id} className="tq-folder-card"><button type="button" className="tq-folder-card-row" aria-expanded={folderCardId===qr.id} onClick={()=>setFolderCardId(v=>v===qr.id?null:qr.id)}><i className="fa-solid fa-credit-card text-violet-300"/><span className="min-w-0 flex-1"><strong>{cardNumber(qr)}</strong><small>{qr.businessName||'Sin asignar'}</small></span><span className={qr.status==='active'?'text-emerald-300':'text-amber-300'}>{qr.status==='active'?'Activa':'Por activar'}</span><i className={'fa-solid '+(folderCardId===qr.id?'fa-chevron-up':'fa-chevron-right')}/></button>{folderCardId===qr.id&&<>{qr.id===qr.trackingCode&&/^TAG-[A-Z0-9]{5,32}$/.test(qr.trackingCode)&&<div className="studio-card-nfc-link"><div className="studio-nfc-label"><span>URL para grabar NFC<br/><strong>{cardNumber(qr)}</strong></span><button type="button" onClick={()=>copyProgrammerUrl(qr)}>Copiar URL</button></div><div className="studio-nfc-line"><textarea aria-label="URL original del NFC" readOnly rows={getNfcTagUrl(qr.trackingCode).length>52?3:2} value={getNfcTagUrl(qr.trackingCode)} onFocus={e=>e.target.select()}/></div><small>Enlace fijo del QR y NFC. No modifica el destino.</small></div>}<div className="tq-folder-actions"><button type="button" className="tq-row-edit" onClick={()=>setIndividualQr(qr)}><i className="fa-solid fa-pen-to-square"/> Editar / QR</button><button type="button" className="tq-row-activate" onClick={()=>setActivateModal({open:true,qr})}><i className="fa-solid fa-bolt"/> {qr.status==='active'?'Editar destino':'Activar'}</button>{((qr.status==='pending'&&(!qr.productType||['pvc-horizontal','pvc-vertical'].includes(qr.productType)))||qr.destinationType==='personal_profile')&&<button type="button" className="tq-row-personal" onClick={()=>setPersonalClaimCard(qr)}><WorkshopGlyph name="card" size={15}/> Entrega personal</button>}<button type="button" className="tq-row-nfc" onClick={()=>writeWebNFC(qr.trackingCode)}><i className="fa-brands fa-nfc-symbol"/> NFC</button>{qr.status==='active'&&<button type="button" className="tq-row-danger" onClick={()=>requestReleaseCard(qr)}><i className="fa-solid fa-arrow-rotate-left"/> Liberar</button>}{getCardScans(qr)>0&&<button type="button" className="tq-row-danger" onClick={()=>requestResetCardScans(qr)}><i className="fa-solid fa-chart-simple"/> Reiniciar scans</button>}</div></>}</div>)}</div>}</details>)}
                            {!pagedFolders.length && <div className="glass-panel rounded-2xl border border-slate-800 p-8 text-center text-sm text-slate-500">No hay tarjetas con estos filtros.</div>}
                        </section>

                        {pageCount>1 && (
                            <div className="glass-panel rounded-2xl border border-slate-800 p-3 flex items-center justify-between gap-3">
                                <button type="button" disabled={safePage<=1} onClick={()=>setCardPage(p=>Math.max(1,p-1))} className="min-h-[38px] px-3 rounded-xl border border-slate-700 text-xs text-slate-300 disabled:opacity-40"><i className="fa-solid fa-chevron-left mr-1"></i>Anterior</button>
                                <div className="text-xs text-slate-400">Lotes {(safePage-1)*pageSize+1}–{Math.min(safePage*pageSize,cardFolders.length)} de {cardFolders.length}</div>
                                <button type="button" disabled={safePage>=pageCount} onClick={()=>setCardPage(p=>Math.min(pageCount,p+1))} className="min-h-[38px] px-3 rounded-xl border border-slate-700 text-xs text-slate-300 disabled:opacity-40">Siguiente<i className="fa-solid fa-chevron-right ml-1"></i></button>
                            </div>
                        )}

                        {nfcProgrammerOpen && (
                            <div className="fixed inset-0 z-[95] bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4" role="dialog" aria-modal="true" aria-label="Programador NFC por lote">
                                <div className="tq-nfc-workspace w-full max-w-2xl max-h-[calc(100dvh-1.5rem)] overflow-y-auto rounded-3xl border border-slate-700 bg-slate-950 shadow-2xl">
                                    <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-800 bg-slate-950/95 backdrop-blur">
                                        <div className="min-w-0">
                                            <div className="text-[9px] uppercase tracking-[.18em] text-violet-300 font-bold">Fabricación</div>
                                            <h2 className="text-base font-bold text-white"><i className="fa-brands fa-nfc-symbol text-violet-300 mr-2"/>Programador NFC por lote</h2>
                                            <p className="text-[10px] text-slate-500">URL maestra: https://go.tocaqui.store/t/</p>
                                        </div>
                                        <button type="button" onClick={()=>setNfcProgrammerOpen(false)} className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 text-slate-300"><i className="fa-solid fa-xmark"></i></button>
                                    </div>

                                    <div className="p-3 space-y-2">
                                        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-3">
                                            <div className="text-[9px] uppercase tracking-wider text-slate-500 mb-2">Lote</div>
                                            <InternalSelect label="Seleccionar lote NFC" value={nfcProgrammerBatchId} options={batchStats.map(batch=>[batch.id,batch.name+' · '+batch.total+' tarjetas'])} onChange={id=>{setNfcProgrammerBatchId(id);const cards=qrs.filter(q=>(q.batchId||'legacy')===id).sort((a,b)=>String(cardNumber(a)).localeCompare(String(cardNumber(b)),undefined,{numeric:true}));const first=cards.findIndex(q=>q.nfcProgramming?.status!=='verified');setNfcProgrammerIndex(first<0?0:first);}} />
                                        </div>

                                        {currentNfcCard ? <><details className="tq-fold"><summary>Seleccionar tarjeta · {cardNumber(currentNfcCard)}</summary><div className="tq-choice-table tq-nfc-card-list">{nfcProgrammerCards.map((card,index)=><button type="button" key={card.id} aria-pressed={index===nfcProgrammerIndex} onClick={()=>setNfcProgrammerIndex(index)}><i className="fa-solid fa-credit-card text-violet-300"/><span className="min-w-0 flex-1">{cardNumber(card)} · {card.businessName||"Sin asignar"}</span><span className="text-xs text-slate-400">{card.nfcProgramming?.status==="verified"?"Verificada":card.nfcProgramming?.status==="programmed"?"Grabada":"Pendiente"}</span></button>)}</div></details>
                                            <div className="grid grid-cols-3 gap-2">
                                                <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-3 text-center"><div className="text-[9px] uppercase text-slate-500">Progreso</div><div className="text-xl font-black text-white mt-1">{Math.min(nfcProgrammerIndex+1,nfcProgrammerCards.length)}/{nfcProgrammerCards.length}</div></div>
                                                <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-3 text-center"><div className="text-[9px] uppercase text-slate-500">Grabadas</div><div className="text-xl font-black text-violet-300 mt-1">{nfcProgrammedCount}</div></div>
                                                <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-3 text-center"><div className="text-[9px] uppercase text-slate-500">Verificadas</div><div className="text-xl font-black text-emerald-300 mt-1">{nfcVerifiedCount}</div></div>
                                            </div>
                                            <div className="h-2 rounded-full bg-slate-900 overflow-hidden border border-slate-800"><div className="h-full bg-emerald-500 transition-all" style={{width:(nfcProgrammerCards.length?Math.round((nfcVerifiedCount/nfcProgrammerCards.length)*100):0)+'%'}}></div></div>

                                            <div className="tq-nfc-current rounded-xl border border-violet-500/25 bg-gradient-to-b from-violet-500/[0.08] to-slate-950 p-3 text-center">
                                                <div className="text-[9px] uppercase tracking-[.18em] text-violet-300">Tarjeta actual</div>
                                                <div className="font-mono text-2xl sm:text-3xl font-black text-white mt-2">{cardNumber(currentNfcCard)}</div>
                                                <div className="text-[10px] text-slate-500 mt-1 break-all">{currentNfcCard.trackingCode}</div>
                                                <span className={'inline-flex mt-3 rounded-full border px-3 py-1 text-[10px] font-bold '+(currentNfcCard.nfcProgramming?.status==='verified'?'border-emerald-500/25 bg-emerald-500/10 text-emerald-300':currentNfcCard.nfcProgramming?.status==='programmed'?'border-violet-500/25 bg-violet-500/10 text-violet-300':'border-amber-500/25 bg-amber-500/10 text-amber-300')}>{currentNfcCard.nfcProgramming?.status==='verified'?'NFC VERIFICADO':currentNfcCard.nfcProgramming?.status==='programmed'?'NFC GRABADO':'PENDIENTE'}</span>
                                            </div>

                                            <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-3 space-y-2">
                                                <div className="text-[9px] uppercase tracking-wider text-slate-500">URL canónica a grabar</div>
                                                <input readOnly value={getNfcTagUrl(currentNfcCard.trackingCode)} onFocus={e=>e.target.select()} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-xs font-mono text-cyan-200 outline-none"/>
                                                <div className="grid grid-cols-2 gap-2">
                                                    <button type="button" onClick={()=>copyProgrammerUrl(currentNfcCard)} className="min-h-[44px] rounded-xl bg-blue-600 text-white text-xs font-bold"><i className="fa-solid fa-copy mr-2"></i>Copiar URL</button>
                                                    <button type="button" onClick={()=>writeProgrammerWebNfc(currentNfcCard)} className="min-h-[44px] rounded-xl border border-violet-500/30 bg-violet-500/10 text-violet-200 text-xs font-bold"><i className="fa-brands fa-nfc-symbol mr-2"></i>Grabar NFC</button>
                                                </div>
                                            </div>

                                            <details className="tq-fold rounded-xl border border-cyan-500/15 bg-cyan-500/[0.05] p-2 text-[11px] text-slate-300 leading-relaxed"><summary>Instrucciones para iPhone</summary>
                                                <b className="text-cyan-200">iPhone:</b> Copiar URL → NFC Tools → Escribir → URL/URI → pegar → Escribir → acercar esta tarjeta. Luego vuelve aquí y marca <b>Grabada</b>. Después prueba físicamente el NFC y marca <b>Verificada</b>.
                                            </details>

                                            <div className="grid grid-cols-2 gap-2">
                                                <button type="button" disabled={nfcProgrammerBusy} onClick={()=>saveNfcProgramming(currentNfcCard,'programmed')} className="min-h-[46px] rounded-xl border border-violet-500/30 bg-violet-500/10 text-violet-200 text-xs font-bold disabled:opacity-50"><i className="fa-solid fa-pen-to-square mr-2"></i>Marcar grabada</button>
                                                <button type="button" disabled={nfcProgrammerBusy} onClick={()=>saveNfcProgramming(currentNfcCard,'verified')} className="min-h-[46px] rounded-xl bg-emerald-600 text-white text-xs font-bold disabled:opacity-50"><i className="fa-solid fa-circle-check mr-2"></i>Verificada · Siguiente</button>
                                            </div>

                                            <button type="button" disabled={nfcProgrammerBusy || !currentNfcCard.nfcProgramming?.status || currentNfcCard.nfcProgramming.status==='pending'} onClick={()=>saveNfcProgramming(currentNfcCard,'pending')} className="w-full min-h-[44px] rounded-xl border border-amber-500/30 bg-amber-500/[0.08] text-amber-200 text-xs font-bold disabled:opacity-40 disabled:text-slate-500 disabled:border-slate-700 disabled:bg-slate-900"><i className="fa-solid fa-arrow-rotate-left mr-2"></i>{currentNfcCard.nfcProgramming?.status && currentNfcCard.nfcProgramming.status!=='pending'?'Reiniciar estado NFC':'Estado NFC · Pendiente'}</button>
                                            <div className="grid grid-cols-2 items-center gap-2">
                                                <button type="button" disabled={nfcProgrammerIndex<=0} onClick={()=>setNfcProgrammerIndex(i=>Math.max(0,i-1))} className="min-h-[42px] rounded-xl border border-slate-700 text-slate-300 text-xs disabled:opacity-30"><i className="fa-solid fa-chevron-left mr-1"></i>Anterior</button>
                                                <button type="button" disabled={nfcProgrammerIndex>=nfcProgrammerCards.length-1} onClick={()=>setNfcProgrammerIndex(i=>Math.min(nfcProgrammerCards.length-1,i+1))} className="min-h-[42px] rounded-xl border border-slate-700 text-slate-300 text-xs disabled:opacity-30">Siguiente<i className="fa-solid fa-chevron-right ml-1"></i></button>
                                            </div>
                                        </> : <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-8 text-center text-sm text-slate-500">Selecciona un lote con tarjetas para comenzar.</div>}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                );
            };

            const qrManagementLatest=useRef(QRManagementView);
            qrManagementLatest.current=QRManagementView;
            const StableQRManagementView=useMemo(()=>function StableQRManagementView(){return qrManagementLatest.current();},[]);

            // 4. CLIENT DIRECTORY & DETAILED expediente VIEW
            const ClientView = () => {
                const [showAddModal, setShowAddModal] = useState(false);
                const [form, setForm] = useState({ name: '', company: '', email: '', phone: '' });
                const [clientSearch, setClientSearch] = useState('');
                const filteredClients = clients.filter(c => [c.name,c.company,c.email,c.phone].some(v=>String(v||'').toLowerCase().includes(clientSearch.toLowerCase())));

                if (adminTab === 'client-detail' && selectedClientDetailId) {
                    const client = clients.find(c => c.id === selectedClientDetailId);
                    const clientQrs = qrs.filter(q => q.clientId === selectedClientDetailId);
                    const totalScans = clientQrs.reduce((acc, curr) => acc + getCardScans(curr), 0);
                    const activeCount = clientQrs.filter(q => q.status === 'active').length;

                    return (
                        <div className="tocaqui-operation-page space-y-4">
                            <BackToDashboardButton label="Volver al Directorio de Clientes" targetTab="clients" />

                            <section className="glass-panel rounded-2xl border border-slate-800 p-3.5 sm:p-4">
                                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-10 h-10 shrink-0 bg-indigo-500/10 border border-indigo-500/20 rounded-xl flex items-center justify-center text-indigo-300">
                                            <i className="fa-solid fa-user-tie"></i>
                                        </div>
                                        <div className="min-w-0">
                                            <div className="text-[9px] uppercase tracking-[.16em] text-indigo-300 font-bold">Expediente del cliente</div>
                                            <h1 className="text-lg sm:text-xl font-bold text-white truncate mt-0.5">{client?.name || 'Cliente'}</h1>
                                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-400 mt-1">
                                                <span className="truncate">{client?.company || 'Sin empresa'}</span>
                                                <span className="text-slate-700">•</span>
                                                <span className="truncate">{client?.email || 'Sin correo'}</span>
                                                {client?.phone && <><span className="text-slate-700">•</span><span>{client.phone}</span></>}
                                            </div>
                                        </div>
                                    </div>
                                    <button onClick={() => window.print()} className="min-h-[40px] bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-300 border border-emerald-500/25 px-3.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2">
                                        <i className="fa-solid fa-file-pdf"></i> Imprimir ficha
                                    </button>
                                </div>
                            </section>

                            <div className="grid grid-cols-3 gap-2">
                                <div className="rounded-xl border border-slate-800 bg-slate-900/45 p-3"><div className="text-[9px] uppercase tracking-wider text-slate-500">Tarjetas</div><div className="text-xl sm:text-2xl font-black text-white mt-1">{clientQrs.length}</div></div>
                                <div className="rounded-xl border border-slate-800 bg-slate-900/45 p-3"><div className="text-[9px] uppercase tracking-wider text-slate-500">Activas</div><div className="text-xl sm:text-2xl font-black text-emerald-300 mt-1">{activeCount}</div></div>
                                <div className="rounded-xl border border-slate-800 bg-slate-900/45 p-3"><div className="text-[9px] uppercase tracking-wider text-slate-500">Escaneos</div><div className="text-xl sm:text-2xl font-black text-amber-300 mt-1">{totalScans}</div></div>
                            </div>

                            <section className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
                                <div className="px-3.5 sm:px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-3">
                                    <div><h2 className="font-bold text-white text-sm">Tarjetas del cliente</h2><p className="text-[10px] text-slate-500 mt-0.5">Estado, destino, escaneos y último cambio.</p></div>
                                    <span className="text-[10px] rounded-full border border-slate-700 px-2 py-1 text-slate-400">{clientQrs.length}</span>
                                </div>
                                <div className="divide-y divide-slate-800/80">
                                    {clientQrs.map(qr => (
                                        <article key={qr.id} className="p-3.5 sm:p-4 hover:bg-slate-900/35 transition-colors">
                                            <div className="grid grid-cols-1 lg:grid-cols-[minmax(150px,.8fr)_minmax(240px,1.5fr)_110px_150px] gap-3 lg:items-center">
                                                <div className="min-w-0">
                                                    <button type="button" onClick={()=>setIndividualQr(qr)} className="premium-record-link font-mono font-bold text-white text-sm truncate max-w-full">{cardNumber(qr)}</button>
                                                    <span className={'inline-flex mt-1 rounded-full border px-2 py-0.5 text-[9px] font-semibold '+(qr.status==='active'?'border-emerald-500/20 bg-emerald-500/10 text-emerald-300':'border-amber-500/20 bg-amber-500/10 text-amber-300')}>{qr.status==='active'?'Activa':'Por activar'}</span>
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="text-xs font-semibold text-slate-200 truncate">{qr.businessName || 'Tarjeta sin nombre'}</div>
                                                    <div className="text-[10px] font-mono text-blue-400 truncate mt-1" title={qr.dynamicUrl || ''}>{qr.dynamicUrl || 'Sin enlace de destino'}</div>
                                                    {qr.history && qr.history.length > 0 && <div className="text-[9px] text-slate-500 truncate mt-1">Último cambio: {new Date(qr.history[qr.history.length-1].timestamp).toLocaleDateString()} · {qr.history[qr.history.length-1].description}</div>}
                                                </div>
                                                <div><div className="text-[9px] uppercase text-slate-500">Escaneos</div><div className="font-mono font-bold text-slate-200 text-base mt-0.5">{getCardScans(qr)}</div></div>
                                                <button onClick={() => setActivateModal({ open: true, qr })} className="min-h-[38px] rounded-xl border border-indigo-500/25 bg-indigo-500/10 hover:bg-indigo-500/15 text-indigo-200 text-[10px] font-semibold px-3">
                                                    <i className="fa-solid fa-pen-to-square mr-1.5"></i>Reprogramar
                                                </button>
                                            </div>
                                        </article>
                                    ))}
                                    {clientQrs.length===0 && <div className="p-8 text-center text-sm text-slate-500">Este cliente todavía no tiene tarjetas asignadas.</div>}
                                </div>
                            </section>
                        </div>
                    );
                }

                return (
                    <div className="tocaqui-operation-page space-y-4">
                        <BackToDashboardButton />

                        <section className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-3">
                            <div>
                                <div className="text-[10px] uppercase tracking-[.18em] text-indigo-300 font-bold">Clientes vinculados</div>
                                <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight mt-1">Directorio de Clientes</h1>
                                <p className="text-slate-400 text-xs sm:text-sm mt-1">Busca un cliente, revisa sus tarjetas y entra a su expediente sin tarjetas gigantes.</p>
                            </div>
                            <button onClick={() => setShowAddModal(true)} className="min-h-[42px] bg-blue-600 hover:bg-blue-500 text-white px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20">
                                <i className="fa-solid fa-user-plus"></i> Registrar cliente
                            </button>
                        </section>

                        <section className="glass-panel p-3 rounded-2xl border border-slate-800">
                            <div className="relative"><i className="fa-solid fa-magnifying-glass absolute left-3.5 top-3.5 text-slate-500 text-xs"></i><input value={clientSearch} onChange={e=>setClientSearch(e.target.value)} placeholder="Buscar cliente, local, correo o teléfono…" className="glass-input w-full rounded-xl py-2.5 pl-9 pr-3 text-sm"/></div>
                            <div className="flex flex-wrap gap-2 mt-2">
                                <span className="text-[10px] rounded-full border border-slate-700 px-2.5 py-1 text-slate-400">{filteredClients.length} clientes</span>
                                <span className="text-[10px] rounded-full border border-slate-700 px-2.5 py-1 text-slate-400">{qrs.filter(q=>q.clientId).length} tarjetas asignadas</span>
                            </div>
                        </section>

                        <section className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
                            <div className="hidden md:grid grid-cols-[1.1fr_1fr_1.2fr_90px_140px] gap-3 px-4 py-2.5 bg-slate-900/70 border-b border-slate-800 text-[9px] uppercase tracking-wider text-slate-500 font-semibold">
                                <span>Cliente</span><span>Local / Empresa</span><span>Contacto</span><span>Tarjetas</span><span></span>
                            </div>
                            <div className="divide-y divide-slate-800/80">
                                {filteredClients.map(client => {
                                    const assigned = qrs.filter(q => q.clientId === client.id);
                                    const active = assigned.filter(q=>q.status==='active').length;
                                    return (
                                        <article key={client.id} className="p-3.5 md:px-4 md:py-3 hover:bg-slate-900/35 transition-colors">
                                            <div className="grid grid-cols-1 md:grid-cols-[1.1fr_1fr_1.2fr_90px_140px] gap-2 md:gap-3 md:items-center">
                                                <div className="min-w-0"><div className="font-semibold text-white text-sm truncate">{client.name}</div><div className="md:hidden text-[10px] text-indigo-300 mt-0.5 truncate">{client.company || 'Sin empresa'}</div></div>
                                                <div className="hidden md:block min-w-0 text-xs text-indigo-300 truncate">{client.company || 'Sin empresa'}</div>
                                                <div className="min-w-0 text-[11px] text-slate-400">
                                                    <div className="truncate"><i className="fa-solid fa-envelope w-4 text-slate-600"></i>{client.email || 'Sin correo'}</div>
                                                    {client.phone && <div className="truncate mt-0.5"><i className="fa-solid fa-phone w-4 text-slate-600"></i>{client.phone}</div>}
                                                </div>
                                                <div className="flex md:block items-center gap-2"><div className="font-mono font-bold text-white text-sm">{assigned.length}</div><div className="text-[9px] text-emerald-300">{active} activas</div></div>
                                                <button onClick={() => { setSelectedClientDetailId(client.id); setAdminTab('client-detail'); }} className="min-h-[38px] rounded-xl border border-slate-700 bg-slate-800/70 hover:bg-slate-700 text-slate-200 text-[10px] font-semibold px-3">
                                                    <i className="fa-solid fa-folder-open text-indigo-300 mr-1.5"></i>Ver expediente
                                                </button>
                                            </div>
                                        </article>
                                    );
                                })}
                                {filteredClients.length===0 && <div className="p-8 text-center text-sm text-slate-500">No se encontraron clientes.</div>}
                            </div>
                        </section>

                        {showAddModal && (
                            <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Nuevo cliente">
                                <div className="glass-panel w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl p-4 sm:p-5 border border-slate-700 space-y-4">
                                    <div className="flex justify-between items-center gap-3">
                                        <div><h3 className="font-bold text-white">Nuevo Cliente</h3><p className="text-[10px] text-slate-500 mt-0.5">Datos para vincular tarjetas y mantener el expediente.</p></div>
                                        <button aria-label="Cerrar" type="button" onClick={() => setShowAddModal(false)} className="w-9 h-9 rounded-lg bg-slate-800 text-slate-400"><i className="fa-solid fa-xmark"></i></button>
                                    </div>
                                    <form onSubmit={async (e) => { e.preventDefault(); if(await addClient(form))setShowAddModal(false); }} className="space-y-3">
                                        <input type="text" placeholder="Nombre completo" required value={form.name} onChange={e => setForm(prev=>({...prev, name:e.target.value}))} className="w-full glass-input px-3 py-2.5 rounded-xl text-sm" />
                                        <input type="text" placeholder="Empresa / Local" required value={form.company} onChange={e => setForm({...form, company: e.target.value})} className="w-full glass-input px-3 py-2.5 rounded-xl text-sm" />
                                        <input type="email" placeholder="Correo electrónico" required value={form.email} onChange={e => setForm({...form, email:e.target.value})} className="w-full glass-input px-3 py-2.5 rounded-xl text-sm" />
                                        <input type="tel" placeholder="Teléfono" value={form.phone} onChange={e => setForm({...form, phone:e.target.value})} className="w-full glass-input px-3 py-2.5 rounded-xl text-sm" />
                                        <button type="submit" disabled={clientSaveBusy} className="w-full min-h-[44px] bg-blue-600 text-white font-bold rounded-xl">Guardar cliente</button>
                                    </form>
                                </div>
                            </div>
                        )}
                    </div>
                );
            };

            const clientViewLatest = useRef(ClientView);
            clientViewLatest.current = ClientView;
            const StableClientView = useMemo(()=>function StableClientView(){return clientViewLatest.current();},[]);

            // 5. TEMPLATES LIBRARY VIEW (DUPLEX ANVERSO / REVERSO)
            const TemplatesView = () => {
                const library=window.TocaquiTemplateLibrary;
                const visibleTemplates=library.matchTemplates(templates,{group:templateGroup,format:templateCategory,theme:templateTheme,search:templateSearch,order:templateOrder,savedId:templateLastSavedId});
                const pageInfo=library.pageOf(visibleTemplates,templatePage,window.innerWidth<=680?6:8);
                // Themes span all physical formats. Narrow by size only after choosing a theme.
                const themeCount=key=>key==='all'?templates.length:templates.filter(t=>library.themeFor(t)===key).length;
                const themes=[['all','Todos'],...library.THEMES.map(([key,label])=>[key,label])].filter(([key])=>key==='all'||themeCount(key)>0||key===templateTheme);
                const themeTemplates=templates.filter(t=>templateTheme==='all'||library.themeFor(t)===templateTheme);
                const groupCount=key=>themeTemplates.filter(t=>library.groupFor(t)===key).length;
                const formatOptions=[['all','Todas las medidas'],...library.GROUPS.filter(([key])=>key!=='all'&&groupCount(key)>0).map(([key,label])=>['group:'+key,label+' · '+groupCount(key)]),...[...Object.entries(library.FORMATS),...customFormats.map(f=>[f.id,{label:customFormatLabel(f.id)}])].filter(([id])=>themeTemplates.some(t=>t.category===id)).map(([id,f])=>['format:'+id,f.label+' · '+themeTemplates.filter(t=>t.category===id).length])];
                const formatValue=templateCategory!=='all'?'format:'+templateCategory:templateGroup!=='all'?'group:'+templateGroup:'all';
                const resetFilters=()=>{setTemplateGroup('all');setTemplateCategory('all');setTemplateTheme('all');setTemplateSearch('');setTemplatePage(1);};
                const chooseTheme=key=>{setTemplateTheme(key);setTemplateGroup('all');setTemplateCategory('all');setTemplateSearch('');setTemplatePage(1)};
                const chooseFormat=value=>{setTemplateGroup(value.startsWith('group:')?value.slice(6):'all');setTemplateCategory(value.startsWith('format:')?value.slice(7):'all');setTemplatePage(1)};
                const goPage=value=>{setTemplatePage(value);requestAnimationFrame(()=>document.getElementById('tq-library-results')?.scrollIntoView({block:'start',behavior:'auto'}))};
                const pager=(bottom=false)=>pageInfo.pages>1&&<nav className={'tq-library-pager'+(bottom?' tq-library-pager-bottom':'')} aria-label={bottom?'Páginas de plantillas al final':'Páginas de plantillas'}>
                    <button type="button" aria-label="Página anterior" disabled={pageInfo.page===1} onClick={()=>goPage(pageInfo.page-1)}><i className="fa-solid fa-chevron-left" aria-hidden="true"/></button>
                    <span>{pageInfo.page} de {pageInfo.pages}</span>
                    <button type="button" aria-label="Página siguiente" disabled={pageInfo.page===pageInfo.pages} onClick={()=>goPage(pageInfo.page+1)}><i className="fa-solid fa-chevron-right" aria-hidden="true"/></button>
                </nav>;
                const form = templateDraft;
                const setForm = setTemplateDraft;
                const templateImageSize = TocaquiCustomFormats.artworkDimensions(form.category) || (
                    form.category === '10x15' ? [1200,1800] :
                    form.category === 'plaque-8x8' ? [960,960] :
                    form.category === 'plaque-10x10' ? [1200,1200] :
                    form.category === 'plaque-12x12' ? [1440,1440] :
                    form.category === 'pvc-horizontal' ? [1712,1080] :
                    form.category === 'magnet-horizontal' ? [1500,1000] :
                    form.category === 'magnet-square' ? [1200,1200] :
                    [1080,1712]);

                const handleSaveTemplate = async (e) => {
                    e.preventDefault();
                    const editing = !!templateModal.isEditing && !!templateModal.data?.id;
                    if (!workshopSession || !cloudReady || templateSaveLock.current) return;
                    const existing = editing ? templates.find(t=>t.id===templateModal.data.id) : null;
                    if(editing&&!existing){showToast('La plantilla ya no está disponible.','error');return;}
                    const source = existing || templateModal.data;
                    const nextTpl = {
                        ...(existing || {}),
                        ...(source?.printQrLayout ? {printQrLayout:source.printQrLayout} : {}),
                        id: editing ? templateModal.data.id : 'TPL-' + crypto.randomUUID().toUpperCase(),
                        name: form.name.trim(),
                        category: form.category,
                        frontBg: form.frontBg,
                        backBg: (isPlaqueFormat(form.category)||TocaquiCustomFormats.parse(form.category)?.faces===1)?'':form.backBg,
                        defaultTheme: source?.defaultTheme || 'custom',
                        qrBgStyle: source?.qrBgStyle || 'white-box',
                        qrSizePx: source?.qrSizePx || 55,
                        qrPosY: source?.qrPosY || 'center',
                        qrPosX: source?.qrPosX || 'center',
                        updatedAt:Date.now()
                    };
                    if (!nextTpl.name) return;
                    templateSaveLock.current=true;
                    setTemplateSaving(true);
                    try {
                        const result=await workshopApi({action:'saveOne',session:workshopSession,kind:'templates',item:nextTpl});
                        let saved=result.item;
                        if(saved?.id!==nextTpl.id){
                            const verified=await workshopApi({action:'listTemplates',session:workshopSession});
                            saved=verified.templates?.find(item=>item.id===nextTpl.id);
                        }
                        if(!saved)throw new Error('No se pudo recuperar la plantilla guardada.');
                        const current=last.current.templates;
                        const confirmed=current.some(item=>item.id===saved.id)
                            ? current.map(item=>item.id===saved.id?saved:item)
                            : [...current,saved];
                        last.current={...last.current,templates:confirmed};
                        setTemplates(confirmed);
                        resetFilters();setTemplateOrder('recent');setTemplateLastSavedId(saved.id);
                        setTemplateDraft({name:'',category:'pvc-horizontal',frontBg:'',backBg:'',frontName:'',backName:''});
                        setTemplateModal({open:false,isEditing:false,data:null});
                        showToast(editing?'Plantilla actualizada.':'Plantilla guardada.','success');
                    } catch(error) {
                        showToast('No se confirmó la plantilla: '+error.message,'error');
                    } finally {
                        templateSaveLock.current=false;
                        setTemplateSaving(false);
                    }
                };

                const openTemplateEditor = (tpl,duplicate=false) => {
                    setTemplateDraft({
                        name:duplicate?'Copia de '+(tpl.name||'plantilla'):tpl.name||'',
                        category:tpl.category||'pvc-horizontal',
                        frontBg:tpl.frontBg||'',
                        backBg:tpl.backBg||'',
                        frontName:tpl.frontBg?'Imagen actual':'',
                        backName:tpl.backBg?'Imagen actual':''
                    });
                    setTemplateModal({open:true,isEditing:!duplicate,data:tpl});
                };

                const deleteTemplate = (tpl) => {
                    const affected=qrs.filter(card=>card.designTemplateId===tpl.id);
                    if(affected.length){
                        showToast('La plantilla está asignada a '+affected.length+' tarjeta(s). Retira sus asignaciones antes de eliminarla.','warning');
                        return;
                    }
                    setConfirmModal({
                        open:true,
                        title:'Eliminar plantilla',
                        message:'¿Deseas eliminar permanentemente la plantilla “'+tpl.name+'” de la biblioteca?',
                        onConfirm:async()=>{
                            try{
                                if(workshopSession){
                                    await workshopApi({action:'delete',session:workshopSession,kind:'templates',ids:[tpl.id]});
                                }
                                if(workshopSession){
                                    const verify=await workshopApi({action:'listTemplates',session:workshopSession});
                                    if(!Array.isArray(verify.templates))throw new Error('No se pudo verificar la eliminación de la plantilla.');
                                    if(verify.templates.some(t=>t.id===tpl.id)) throw new Error('El servidor todavía conserva la plantilla.');
                                }
                                const nextTemplates=templates.filter(t=>t.id!==tpl.id);
                                last.current={...last.current,templates:nextTemplates};
                                setTemplates(nextTemplates);
                                setPrintComposition(prev=>prev.filter(entry=>entry.templateId!==tpl.id));
                                if(printMixTemplateId===tpl.id)setPrintMixTemplateId('');
                                setPrintConfig(prev=>prev.selectedTemplateId===tpl.id?{...prev,selectedTemplateId:null,customFrontBg:'',customBackBg:''}:prev);
                                setConfirmModal({open:false,title:'',message:'',onConfirm:null});
                                showToast('Plantilla eliminada de la nube.','warning');
                            }catch(error){
                                setConfirmModal({open:false,title:'',message:'',onConfirm:null});
                                showToast('No se pudo eliminar: '+(error.message||error),'error');
                            }
                        }
                    });
                };

                const applyTemplate=tpl=>{
                    setTemplatePreview(null);
                                            // The library is the source of truth for both design and physical format.
                                            // Never let a previous PVC/other-format lot override this explicit choice.
                                            const compatibleCards=qrs.filter(card=>(card.productType||'pvc-horizontal')===tpl.category);
                                            const previous=compatibleCards.find(card=>(card.batchId||'legacy')===printMixBatchId);
                                            const batchId=(previous||compatibleCards.find(card=>card.batchId)||compatibleCards[0])?.batchId || (compatibleCards.length?'legacy':'');
                                            setPrintComposition([]);
                                            setSelectedQrIdsForSheet([]);
                                            setPrintMixBatchId(batchId);
                                            setPrintMixTemplateId(tpl.id);
                                            setPrintMixQty(1);
                                            try{if(batchId)sessionStorage.setItem('tocaqui_print_locked_batch_v1',batchId);else sessionStorage.removeItem('tocaqui_print_locked_batch_v1')}catch{}
                                            setPrintConfig(prev => ({
                                                ...prev,
                                                selectedTemplateId: tpl.id,
                                                templateType: tpl.category,
                                                activeSide:'front',
                                                customFrontBg: tpl.frontBg||'',
                                                customBackBg: tpl.backBg||'',
                                                theme: tpl.frontBg ? 'custom' : (tpl.defaultTheme||'dark-neon')
                                            }));
                                            setPrintSelectionEntry(true);setAdminTab('print');
                                            showToast(`Plantilla "${tpl.name}" seleccionada.${batchId?' Elige los TAG para imprimir.':' Crea o elige un lote del mismo formato.'}`+(printComposition.length?' Se inició una nueva composición de impresión.':''), 'info');
                };
                const createTemplate=()=>{
                    const initial=templateCategory!=='all'&&(library.FORMATS[templateCategory]||TocaquiCustomFormats.parse(templateCategory))?templateCategory:({pvc:'pvc-horizontal',signs:'10x15',plaques:'plaque-10x10',magnets:'magnet-horizontal'}[templateGroup]||'pvc-horizontal');
                    setTemplateDraft({name:'',category:initial,frontBg:'',backBg:'',frontName:'',backName:''});
                    setTemplateModal({open:true,isEditing:false,data:null});
                };
                const hasFilters=templateGroup!=='all'||templateCategory!=='all'||templateTheme!=='all'||!!templateSearch.trim();
                return (
                    <div className="tq-library-page">
                        <BackToDashboardButton />
                        <header className="tq-library-heading">
                            <div className="tq-library-heading-copy">
                                <p className="tq-library-eyebrow">ESTUDIO · DISEÑOS</p>
                                <h1 className="font-bold text-white">Biblioteca de Plantillas Guardadas</h1>
                                <p>Elige un tema y explora todos sus formatos.</p>
                            </div>
                            <button type="button" aria-label="Nueva Plantilla" onClick={createTemplate} className="tq-library-create"><WorkshopGlyph name="plus" size={17}/><span className="tq-library-new-long">Nueva plantilla</span><span className="tq-library-new-short">Nueva</span></button>
                        </header>
                        <section className="tq-format-library"><div><strong>Formatos de fabricación</strong><small>Medidas guardadas · separadas de los diseños</small></div><button type="button" className="studio-secondary" onClick={()=>openFormatDialog(id=>{setTemplateCategory(id);setTemplateGroup('all');setTemplateTheme('all');setTemplatePage(1)})}>Gestionar formatos</button></section>
                        <section className="tq-library-filters" aria-label="Filtrar la biblioteca">
                            <div className="tq-library-search">
                                <WorkshopGlyph name="search" size={18}/>
                                <input className="glass-input" aria-label="Buscar plantillas" placeholder="Google, Wi-Fi, 10×10…" value={templateSearch} onChange={event=>{setTemplateSearch(event.target.value);setTemplatePage(1)}}/>
                                {templateSearch&&<button type="button" aria-label="Limpiar búsqueda" onClick={()=>{setTemplateSearch('');setTemplatePage(1)}}><i className="fa-solid fa-xmark" aria-hidden="true"/></button>}
                            </div>
                            <div className="tq-library-theme-caption">Explorar por tema <span>Todas las medidas</span></div>
                            <div className="tq-library-groups" role="group" aria-label="Temas de diseño">
                                {themes.map(([key,label])=><button key={key} type="button" aria-pressed={templateTheme===key} onClick={()=>chooseTheme(key)}><span>{label}</span><b>{themeCount(key)}</b></button>)}
                            </div>
                            <div className="tq-library-selects">
                                <InternalSelect label="Medida o formato" value={formatValue} onChange={chooseFormat} options={formatOptions}/>
                                <InternalSelect label="Orden de diseños" value={templateOrder} onChange={value=>{setTemplateOrder(value);setTemplatePage(1)}} options={[["recent","Más recientes"],["name","Nombre A–Z"]]}/>
                            </div>
                        </section>
                        <section className="tq-library-results" id="tq-library-results" aria-label="Diseños guardados">
                            <div className="tq-library-results-head">
                                <div><h2>{templateTheme==='all'?'Todos los diseños':library.THEMES.find(g=>g[0]===templateTheme)?.[1]||'Diseños'}</h2>
                                <p aria-live="polite">{pageInfo.total?('Mostrando '+pageInfo.start+'–'+pageInfo.end+' de '+pageInfo.total+' diseños'):'0 diseños'}{hasFilters?' · filtrados':''}</p></div>
                                {pager()}
                                {hasFilters&&<button className="tq-library-clear" type="button" onClick={resetFilters}>Limpiar filtros</button>}
                            </div>
                            {!pageInfo.items.length&&<div role="status" className="tq-library-empty"><WorkshopGlyph name="search" size={28}/><h3>No hay plantillas con estos filtros</h3><p>Prueba otro tema, formato o una palabra más corta.</p><button type="button" onClick={resetFilters}>Mostrar todas</button></div>}
                            <div className="tq-library-table tq-library-grid">
                                {pageInfo.items.map(tpl=>{
                                    const one=isSingleFaceFormat(tpl.category),format=library.formatFor(tpl),thumbnail=tpl.frontBg||(!one?tpl.backBg:'');
                                    return <article key={tpl.id} className={"tq-library-row tq-library-card glass-panel"+(one?" tq-library-single":"")}>
                                        <button type="button" aria-label="Previsualizar" title={'Previsualizar '+tpl.name} onClick={()=>setTemplatePreview(tpl)} className="tq-library-thumb">
                                            {thumbnail?<img src={thumbnail} alt={(tpl.frontBg?'Anverso':'Reverso')+' de '+tpl.name} loading="lazy" decoding="async" style={{imageOrientation:'from-image'}}/>:<span className="tq-library-noimage"><WorkshopGlyph name="card" size={26}/>Sin imagen</span>}
                                            <span className="tq-library-faces">{one?'1 cara':'2 caras'}</span>
                                            <span className="tq-library-view"><WorkshopGlyph name="search" size={12}/> Ver</span>
                                        </button>
                                        <section className="tq-library-card-meta">
                                            <h3 title={tpl.name}>{tpl.name||'Sin nombre'}</h3>
                                            <p>{format.label}</p>
                                            {tpl.id===templateLastSavedId?<span className="tq-library-new">Recién guardada</span>:<small>{library.themeLabel(tpl)}</small>}
                                        </section>
                                        <footer className="tq-library-card-actions">
                                            <button type="button" aria-label="Aplicar diseño al Estudio A4" title="Aplicar diseño al Estudio A4" onClick={()=>applyTemplate(tpl)} className="tq-library-use"><WorkshopGlyph name="arrow" size={15}/> Usar</button>
                                            <button type="button" aria-label="Editar" title="Editar plantilla" onClick={()=>openTemplateEditor(tpl)} className="tq-library-edit"><WorkshopGlyph name="edit" size={17}/></button>
                                        </footer>
                                    </article>;
                                })}
                            </div>
                            {pager(true)}
                        </section>

                        {templatePreview && (
                            <dialog ref={templatePreviewDialog} onClose={()=>setTemplatePreview(null)} aria-label={'Vista previa de '+templatePreview.name} className="premium-preview">
                                <header className="flex justify-between items-start gap-3">
                                    <div className="min-w-0"><h2 className="font-bold text-white">{templatePreview.name}</h2><p className="text-xs text-slate-400 mt-1">{productDisplayLabel(templatePreview.category)} · {isSingleFaceFormat(templatePreview.category)?'Una cara':'Dos caras'} · {library.themeLabel(templatePreview)}</p></div>
                                    <form method="dialog"><button className="premium-toggle rounded-lg px-3 py-1 text-sm" autoFocus>Cerrar</button></form>
                                </header>
                                <div className={isSingleFaceFormat(templatePreview.category)?"grid grid-cols-1 gap-3 mt-4":"grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4"}>
                                    {[['Anverso',templatePreview.frontBg],['Reverso',templatePreview.backBg]].filter(([label])=>!isSingleFaceFormat(templatePreview.category)||label==='Anverso').map(([label,src])=>
                                        <figure key={label} className="min-w-0">
                                            <figcaption className="mb-1 text-sm text-slate-300">{label}</figcaption>
                                            {src ? <img src={src} alt={label+' de '+templatePreview.name} /> : <p className="p-4 text-sm text-slate-400">Sin imagen</p>}
                                        </figure>
                                    )}
                                </div>
                                <div className="tq-library-detail-actions">
                                    <button type="button" className="tq-library-use" onClick={()=>applyTemplate(templatePreview)}><WorkshopGlyph name="arrow" size={16}/> Aplicar diseño al Estudio A4</button>
                                    <button type="button" onClick={()=>{const tpl=templatePreview;setTemplatePreview(null);openTemplateEditor(tpl)}}><i className="fa-solid fa-pen-to-square" aria-hidden="true"/> Editar</button>
                                    <button type="button" onClick={()=>{const tpl=templatePreview;setTemplatePreview(null);openTemplateEditor(tpl,true)}}><i className="fa-solid fa-copy" aria-hidden="true"/> Duplicar</button>
                                    <button type="button" className="tq-library-delete" onClick={()=>{const tpl=templatePreview;setTemplatePreview(null);deleteTemplate(tpl)}}><i className="fa-solid fa-trash-can" aria-hidden="true"/> Eliminar</button>
                                </div>
                            </dialog>
                        )}

                        {templateModal.open && (
                            <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                                <div role="dialog" aria-modal="true" aria-label={templateModal.isEditing?"Editar plantilla":"Nueva plantilla"} className="tq-template-dialog glass-panel w-full max-w-lg max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain rounded-2xl p-4 sm:p-6 border border-slate-700 space-y-4">
                                    <div className="flex justify-between items-center">
                                        <h3 className="font-bold text-white">{templateModal.isEditing?'Editar plantilla':templateModal.data?'Duplicar plantilla':'Crear Nueva Plantilla Guardada'}</h3>
                                        <button type="button" aria-label="Cerrar" disabled={templateSaving} onClick={() => { setTemplateModal({open:false,isEditing:false,data:null}); setTemplateDraft({name:'',category:'pvc-horizontal',frontBg:'',backBg:'',frontName:'',backName:''}); }} className="text-slate-400"><i className="fa-solid fa-xmark"></i></button>
                                    </div>
                                    <form onSubmit={handleSaveTemplate} className="space-y-4">
                                        <input type="text" placeholder="Nombre de la Plantilla (ej: Barberías Oro)" required value={form.name} onChange={e=>setForm(prev=>({...prev,name:e.target.value}))} className="w-full glass-input px-3.5 py-2.5 rounded-xl text-sm" />
                                        
                                        <div>
                                            <label className="block text-xs text-slate-300 mb-1">Formato de la plantilla</label>
                                            <div className="tq-library-format-options">
                                                {[
                                                    ['pvc-horizontal','PVC horizontal'],
                                                    ['pvc-vertical','PVC vertical'],
                                                    ['10x15','Letrero 10×15'],
                                                    ['plaque-8x8','Placa 8×8'],['plaque-10x10','Placa 10×10'],['plaque-12x12','Placa 12×12'],
                                                    ['magnet-horizontal','Imán 6×4'],
                                                    ['magnet-square','Imán 5×5'],...customFormats.map(f=>[f.id,customFormatLabel(f.id)])
                                                ].map(([value,label])=>(
                                                    <button key={value} type="button" disabled={templateSaving||templateImageBusy.front||templateImageBusy.back} aria-pressed={form.category===value} onClick={()=>setForm(prev=>prev.category===value?prev:{...prev,category:value})} className={`rounded-lg border px-2 py-2 text-[11px] font-semibold ${form.category===value?'border-blue-400 bg-blue-500/20 text-white':'border-slate-700 bg-slate-900 text-slate-400'}`}>{label}</button>
                                                ))}
                                            </div>
                                            <button type="button" className="tq-custom-new" aria-label="Nuevo formato personalizado" onClick={()=>openFormatDialog(id=>setForm(prev=>({...prev,category:id})))}>＋ Nuevo formato personalizado</button>
                                            <p className="text-[11px] text-slate-500 mt-1">Puedes cambiar el formato sin perder la imagen. Se guarda completa y se adapta al imprimir.</p>
                                        </div>
                                        <div>
                                            <label className="block text-xs text-slate-300 mb-1">Anverso · imagen principal</label>
                                            <input type="file" accept="image/*" onChange={async (e) => {
                                                const file = e.target.files[0];
                                                if (!file) return;
                                                setTemplateImageBusy(prev=>({...prev,front:true}));
                                                try {
                                                    const b64 = await compressImageToDataURL(file, ...templateImageSize, 0.92, 'original');
                                                    setTemplateDraft(prev => ({ ...prev, frontBg:b64, frontName:file.name }));
                                                } catch (error) {
                                                    showToast('No se pudo procesar la imagen del anverso.', 'error');
                                                } finally {
                                                    setTemplateImageBusy(prev=>({...prev,front:false}));
                                                    e.target.value='';
                                                }
                                            }} className="text-xs text-slate-300 file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-purple-600 file:text-white" />
                                            {templateImageBusy.front && <div className="mt-2 rounded-xl border border-purple-500/20 bg-purple-500/10 p-3 text-xs text-purple-200"><i className="fa-solid fa-spinner fa-spin mr-2"></i>Procesando imagen…</div>}
                                            {!templateImageBusy.front && form.frontBg && <div className="mt-2 rounded-xl border border-emerald-500/20 bg-slate-950/50 p-2.5 flex items-center gap-3">
                                                <img src={form.frontBg} alt="Previsualización anverso" className="w-16 h-20 rounded-lg object-contain border border-slate-700" />
                                                <div className="min-w-0"><div className="text-xs font-semibold text-emerald-300"><i className="fa-solid fa-circle-check mr-1.5"></i>Imagen cargada</div><div className="text-[10px] text-slate-500 truncate mt-1">{form.frontName||'Anverso listo'}</div></div>
                                            </div>}

                                        </div>

                                        {!isSingleFaceFormat(form.category)&&<div>
                                            <label className="block text-xs text-slate-300 mb-1">Reverso · imagen posterior</label>
                                            <input type="file" accept="image/*" onChange={async (e) => {
                                                const file = e.target.files[0];
                                                if (!file) return;
                                                setTemplateImageBusy(prev=>({...prev,back:true}));
                                                try {
                                                    const b64 = await compressImageToDataURL(file, ...templateImageSize, 0.92, 'original');
                                                    setTemplateDraft(prev => ({ ...prev, backBg:b64, backName:file.name }));
                                                } catch (error) {
                                                    showToast('No se pudo procesar la imagen del reverso.', 'error');
                                                } finally {
                                                    setTemplateImageBusy(prev=>({...prev,back:false}));
                                                    e.target.value='';
                                                }
                                            }} className="text-xs text-slate-300 file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-purple-600 file:text-white" />
                                            {templateImageBusy.back && <div className="mt-2 rounded-xl border border-purple-500/20 bg-purple-500/10 p-3 text-xs text-purple-200"><i className="fa-solid fa-spinner fa-spin mr-2"></i>Procesando imagen…</div>}
                                            {!templateImageBusy.back && form.backBg && <div className="mt-2 rounded-xl border border-emerald-500/20 bg-slate-950/50 p-2.5 flex items-center gap-3">
                                                <img src={form.backBg} alt="Previsualización reverso" className="w-16 h-20 rounded-lg object-contain border border-slate-700" />
                                                <div className="min-w-0"><div className="text-xs font-semibold text-emerald-300"><i className="fa-solid fa-circle-check mr-1.5"></i>Imagen cargada</div><div className="text-[10px] text-slate-500 truncate mt-1">{form.backName||'Reverso listo'}</div></div>
                                            </div>}

                                        </div>}

                                        <button type="submit" disabled={templateSaving||templateImageBusy.front||templateImageBusy.back||(!form.frontBg&&(!form.backBg||isSingleFaceFormat(form.category)))} className="w-full py-3 bg-purple-600 disabled:bg-slate-700 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-bold rounded-xl">{templateImageBusy.front||templateImageBusy.back?'Procesando imagen…':templateModal.isEditing?'Guardar cambios':'Guardar Plantilla Permanente'}</button>
                                    </form>
                                </div>
                            </div>
                        )}
                    </div>
                );
            };

            // 6. ADVANCED PRINT & MASSIVE A4 DUPLEX STUDIO
            const PrintView = () => {
                const plaqueFormat=isPlaqueFormat(printConfig.templateType);
                const customFormat=TocaquiCustomFormats.parse(printConfig.templateType);
                const customGeometry=customFormat?TocaquiCustomFormats.layout(customFormat.id):null;
                const singleSidePoster=isSingleFaceFormat(printConfig.templateType);
                const roundedPlaque=plaqueFormat||!!customFormat?.radiusMm;
                const isLargePlaque=printConfig.templateType==='plaque-12x12';
                const [duplicatePosterKey,setDuplicatePosterKey]=useState('');
                React.useLayoutEffect(()=>{
                    if(singleSidePoster&&(printConfig.activeSide!=='front'||printConfig.idPosition==='back'))
                        setPrintConfig(prev=>({...prev,activeSide:'front',idPosition:prev.idPosition==='back'?'bottom-right':prev.idPosition}));
                },[singleSidePoster,printConfig.activeSide,printConfig.idPosition]);
                const signatureApi=window.TocaquiIdentifierContrast;
                const signatureGroups=signatureApi.signatureGroups(printConfig.signatureKinds,printConfig.signatureValues,printConfig.signatureSizes,printConfig.signaturePositions);
                const signatureIncomplete=!printConfig.signatureKinds.length||printConfig.signatureKinds.some(kind=>!signatureApi.signatureText(kind,printConfig.signatureValues[kind]));
                const signatureOnSide=side=>printConfig.signatureEnabled&&(singleSidePoster?'front':printConfig.signatureSide)===side;
                const [signatureWarning,setSignatureWarning]=useState('');
                React.useEffect(()=>{
                    if(!signatureOnSide(printConfig.activeSide)){setSignatureWarning('');return;}
                    const frame=requestAnimationFrame(()=>{
                        const issue=signatureIncomplete?'Completa las firmas seleccionadas o desmárcalas.':window.TocaquiIdentifierContrast.signatureCollision(document.getElementById('studio-print-preview'))?'Una firma se superpone al QR, TAG u otra firma. Cambia su posición o tamaño.':'';
                        setSignatureWarning(issue);
                    });
                    return()=>cancelAnimationFrame(frame);
                });
                const printInFlight=React.useRef(false);
                const printSelectionRef=React.useRef([]);
                const printA4Sheets = async () => {
                    if(printInFlight.current)return;
                    if(signatureOnSide(printConfig.activeSide)&&signatureIncomplete){showToast('Escribe la firma comercial o desactívala antes de imprimir.','warning');return;}
                    if(!artworkReady){showToast('Espera a que termine la adaptación de la imagen.','warning');return;}
                    const root = document.getElementById('print-area-wrapper');
                    if (!root || !root.querySelector('.print-page-a4')) {
                        showToast('Selecciona al menos una tarjeta para imprimir.','warning');
                        return;
                    }
                    printInFlight.current=true;
                    try{
                    const ids=[...new Set(allPrintItems.map(item=>item.id))].sort();
                    const images=Array.from(root.querySelectorAll('img')),sources=images.map(img=>img.getAttribute('src')),side=root.dataset.printSide;
                    const signatureSnapshot=()=>JSON.stringify([...root.querySelectorAll('[data-print-signature]')].map(n=>[n.textContent,n.dataset.signaturePosition,[...n.children].map(line=>[line.dataset.signatureKind,line.style.fontSize])]));
                    const beforeSignature=signatureSnapshot();
                    const intact=()=>root.isConnected&&signatureSnapshot()===beforeSignature&&root.dataset.printSide===side&&JSON.stringify(ids)===JSON.stringify([...new Set(printSelectionRef.current)].sort())&&images.length===root.querySelectorAll('img').length&&images.every((img,i)=>img.isConnected&&img.getAttribute('src')===sources[i]&&img.complete&&img.naturalWidth>0);
                    await window.TocaquiPrintReadiness.waitForPrintImages(images);
                    await window.TocaquiIdentifierContrast.waitForLabels(root);
                    if(!intact())throw new Error('La selección o el diseño cambió; vuelve a iniciar la impresión.');
                    if(signatureOnSide(side)&&window.TocaquiIdentifierContrast.signatureCollision(document.getElementById('studio-print-preview')))throw new Error('Una firma se superpone al QR, TAG u otra firma. Cambia su posición o tamaño.');
                    await markCardsExposed(ids,'print');
                    await window.TocaquiIdentifierContrast.waitForLabels(root);
                    if(!intact())throw new Error('La selección o el diseño cambió; vuelve a iniciar la impresión.');
                    const job=await window.TocaquiPrintReadiness.preparePrintSnapshot(root,landscapePreview);
                    if(!intact()){job.dispose();throw new Error('La selección o el diseño cambió; vuelve a iniciar la impresión.');}
                    try{window.print()}catch(error){job.dispose();throw error;}
                    }catch(error){showToast('No se pudo preparar la impresión: '+(error.message||error),'error');}
                    finally{printInFlight.current=false;}
                };
                const [qrCodeImages, setQrCodeImages] = useState({});
                const [printBatchFilter, setPrintBatchFilter] = useState(() => {
                    try{
                        const locked=sessionStorage.getItem('tocaqui_print_locked_batch_v1');
                        if(locked)return locked;
                    }catch{}
                    const selected = qrs.filter(q => selectedQrIdsForSheet.includes(q.id));
                    const ids = [...new Set(selected.map(q=>q.batchId || 'legacy'))];
                    return selected.length && ids.length === 1 ? ids[0] : 'all';
                });
                const [printBatchPickerOpen, setPrintBatchPickerOpen] = useState(false);
                const [printBatchSearch, setPrintBatchSearch] = useState('');
                const [printDirectSearch, setPrintDirectSearch] = useState('');
                const [printDirectPage, setPrintDirectPage] = useState(1);
                const printDirectPageSize = 10;
                const [mobilePrintStage,setMobilePrintStage]=useState(()=>printSelectionEntry?'selection':'format');
                useEffect(()=>{if(printSelectionEntry)setPrintSelectionEntry(false)},[printSelectionEntry]);
                const [quickPrintDialog,setQuickPrintDialog]=useState('');
                const [quickApplyComposition,setQuickApplyComposition]=useState(false);
                const [quickDesignSearch,setQuickDesignSearch]=useState('');
                const [quickDesignTheme,setQuickDesignTheme]=useState('all');
                const [quickDesignPage,setQuickDesignPage]=useState(1);
                const [mobilePrintSelection,setMobilePrintSelection]=useState(()=>selectedQrIdsForSheet.length&&!printComposition.length?'direct':'lot');
                const [previewZoom, setPreviewZoom] = useState(58);
                const [fitPreview, setFitPreview] = useState(true);
                const paperViewportRef=useRef(null);
                const [paperViewportWidth,setPaperViewportWidth]=useState(0);
                const landscapePreview=customGeometry?customGeometry.w>customGeometry.h:['pvc-vertical','10x15'].includes(printConfig.templateType);
                const sheetWidthPx=(landscapePreview?297:210)*96/25.4;
                const fittedZoom=Math.max(10,Math.min(58,Math.floor((Math.max(0,paperViewportWidth||window.innerWidth-32)-10)*100/sheetWidthPx)));
                const effectiveZoom=fitPreview?fittedZoom:previewZoom;
                React.useLayoutEffect(()=>{
                    const element=paperViewportRef.current;if(!element)return;
                    const measure=()=>setPaperViewportWidth(element.clientWidth);
                    measure();
                    const observer=typeof ResizeObserver==='function'?new ResizeObserver(measure):null;
                    observer?.observe(element);window.addEventListener('resize',measure);
                    return()=>{observer?.disconnect();window.removeEventListener('resize',measure)};
                },[]);
                React.useLayoutEffect(()=>{if(fitPreview&&paperViewportRef.current)paperViewportRef.current.scrollLeft=0;},[fitPreview,effectiveZoom]);
                const [straightGuides,setStraightGuides]=useState(false);
                const [curvedGuides,setCurvedGuides]=useState(roundedPlaque);
                const showCutGuides=straightGuides||curvedGuides;
                useEffect(()=>{if(roundedPlaque)setCurvedGuides(true);},[printConfig.templateType]);
                const [artworkFitMode, setArtworkFitMode] = useState('auto');
                const [artworkBleedMm, setArtworkBleedMm] = useState(() => {
                    const raw=localStorage.getItem('tocaqui_print_bleed_mm_v1');
                    const saved=Number(raw);
                    return raw !== null && Number.isFinite(saved) && saved >= 0 && saved <= 1.5 ? saved : 1;
                });
                const saveArtworkBleed = value => {
                    const next=Math.max(0,Math.min(1.5,Number(value)||0));
                    setArtworkBleedMm(next);
                    localStorage.setItem('tocaqui_print_bleed_mm_v1',String(next));
                };
                const [artworkWidthPct, setArtworkWidthPct] = useState(() => {
                    const raw=localStorage.getItem('tocaqui_print_artwork_width_v1');
                    const saved=Number(raw);
                    return raw !== null && Number.isFinite(saved) && saved >= 100 && saved <= 110 ? saved : 100;
                });
                const saveArtworkWidth = value => {
                    const next=Math.max(100,Math.min(110,Number(value)||100));
                    setArtworkWidthPct(next);
                    localStorage.setItem('tocaqui_print_artwork_width_v1',String(next));
                };
                const [customTemplateFileName, setCustomTemplateFileName] = useState({ front: '', back: '' });
                const [printCardPickerOpen, setPrintCardPickerOpen] = useState(false);
                const [printTemplatePickerOpen, setPrintTemplatePickerOpen] = useState(false);
                const [printMixBatchPickerOpen, setPrintMixBatchPickerOpen] = useState(false);
                const [printMixBatchSearch, setPrintMixBatchSearch] = useState('');
                const [printCardSearch, setPrintCardSearch] = useState('');
                const [printTemplateSearch, setPrintTemplateSearch] = useState('');
                const [printTemplateFormatFilter, setPrintTemplateFormatFilter] = useState('all');
                const [qrMoveEnabled, setQrMoveEnabled] = useState(true);
                const [qrDragPosition, setQrDragPosition] = useState(() => {
                    try {
                        const saved = JSON.parse(localStorage.getItem('tocaqui_print_qr_position_v1') || 'null');
                        return saved && Number.isFinite(saved.x) && Number.isFinite(saved.y) ? saved : null;
                    } catch { return null; }
                });
                const [qrDragDraft, setQrDragDraft] = useState(null);
                const readQrPositions = key => {
                    try { const data=JSON.parse(localStorage.getItem(key)||'{}'); return Object.fromEntries(Object.entries(data||{}).filter(([,p])=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=100&&p.y>=0&&p.y<=100).map(([key,p])=>[key,{x:p.x,y:p.y,...(Number.isFinite(p.size)&&p.size>=35&&p.size<=130?{size:p.size}:{})}])); } catch { return {}; }
                };
                const [supplementQrPositions,setSupplementQrPositions]=useState(()=>readQrPositions('tocaqui_print_qr_supplement_v1'));
                const [individualQrPositions,setIndividualQrPositions]=useState(()=>readQrPositions('tocaqui_print_qr_individual_v1'));
                const [individualQrSelection,setIndividualQrSelection]=useState(null);
                const [individualQrDraft,setIndividualQrDraft]=useState(null);
                const [qrEditor,setQrEditor]=useState(null);
                const individualKeyFor=item=>JSON.stringify([item.id,item._printFormat||printConfig.templateType,item._printTemplate?.id||printConfig.selectedTemplateId||'default']);
                const supplementKeyFor=item=>JSON.stringify([item.batchId,item._printTemplate?.id||'default']);
                const cancelIndividualQr=()=>{setIndividualQrSelection(null);setIndividualQrDraft(null);};
                const saveIndividualQr=()=>{
                    if(!individualQrSelection||!individualQrDraft)return;
                    const next={...individualQrPositions,[individualQrSelection.key]:{...individualQrPositions[individualQrSelection.key],...individualQrDraft}};
                    try {localStorage.setItem('tocaqui_print_qr_individual_v1',JSON.stringify(next));setIndividualQrPositions(next);cancelIndividualQr();showToast('Posición individual guardada en este dispositivo.','success');}
                    catch {showToast('No se pudo guardar la posición. Inténtalo otra vez.','error');}
                };
                const resetIndividualQr=()=>{
                    if(!individualQrSelection)return;
                    const next={...individualQrPositions};delete next[individualQrSelection.key];
                    try {localStorage.setItem('tocaqui_print_qr_individual_v1',JSON.stringify(next));setIndividualQrPositions(next);cancelIndividualQr();showToast('La tarjeta vuelve a usar la posición del lote.','info');}
                    catch {showToast('No se pudo restablecer la posición.','error');}
                };
                // Keep independent, unsaved adjustments for each design while editing the sheet.
                const [qrLayoutDrafts, setQrLayoutDrafts] = useState(()=>{
                    try{
                        const saved=JSON.parse(localStorage.getItem('tocaqui_print_qr_layout_drafts_v1')||'{}');
                        return Object.fromEntries(Object.entries(saved||{}).filter(([,layout])=>layout?.position&&Number.isFinite(layout.position.x)&&Number.isFinite(layout.position.y)&&layout.position.x>=0&&layout.position.x<=100&&layout.position.y>=0&&layout.position.y<=100&&Number.isFinite(layout.size)&&layout.size>=35&&layout.size<=130));
                    }catch{return {};}
                });
                useEffect(()=>{try{localStorage.setItem('tocaqui_print_qr_layout_drafts_v1',JSON.stringify(qrLayoutDrafts));}catch{}},[qrLayoutDrafts]);
                const qrDefaultLayout = useRef({position:qrDragPosition || {x:50,y:50}, size:65});
                const qrDragRef = useRef(null);
                const activeQrPosition = qrDragDraft?.scope==='base' ? qrDragDraft.position : qrDragPosition;
                const clampQr = value => Math.min(90, Math.max(10, value));
                const saveQrPosition = position => {
                    const next = {x:clampQr(position.x), y:clampQr(position.y)};
                    setQrDragPosition(next);
                    if (printMixTemplateId) setQrLayoutDrafts(prev=>({...prev,[printMixTemplateId]:{...(prev[printMixTemplateId] || {}),position:next,size:printConfig.qrSizePx}}));
                    localStorage.setItem('tocaqui_print_qr_position_v1', JSON.stringify(next));
                    return next;
                };
                const nudgeQr = (dx,dy) => {
                    const current = qrDragPosition || {x:50,y:50};
                    saveQrPosition({x:current.x+dx,y:current.y+dy});
                };
                const updateQrDrag = event => {
                    const drag = qrDragRef.current;
                    if (!drag || event.pointerId !== drag.pointerId) return;
                    const rect = drag.card.getBoundingClientRect();
                    if (!rect.width || !rect.height) return;
                    const x = Math.min(100-drag.marginX,Math.max(drag.marginX,drag.start.x + (event.clientX-drag.startClientX)/rect.width*100));
                    const y = Math.min(100-drag.marginY,Math.max(drag.marginY,drag.start.y + (event.clientY-drag.startClientY)/rect.height*100));
                    setQrDragDraft({scope:drag.scope,key:drag.key,position:{x,y}});
                };
                const finishQrDrag = event => {
                    const drag=qrDragRef.current;
                    if(!drag || event.pointerId!==drag.pointerId)return;
                    const rect=drag.card.getBoundingClientRect();
                    if(rect.width && rect.height) {
                        const x=Math.min(100-drag.marginX,Math.max(drag.marginX,drag.start.x+(event.clientX-drag.startClientX)/rect.width*100));
                        const y=Math.min(100-drag.marginY,Math.max(drag.marginY,drag.start.y+(event.clientY-drag.startClientY)/rect.height*100));
                        if(drag.scope==='editor') setQrEditor(prev=>prev?{...prev,drafts:{...prev.drafts,[drag.key]:{...prev.drafts[drag.key],position:{x,y},changed:true,clear:false}}}:prev);
                        else if(drag.scope==='individual') setIndividualQrDraft({x,y});
                        else if(drag.scope==='supplement'){
                            const next={...supplementQrPositions,[drag.key]:{...supplementQrPositions[drag.key],x,y}};
                            setSupplementQrPositions(next);
                            try{localStorage.setItem('tocaqui_print_qr_supplement_v1',JSON.stringify(next));}catch{showToast('Posición aplicada en esta hoja, pero no se pudo guardar.','warning');}
                        } else saveQrPosition({x,y});
                    }
                    setQrDragDraft(null);
                    qrDragRef.current=null;
                };

                const itemsPerPage = customGeometry?.count || (({
                    'pvc-horizontal':10,
                    'pvc-vertical':10,
                    '10x15':2,
                    'plaque-8x8':6,'plaque-10x10':4,'plaque-12x12':2,
                    'magnet-horizontal':18,
                    'magnet-square':15
                })[printConfig.templateType] || 10);
                const printBatches = useMemo(() => [...new Map(qrs.map(q => {
                    const id=q.batchId || 'legacy';
                    return [id,{id,name:q.batchName || 'Tarjetas anteriores',productType:q.productType || 'pvc-horizontal'}];
                })).values()].map(batch=>({
                    ...batch,
                    total:qrs.filter(q=>(q.batchId||'legacy')===batch.id).length
                })), [qrs]);
                useEffect(()=>{
                    let locked='';
                    try{locked=sessionStorage.getItem('tocaqui_print_locked_batch_v1')||''}catch{}
                    if(locked && printBatches.some(batch=>batch.id===locked) && printBatchFilter!==locked){
                        setPrintBatchFilter(locked);
                        setPrintDirectPage(1);
                    }
                },[adminTab,printBatches.length]);
                useEffect(()=>{
                    if(printBatchFilter==='all'){
                        try{sessionStorage.removeItem('tocaqui_print_locked_batch_v1')}catch{}
                        return;
                    }
                    try{sessionStorage.setItem('tocaqui_print_locked_batch_v1',printBatchFilter)}catch{}
                    const allowed=new Set(qrs.filter(q=>(q.batchId||'legacy')===printBatchFilter).map(q=>q.id));
                    setSelectedQrIdsForSheet(prev=>prev.filter(id=>allowed.has(id)));
                },[printBatchFilter]);

                // Reservations are persisted independently of issued cards; fetch the actual lot registry.
                const [printLotRegistry,setPrintLotRegistry]=useState([]);
                const [printLotsState,setPrintLotsState]=useState('loading');
                const [printLotsRetry,setPrintLotsRetry]=useState(0);
                useEffect(()=>{
                    let live=true;setPrintLotsState('loading');
                    if(workshopSession)workshopApi({action:'listBatches',session:workshopSession})
                        .then(result=>{if(!Array.isArray(result.batches))throw new Error('Lotes incompletos');if(live){setPrintLotRegistry(result.batches);setPrintLotsState('ready')}})
                        .catch(()=>{if(live)setPrintLotsState('error')});
                    return ()=>{live=false};
                },[workshopSession,printLotsRetry]);
                const printLotChoices=useMemo(()=>{
                    const registry=new Map(printLotRegistry.map(b=>[b.batchId,b]));
                    const issued=printBatches.filter(b=>!registry.get(b.id)?.archived).map(b=>{
                        const meta=registry.get(b.id);
                        return {...b,name:meta?.name||b.name,createdAt:meta?.createdAt||qrs.find(q=>(q.batchId||'legacy')===b.id)?.createdAt||0};
                    });
                    const reserved=printLotRegistry.filter(b=>b.reserved&&!b.archived&&!issued.some(i=>i.id===b.batchId)).map(b=>({id:b.batchId,name:b.name,productType:b.productType,total:b.quantity,createdAt:b.createdAt,reserved:true}));
                    return [...issued,...reserved].sort((a,b)=>(new Date(b.createdAt||0).getTime()||0)-(new Date(a.createdAt||0).getTime()||0));
                },[printBatches,printLotRegistry,qrs]);
                const matchingReservations=printLotChoices.filter(b=>b.reserved&&b.productType===printConfig.templateType);
                const openReservedLot=batch=>{setBatchOpenOrigin('print');setBatchOpenRequest(batch.id);setAdminTab('batch')};
                const filteredPrintBatches = useMemo(() => {
                    const term=printBatchSearch.trim().toLowerCase();
                    if(!term)return printLotChoices;
                    return printLotChoices.filter(batch=>[batch.name,batch.id].some(v=>String(v||'').toLowerCase().includes(term)));
                }, [printLotChoices,printBatchSearch]);
                const archivedPrintLots=useMemo(()=>new Set(printLotRegistry.filter(b=>b.archived).map(b=>b.batchId)),[printLotRegistry]);
                const cardMatchesPrintFormat=(q,format)=>!archivedPrintLots.has(q.batchId)&&(q.productType?q.productType===format:format!=='plaque-8x8');
                const visiblePrintQrs = useMemo(() => {
                    const term=printDirectSearch.trim().toLowerCase();
                    return qrs.filter(q => {
                        const matchBatch=printBatchFilter === 'all' || (q.batchId || 'legacy') === printBatchFilter;
                        const matchTerm=!term || [cardNumber(q),q.businessName,q.batchName,q.batchId]
                            .some(v=>String(v||'').toLowerCase().includes(term));
                        return matchBatch && matchTerm && cardMatchesPrintFormat(q,printConfig.templateType);
                    });
                }, [qrs, printBatchFilter, printDirectSearch,printConfig.templateType,archivedPrintLots]);
                useEffect(()=>{setPrintDirectPage(1)},[printBatchFilter,printDirectSearch]);
                const printDirectPageCount=Math.max(1,Math.ceil(visiblePrintQrs.length/printDirectPageSize));
                const safePrintDirectPage=Math.min(printDirectPage,printDirectPageCount);
                const pagedPrintQrs=visiblePrintQrs.slice((safePrintDirectPage-1)*printDirectPageSize,safePrintDirectPage*printDirectPageSize);
                const selectedPrintBatch=printBatchFilter==='all'?null:printLotChoices.find(batch=>batch.id===printBatchFilter&&!batch.reserved);
                useEffect(()=>{if(archivedPrintLots.has(printBatchFilter)){setPrintBatchFilter('all');setSelectedQrIdsForSheet([])}},[archivedPrintLots,printBatchFilter]);
                const selectedMixBatch = printBatches.find(batch=>batch.id===printMixBatchId && batch.productType===printConfig.templateType && !archivedPrintLots.has(batch.id)) || null;
                const mixBatchCards = useMemo(() => {
                    if(!selectedMixBatch) return [];
                    return qrs.filter(card=>(card.batchId||'legacy')===selectedMixBatch.id && cardMatchesPrintFormat(card,printConfig.templateType));
                }, [qrs, selectedMixBatch?.id,printConfig.templateType,archivedPrintLots]);
                const mixAssignedCardIds = useMemo(() => new Set(printComposition.map(entry=>entry.cardId)), [printComposition]);
                const mixAvailableCards = useMemo(() => mixBatchCards.filter(card=>!mixAssignedCardIds.has(card.id)), [mixBatchCards, mixAssignedCardIds]);

                const isPrintTemplateCompatible = TocaquiCustomFormats.compatible;
                const mixTemplates = useMemo(() => {
                    const term=printTemplateSearch.trim().toLowerCase();
                    const format=printConfig.templateType;
                    return templates
                        .filter(t=>isPrintTemplateCompatible(format, t.category))
                        .filter(t=>!term || String(t.name||'').toLowerCase().includes(term) || String(t.category||'').toLowerCase().includes(term))
                        .sort((a,b)=>Number(b.category===format)-Number(a.category===format)||String(a.name||'').localeCompare(String(b.name||''),'es'));
                }, [templates, printTemplateSearch, selectedMixBatch?.productType, printConfig.templateType]);

                const selectedPrintTemplate = templates.find(t=>t.id===printMixTemplateId)||null;
                useEffect(() => {
                    const tpl=templates.find(t=>t.id===printMixTemplateId);
                    if (!tpl) return;
                    const layout=qrLayoutDrafts[tpl.id] || tpl.printQrLayout || qrDefaultLayout.current;
                    setQrDragPosition(layout.position || qrDefaultLayout.current.position);
                    setPrintConfig(prev=>({...prev,qrSizePx:Number.isFinite(layout.size)?layout.size:qrDefaultLayout.current.size}));
                }, [printMixTemplateId]);
                const selectQrTemplate = tpl => {
                    if (!tpl || tpl.id===printMixTemplateId) return;
                    const layout=qrLayoutDrafts[tpl.id] || tpl.printQrLayout || qrDefaultLayout.current;
                    setQrDragPosition(layout.position || qrDefaultLayout.current.position);
                    setPrintConfig(prev=>({...prev,qrSizePx:Number.isFinite(layout.size)?layout.size:qrDefaultLayout.current.size}));
                    setPrintMixTemplateId(tpl.id);
                };
                const printFormatLabel = value =>
                    value==='pvc-horizontal' ? 'PVC horizontal' :
                    value==='pvc-vertical' ? 'PVC vertical' :
                    value==='10x15' ? 'Letrero 10×15' :
                    value==='plaque-8x8' ? 'Placa 8×8 cm' :
                    value==='plaque-10x10' ? 'Placa 10×10 cm' :
                    value==='plaque-12x12' ? 'Placa 12×12 cm' :
                    value==='magnet-horizontal' ? 'Imán 6×4 cm' :
                    value==='magnet-square' ? 'Imán 5×5 cm' :
                    customFormatLabel(value)||'Formato';

                const chooseMixBatch = batchId => {
                    if(batchId===printMixBatchId) return;
                    if(printComposition.length) {
                        setPrintComposition([]);
                        showToast('Se cambió el lote base y se limpió la composición anterior.','info');
                    }
                    setPrintMixBatchId(batchId);
                    setSelectedQrIdsForSheet([]);setPrintBatchFilter(batchId);setPrintDirectPage(1);
                    const batch=printBatches.find(item=>item.id===batchId);
                    if(batch && batch.productType!==printConfig.templateType){
                        setPrintConfig(prev=>({...prev,templateType:batch.productType}));
                    }
                    setPrintMixQty(1);
                };

                const choosePrintTemplate = tpl => {
                    if(selectedMixBatch && !isPrintTemplateCompatible(selectedMixBatch.productType, tpl.category)){
                        showToast('Selecciona un formato físico válido para el lote.','warning');
                        return;
                    }
                    setPrintConfig(prev=>({...prev,selectedTemplateId:tpl.id,customFrontBg:tpl.frontBg||'',customBackBg:tpl.backBg||'',theme:tpl.frontBg?'custom':(tpl.defaultTheme||'dark-neon')}));
                    selectQrTemplate(tpl);
                    setPrintTemplatePickerOpen(false);
                    setPrintTemplateSearch('');
                    setPrintTemplateFormatFilter('all');
                };

                useEffect(() => {
                    const compatible=printBatches.filter(batch=>batch.productType===printConfig.templateType&&!archivedPrintLots.has(batch.id));
                    if(!compatible.some(batch=>batch.id===printMixBatchId)){
                        const existingCard=qrs.find(card=>card.id===printComposition[0]?.cardId);
                        const existingBatch=existingCard ? compatible.find(batch=>batch.id===(existingCard.batchId||'legacy')) : null;
                        const preferred=printBatchFilter!=='all' ? compatible.find(batch=>batch.id===printBatchFilter) : null;
                        const next=existingBatch || preferred || compatible.find(batch=>batch.id!=='legacy') || compatible[0];
                        setPrintMixBatchId(next?.id||'');
                    }
                }, [printBatches, printBatchFilter, printMixBatchId, qrs, printComposition,printConfig.templateType,archivedPrintLots]);

                useEffect(() => {
                    setPrintComposition(prev=>{
                        const seen=new Set();
                        const next=prev.filter(entry=>{
                            if(!entry?.cardId || seen.has(entry.cardId)) return false;
                            seen.add(entry.cardId);
                            return true;
                        });
                        return next.length===prev.length ? prev : next;
                    });
                }, []);

                useEffect(() => {
                    const format=printConfig.templateType;
                    const compatible=templates.find(t=>t.id===printMixTemplateId && isPrintTemplateCompatible(format, t.category));
                    if(!compatible){
                        const first=templates.find(t=>t.id===printConfig.selectedTemplateId && isPrintTemplateCompatible(format,t.category))
                            || templates.find(t=>t.category===format)
                            || templates.find(t=>isPrintTemplateCompatible(format, t.category));
                        setPrintMixTemplateId(first?.id || '');
                    }
                }, [templates, selectedMixBatch?.productType, printConfig.templateType, printMixTemplateId]);

                const compositionItems = useMemo(() => {
                    return printComposition.map(entry => {
                        const card = qrs.find(q => q.id === entry.cardId);
                        const tpl = templates.find(t => t.id === entry.templateId);
                        if (!card || !tpl || !cardMatchesPrintFormat(card,printConfig.templateType) || (card.batchId||'legacy')!==selectedMixBatch?.id || !isPrintTemplateCompatible(printConfig.templateType, tpl.category)) return null;
                        return {...card, _printEntryId:entry.id, _printTemplate:tpl};
                    }).filter(Boolean);
                }, [printComposition, qrs, templates, printConfig.templateType,selectedMixBatch?.id,archivedPrintLots]);

                const selectedItems = useMemo(() => {
                    if (printComposition.length) return compositionItems.length===printComposition.length?compositionItems:[];
                    return qrs
                        .filter(q => selectedQrIdsForSheet.includes(q.id))
                        .filter(q=>cardMatchesPrintFormat(q,printConfig.templateType))
                        .filter(q => printBatchFilter==='all' || (q.batchId||'legacy')===printBatchFilter)
                        .map(q => {
                            const tpl = !printConfig.selectedTemplateId && !printConfig.customFrontBg && !printConfig.customBackBg && q.designTemplateId ? templates.find(t => t.id === q.designTemplateId && isPrintTemplateCompatible(printConfig.templateType,t.category)) : null;
                            return tpl ? { ...q, _printTemplate:tpl } : q;
                        });
                }, [compositionItems, qrs, selectedQrIdsForSheet, templates, printBatchFilter,printConfig.selectedTemplateId,printConfig.customFrontBg,printConfig.customBackBg,printConfig.templateType,printComposition.length,archivedPrintLots]);
                const [smallBatch,setSmallBatch]=useState('');
                const [smallTemplate,setSmallTemplate]=useState('');
                const [smallIds,setSmallIds]=useState([]);
                const [smallDraft,setSmallDraft]=useState(null);
                const [smallDesignSearch,setSmallDesignSearch]=useState('');
                const smallEnabled=printConfig.templateType==='plaque-10x10';
                const smallCapacity=smallEnabled?Math.ceil(selectedItems.length/4)*2:0;
                const smallPlanCapacity=smallEnabled?Math.max(2,smallCapacity):0;
                const smallLots=printLotChoices.filter(b=>!b.reserved&&b.productType==='plaque-8x8'&&!printLotRegistry.some(m=>m.batchId===b.id&&m.archived));
                const smallDesigns=templates.filter(t=>isPrintTemplateCompatible('plaque-8x8',t.category));
                const cardsForSmallLot=batch=>qrs.filter(q=>q.productType==='plaque-8x8'&&q.batchId===batch&&smallLots.some(b=>b.id===batch)).sort((a,b)=>String(cardNumber(a)).localeCompare(String(cardNumber(b)),undefined,{numeric:true}));
                const draftCards=smallDraft?cardsForSmallLot(smallDraft.batch):[];
                const draftValid=Boolean(smallDraft&&smallPlanCapacity&&smallDesigns.some(t=>t.id===smallDraft.template)&&smallLots.some(b=>b.id===smallDraft.batch)&&smallDraft.ids.length>0&&smallDraft.ids.length<=smallPlanCapacity&&new Set(smallDraft.ids).size===smallDraft.ids.length&&smallDraft.ids.every(id=>draftCards.some(c=>c.id===id)));
                const startSmallDraft=()=>{
                    if(!smallPlanCapacity)return;
                    setSmallDesignSearch('');setSmallDraft({batch:smallBatch,template:smallTemplate,ids:smallIds.slice(0,smallPlanCapacity)});
                };
                const confirmSmallDraft=()=>{
                    if(!draftValid)return;
                    setSmallBatch(smallDraft.batch);
                    setSmallTemplate(smallDraft.template);
                    setSmallIds([...smallDraft.ids]);
                    setSmallDraft(null);
                };
                const toggleDraftTag=id=>setSmallDraft(d=>d?{...d,ids:d.ids.includes(id)?d.ids.filter(x=>x!==id):d.ids.length<smallPlanCapacity?[...d.ids,id]:d.ids}:d);
                const smallItems=useMemo(()=>{
                    if(!smallCapacity||!smallBatch||!smallTemplate||!smallLots.some(b=>b.id===smallBatch))return [];
                    const tpl=templates.find(t=>t.id===smallTemplate&&isPrintTemplateCompatible('plaque-8x8',t.category));
                    if(!tpl)return [];
                    const ids=smallIds.slice(0,smallCapacity);
                    return ids.map(id=>qrs.find(q=>q.id===id&&q.productType==='plaque-8x8'&&q.batchId===smallBatch)).filter(Boolean).map(q=>({...q,_printTemplate:tpl,_printFormat:'plaque-8x8'}));
                },[smallCapacity,smallBatch,smallTemplate,smallIds,qrs,templates,printLotRegistry,printBatches]);
                useEffect(()=>{if(smallCapacity>0)setSmallIds(prev=>prev.length>smallCapacity?prev.slice(0,smallCapacity):prev);if(!smallEnabled)setSmallDraft(null)},[smallCapacity,smallEnabled]);
                const allPrintItems=useMemo(()=>[...selectedItems,...smallItems],[selectedItems,smallItems]);
                useEffect(()=>{if(individualQrSelection&&!allPrintItems.some(item=>individualKeyFor(item)===individualQrSelection.key))cancelIndividualQr();},[allPrintItems,printConfig.selectedTemplateId,printConfig.templateType]);
                printSelectionRef.current=allPrintItems.map(item=>item.id);
                const artworkSourceFor=(item,side)=>item._printTemplate
                    ?(side==='front'?item._printTemplate.frontBg:item._printTemplate.backBg)
                    :(side==='front'?printConfig.customFrontBg:printConfig.customBackBg);
                const artworkKeyFor=(item,source)=>JSON.stringify([item._printFormat||printConfig.templateType,source]);
                const artworkSources=useMemo(()=>[...new Set(allPrintItems.map(item=>{const source=artworkSourceFor(item,printConfig.activeSide);return source?artworkKeyFor(item,source):null}).filter(Boolean))],
                    [allPrintItems,printConfig.activeSide,printConfig.customFrontBg,printConfig.customBackBg,printConfig.templateType]);
                const [fittedArtwork,setFittedArtwork]=useState({format:'',mode:'',values:new Map(),error:false});
                const [artworkRetry,setArtworkRetry]=useState(0);
                useEffect(()=>{
                    let live=true;
                    const format=printConfig.templateType,mode=artworkFitMode;
                    Promise.all(artworkSources.map(async key=>{const [itemFormat,source]=JSON.parse(key);return [key,await fitPrintArtwork(source,itemFormat,mode)]}))
                        .then(entries=>{if(live)setFittedArtwork({format,mode,values:new Map(entries),error:false})})
                        .catch(()=>{if(live)setFittedArtwork({format,mode,values:new Map(),error:true})});
                    return ()=>{live=false};
                },[artworkSources,printConfig.templateType,artworkFitMode,artworkRetry]);
                const fitCurrent=fittedArtwork.format===printConfig.templateType&&fittedArtwork.mode===artworkFitMode;
                const artworkReady=!artworkSources.length||(fitCurrent&&!fittedArtwork.error&&artworkSources.every(key=>fittedArtwork.values.has(key)));
                // Automatic mode uses the exact safe trim area. Manual expansion remains available in crop mode.
                const effectiveArtworkBleed=artworkFitMode==='cover'?artworkBleedMm:0;
                const effectiveArtworkWidth=artworkFitMode==='cover'?artworkWidthPct:100;
                const selectedPosterKey=printConfig.templateType==='10x15'&&selectedItems.length===1?String(selectedItems[0]._printEntryId||selectedItems[0].id):'';
                const duplicatePoster=Boolean(selectedPosterKey&&selectedPosterKey===duplicatePosterKey);
                useEffect(()=>{if(duplicatePosterKey!==selectedPosterKey)setDuplicatePosterKey('');},[selectedPosterKey]);
                const printItems=useMemo(()=>duplicatePoster?[selectedItems[0],{...selectedItems[0],_printEntryId:'studio-copy-'+selectedPosterKey}]:selectedItems,[selectedItems,duplicatePoster,selectedPosterKey]);

                const compositionGroups = useMemo(() => {
                    const map = new Map();
                    printComposition.forEach(entry => {
                        const card=qrs.find(q=>q.id===entry.cardId);
                        const tpl=templates.find(t=>t.id===entry.templateId);
                        if(!card || !tpl || !isPrintTemplateCompatible(printConfig.templateType, tpl.category)) return;
                        const key=tpl.id;
                        const prev=map.get(key) || {key,tpl,cards:[],count:0};
                        prev.cards.push(card);
                        prev.count++;
                        map.set(key,prev);
                    });
                    return [...map.values()];
                }, [printComposition,qrs,templates,printConfig.templateType]);

                const addToPrintComposition = () => {
                    const tpl=templates.find(t=>t.id===printMixTemplateId);
                    if(!selectedMixBatch){showToast('Selecciona un lote base.','warning');return;}
                    if(!tpl||!isPrintTemplateCompatible(selectedMixBatch.productType,tpl.category)){showToast('Selecciona una plantilla compatible con el lote.','warning');return;}
                    if(!mixAvailableCards.length){showToast('Todas las tarjetas de este lote ya tienen diseño en la composición.','info');return;}
                    const qty=Math.max(1,Math.min(Number(printMixQty)||1,mixAvailableCards.length));
                    const stamp=Date.now().toString(36);
                    const entries=mixAvailableCards.slice(0,qty).map((card,idx)=>({
                        id:'PRINT-'+stamp+'-'+idx+'-'+Math.random().toString(36).slice(2,7),
                        cardId:card.id,
                        templateId:tpl.id
                    }));
                    setPrintComposition(prev=>[...prev,...entries]);
                    setPrintMixQty(1);
                    showToast(entries.length+' TAG único(s) asignado(s) a '+tpl.name+'.','success');
                };

                const removeOneComposition = templateId => {
                    setPrintComposition(prev=>{
                        const idx=[...prev].reverse().findIndex(x=>x.templateId===templateId);
                        if(idx<0)return prev;
                        const real=prev.length-1-idx;
                        return prev.filter((_,i)=>i!==real);
                    });
                };

                const addOneComposition = templateId => {
                    const tpl=templates.find(t=>t.id===templateId);
                    const used=new Set(printComposition.map(entry=>entry.cardId));
                    const next=mixBatchCards.find(card=>!used.has(card.id));
                    if(!tpl || !next || !isPrintTemplateCompatible(printConfig.templateType,tpl.category)){showToast('No quedan TAG libres en este lote.','info');return;}
                    setPrintComposition(prev=>[...prev,{
                        id:'PRINT-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7),
                        cardId:next.id,
                        templateId:tpl.id
                    }]);
                };

                const pages = useMemo(() => {
                    const result = [];
                    for (let i = 0; i < printItems.length; i += itemsPerPage) {
                        result.push(printItems.slice(i, i + itemsPerPage));
                    }
                    return result;
                }, [printItems, itemsPerPage]);

                useEffect(() => {
                    allPrintItems.forEach(item => {
                        const tagUrl = getBaseTagUrl(item.trackingCode);
                        generateQRBase64(tagUrl, 280).then(url => {
                            setQrCodeImages(prev => ({ ...prev, [item.id]: url }));
                        });
                    });
                }, [allPrintItems]);

                const toggleSelectAll = () => {setSelectedQrIdsForSheet(visiblePrintQrs.map(q=>q.id));};
                const saveTemplateQrLayout = async () => {
                    const tpl=templates.find(t=>t.id===printMixTemplateId);
                    if(!tpl){showToast('Selecciona primero una plantilla en composición mixta.','warning');return;}
                    if(!qrDragPosition){showToast('Mueve o centra el QR antes de guardar su posición.','warning');return;}
                    const updated={...tpl,printQrLayout:{position:qrDragPosition,size:printConfig.qrSizePx},updatedAt:Date.now()};
                    const previousTemplates=templates;
                    const next=templates.map(t=>t.id===tpl.id?updated:t);
                    last.current={...last.current,templates:next};
                    setTemplates(next);
                    setQrLayoutDrafts(prev=>({...prev,[tpl.id]:updated.printQrLayout}));
                    showToast('Posición aplicada. Guardando…','info');
                    try {
                        if(!workshopSession) throw new Error('Inicia sesión para guardar la plantilla.');
                        const result=await workshopApi({action:'saveOne',session:workshopSession,kind:'templates',item:updated});
                        const saved=result.item||updated;
                        const confirmed=next.map(t=>t.id===saved.id?saved:t);
                        last.current={...last.current,templates:confirmed};
                        setTemplates(confirmed);
                        showToast('QR guardado · posición y tamaño confirmados en '+tpl.name+'.','success');
                    } catch(e){
                        last.current={...last.current,templates:previousTemplates};
                        setTemplates(previousTemplates);
                        showToast('No se pudo confirmar el QR; se restauró la posición anterior: '+(e.message||e),'error');
                    }
                };

                const renderCutGuides = (count,extraCount=0) => {
                    if(!showCutGuides) return null;
                    const g=getCutGuideGeometry(printConfig.templateType);
                    const primary=g.rects.slice(0,count);
                    const extra=getSupplementalRects(extraCount);
                    const contours=[...primary,...extra];
                    const straightGroup=rects=>{
                        const vertical=new Map(),horizontal=new Map();
                        for(const r of rects){
                            for(const x of [r.x,r.x+r.width]){
                                const v=vertical.get(x)||[r.y,r.y+r.height];
                                vertical.set(x,[Math.min(v[0],r.y),Math.max(v[1],r.y+r.height)]);
                            }
                            for(const y of [r.y,r.y+r.height]){
                                const h=horizontal.get(y)||[r.x,r.x+r.width];
                                horizontal.set(y,[Math.min(h[0],r.x),Math.max(h[1],r.x+r.width)]);
                            }
                        }
                        return [...vertical].map(([x,[y1,y2]])=>[x,y1,x,y2]).concat([...horizontal].map(([y,[x1,x2]])=>[x1,y,x2,y]));
                    };
                    const straight=plaqueFormat||customFormat?[...straightGroup(primary),...straightGroup(extra)]:[...g.xs.map(x=>[x,0,x,g.h]),...g.ys.map(y=>[0,y,g.w,y])];
                    const lines=[...(straightGuides?straight.map(([x1,y1,x2,y2],i)=><line key={'l'+i} x1={x1} y1={y1} x2={x2} y2={y2}/>):[]),...(curvedGuides?contours.map((r,i)=><rect key={'r'+i} x={r.x} y={r.y} width={r.width} height={r.height} rx={customFormat?r.rx:r.rx||3.18}/>):[])];
                    return <svg aria-hidden="true" className="sheet-cut-guides" viewBox={`0 0 ${g.w} ${g.h}`} preserveAspectRatio="none"><g fill="none" stroke="white" strokeWidth="0.35">{lines}</g><g fill="none" stroke="#111827" strokeWidth="0.12">{lines}</g></svg>;
                };

                // One editor for the actual sheet: select a lot/design or a single TAG; drafts never alter print until Save.
                const qrBaseGroupKey=item=>JSON.stringify(['base',item._printTemplate?.id||printConfig.selectedTemplateId||printMixTemplateId||'default']);
                const qrEditKey=(item,mode)=>mode==='individual'?JSON.stringify(['individual',individualKeyFor(item)]):item._printFormat?JSON.stringify(['supplement',supplementKeyFor(item)]):qrBaseGroupKey(item);
                const qrGroupPosition=item=>{
                    if(item._printFormat)return supplementQrPositions[supplementKeyFor(item)]||item._printTemplate?.printQrLayout?.position||qrDefaultLayout.current.position;
                    const tpl=item._printTemplate;
                    return (!tpl||tpl.id===printMixTemplateId)?qrDragPosition||{x:50,y:50}:(qrLayoutDrafts[tpl.id]||tpl.printQrLayout||qrDefaultLayout.current).position||{x:50,y:50};
                };
                const qrGroupSize=item=>{
                    const tpl=item._printTemplate;
                    return item._printFormat
                        ? (supplementQrPositions[supplementKeyFor(item)]?.size ?? tpl?.printQrLayout?.size ?? qrDefaultLayout.current.size)
                        : (!tpl||tpl.id===printMixTemplateId)?printConfig.qrSizePx:(qrLayoutDrafts[tpl.id]?.size??tpl.printQrLayout?.size??qrDefaultLayout.current.size);
                };
                const qrEditItems=qrEditor?.mode==='supplement'?smallItems:qrEditor?.mode==='individual'?allPrintItems:selectedItems;
                const qrEditGroups=[...new Map(qrEditItems.map(item=>[qrEditKey(item,qrEditor?.mode),item])).values()];
                const qrEditItem=qrEditor?.itemId?qrEditItems.find(item=>item.id===qrEditor.itemId):null;
                const qrEditActiveKey=qrEditItem?qrEditKey(qrEditItem,qrEditor.mode):null;
                const qrEditActive=qrEditActiveKey?qrEditor.drafts[qrEditActiveKey]:null;
                const makeQrEditorDraft=(item,mode)=>{
                    const position=(mode==='individual'?(individualQrSelection?.key===individualKeyFor(item)?individualQrDraft:null)||individualQrPositions[individualKeyFor(item)]:null)||qrGroupPosition(item);
                    const override=mode==='individual'?individualQrPositions[individualKeyFor(item)]?.size:undefined;
                    return {mode,itemId:item.id,position:{x:position.x,y:position.y},size:override??qrGroupSize(item),sizeOverride:override!=null,changed:false};
                };
                const openQrPositionEditor=(requestedMode='base')=>{
                    if(!allPrintItems.length||printConfig.activeSide!=='front')return;
                    const selected=individualQrSelection?allPrintItems.find(item=>individualKeyFor(item)===individualQrSelection.key):null;
                    const mode=selected?'individual':requestedMode;
                    const item=selected||(mode==='supplement'?smallItems[0]:selectedItems[0]);
                    if(!item)return;
                    const key=qrEditKey(item,mode);
                    setQrEditor({mode,itemId:item.id,drafts:{[key]:makeQrEditorDraft(item,mode)}});
                };
                const changeQrEditorTarget=(mode,item)=>{
                    const target=item||(mode==='base'?selectedItems[0]:mode==='supplement'?smallItems[0]:null);
                    setQrEditor(prev=>{
                        if(!prev)return prev;
                        if(!target)return {...prev,mode,itemId:null};
                        const key=qrEditKey(target,mode);
                        let draft=prev.drafts[key]||makeQrEditorDraft(target,mode);
                        if(mode==='individual'){
                            const group=prev.drafts[qrEditKey(target,target._printFormat?'supplement':'base')];
                            if(group&&!draft.sizeOverride)draft={...draft,size:group.size};
                            if(group&&(draft.clear||(!draft.changed&&!individualQrPositions[individualKeyFor(target)])))draft={...draft,position:{...group.position}};
                        }
                        return {...prev,mode,itemId:target.id,drafts:{...prev.drafts,[key]:draft}};
                    });
                };
                const adjustQrEditor=(dx,dy,center=false)=>{
                    if(!qrEditActive)return;
                    const canvas=document.querySelector('.studio-qr-editor-canvas');
                    const card=canvas?.querySelector('[data-qr-editor-card]'),qr=canvas?.querySelector('[data-signature-obstacle="qr"]');
                    const b=card?.getBoundingClientRect(),q=qr?.getBoundingClientRect();
                    const mx=b?.width&&q?Math.min(50,Math.max(10,q.width/b.width*50)):10;
                    const my=b?.height&&q?Math.min(50,Math.max(10,q.height/b.height*50)):10;
                    const x=center?50:Math.min(100-mx,Math.max(mx,qrEditActive.position.x+dx));
                    const y=center?50:Math.min(100-my,Math.max(my,qrEditActive.position.y+dy));
                    setQrEditor(prev=>({...prev,drafts:{...prev.drafts,[qrEditActiveKey]:{...prev.drafts[qrEditActiveKey],position:{x,y},changed:true,clear:false}}}));
                };
                const resizeQrEditor=value=>{
                    if(!qrEditActive)return;
                    const size=Math.min(130,Math.max(35,Math.round(Number(value))));
                    if(!Number.isFinite(size)||size===qrEditActive.size)return;
                    const canvas=document.querySelector('.studio-qr-editor-canvas');
                    const card=canvas?.querySelector('[data-qr-editor-card]'),qr=canvas?.querySelector('[data-signature-obstacle="qr"]');
                    const b=card?.getBoundingClientRect(),q=qr?.getBoundingClientRect(),img=qr?.querySelector('img')?.getBoundingClientRect();
                    const scale=img?.width?img.width/qrEditActive.size:1;
                    const mx=b?.width&&q&&img?Math.min(50,Math.max(10,(q.width-img.width+size*scale)/b.width*50)):10;
                    const my=b?.height&&q&&img?Math.min(50,Math.max(10,(q.height-img.height+size*scale)/b.height*50)):10;
                    const {x,y}=qrEditActive.position;
                    const position={x:Math.min(100-mx,Math.max(mx,x)),y:Math.min(100-my,Math.max(my,y))};
                    setQrEditor(prev=>({...prev,drafts:{...prev.drafts,[qrEditActiveKey]:{...prev.drafts[qrEditActiveKey],size,position,sizeOverride:true,changed:true,clear:false}}}));
                };
                const resetQrEditorIndividual=()=>{
                    if(!qrEditItem||qrEditor?.mode!=='individual')return;
                    const groupDraft=qrEditor.drafts[qrEditKey(qrEditItem,qrEditItem._printFormat?'supplement':'base')];
                    const position=groupDraft?.position||qrGroupPosition(qrEditItem);
                    setQrEditor(prev=>({...prev,drafts:{...prev.drafts,[qrEditActiveKey]:{...prev.drafts[qrEditActiveKey],position:{x:position.x,y:position.y},size:groupDraft?.size??qrGroupSize(qrEditItem),sizeOverride:false,changed:true,clear:true}}}));
                };
                const closeQrEditor=()=>{qrDragRef.current=null;setQrDragDraft(null);setQrEditor(null);};
                const saveQrEditor=()=>{
                    if(!qrEditor)return;
                    const individualNext={...individualQrPositions},supplementNext={...supplementQrPositions};
                    const baseDrafts={};let lastBase=null,individualChanged=false,supplementChanged=false;
                    const drafts=Object.values(qrEditor.drafts).filter(d=>d.changed);
                    for(const draft of drafts){
                        const item=allPrintItems.find(i=>i.id===draft.itemId);
                        if(!item)continue;
                        if(draft.mode==='individual'){if(draft.clear)delete individualNext[individualKeyFor(item)];else individualNext[individualKeyFor(item)]={...draft.position,...(draft.sizeOverride?{size:draft.size}:{})};individualChanged=true;}
                        else if(draft.mode==='supplement'){supplementNext[supplementKeyFor(item)]={...draft.position,size:draft.size};supplementChanged=true;}
                        else{
                            const id=item._printTemplate?.id||printMixTemplateId;
                            const size=draft.size;
                            if(id)baseDrafts[id]={...(qrLayoutDrafts[id]||{}),position:draft.position,size};
                            lastBase={id,position:draft.position,size};
                        }
                    }
                    try{
                        if(individualChanged)localStorage.setItem('tocaqui_print_qr_individual_v1',JSON.stringify(individualNext));
                        if(supplementChanged)localStorage.setItem('tocaqui_print_qr_supplement_v1',JSON.stringify(supplementNext));
                        if(lastBase){
                            localStorage.setItem('tocaqui_print_qr_position_v1',JSON.stringify(lastBase.position));
                            if(!lastBase.id)localStorage.setItem('tocaqui_print_qr_default_size_v1',String(lastBase.size));
                            localStorage.setItem('tocaqui_print_qr_layout_drafts_v1',JSON.stringify({...qrLayoutDrafts,...baseDrafts}));
                        }
                    }catch{showToast('No se pudo guardar la posición. Vuelve a intentarlo.','error');return;}
                    if(individualChanged)setIndividualQrPositions(individualNext);
                    if(supplementChanged)setSupplementQrPositions(supplementNext);
                    if(lastBase){
                        setQrLayoutDrafts(prev=>({...prev,...baseDrafts}));
                        if(lastBase.id)setPrintMixTemplateId(lastBase.id);
                        setQrDragPosition(lastBase.position);
                        setPrintConfig(prev=>({...prev,qrSizePx:lastBase.size}));
                    }
                    if(individualChanged)cancelIndividualQr();
                    closeQrEditor();
                    if(drafts.length)showToast('Ajustes QR guardados. La hoja está actualizada.','success');
                };
                const renderCardContent = (item, side = printConfig.activeSide, preview=false, editor=false) => {
                    const itemFormat=item._printFormat||printConfig.templateType;
                    const qrImg = qrCodeImages[item.id] || '';
                    const itemTemplate = item._printTemplate || null;
                    const editingTemplate = !item._printFormat && itemTemplate && itemTemplate.id===printMixTemplateId;
                    const otherLayout = itemTemplate ? (qrLayoutDrafts[itemTemplate.id] || itemTemplate.printQrLayout || qrDefaultLayout.current) : null;
                    const cardQrKey=individualKeyFor(item);
                    const supplementalKey=item._printFormat?supplementKeyFor(item):null;
                    const individualSelected=individualQrSelection?.key===cardQrKey;
                    const groupPosition= supplementalKey
                        ? (qrDragDraft?.scope==='supplement'&&qrDragDraft.key===supplementalKey ? qrDragDraft.position : supplementQrPositions[supplementalKey] || itemTemplate?.printQrLayout?.position || qrDefaultLayout.current.position)
                        : (editingTemplate || !itemTemplate ? activeQrPosition : (otherLayout.position || qrDefaultLayout.current.position));
                    const itemQrPosition=(editor?(qrDragDraft?.scope==='editor'?qrDragDraft.position:qrEditActive?.position):null)||(individualSelected && qrDragDraft?.scope==='individual' && qrDragDraft.key===cardQrKey ? qrDragDraft.position : null)
                        || (individualSelected ? individualQrDraft : null) || individualQrPositions[cardQrKey] || groupPosition;
                    const selectIndividual=()=>{
                        if(!preview||side!=='front'||!qrMoveEnabled)return;
                        if(individualSelected)return;
                        if(individualQrSelection&&individualQrDraft&&(individualQrSelection.initial.x!==individualQrDraft.x||individualQrSelection.initial.y!==individualQrDraft.y)){showToast('Guarda o cancela el ajuste individual antes de elegir otra tarjeta.','warning');return;}
                        const initial=itemQrPosition||{x:50,y:50};
                        setIndividualQrSelection({key:cardQrKey,label:cardNumber(item),initial});
                        setIndividualQrDraft(initial);
                    };
                    const itemQrSize = (editor?qrEditActive?.size:undefined) ?? individualQrPositions[cardQrKey]?.size ?? qrGroupSize(item);
                    const effectiveTheme = itemTemplate?.defaultTheme || printConfig.theme;

                    const alignY = printConfig.qrPosY === 'top' ? 'items-start pt-2' : printConfig.qrPosY === 'bottom' ? 'items-end pb-2' : 'items-center';
                    const alignX = printConfig.qrPosX === 'left' ? 'justify-start pl-2' : printConfig.qrPosX === 'right' ? 'justify-end pr-2' : 'justify-center';

                    const cardClass =
                        itemFormat === 'pvc-vertical' ? "card-pvc-vertical p-3 flex flex-col justify-between mx-auto" :
                        itemFormat === 'pvc-horizontal' ? "card-pvc-horizontal p-3 flex flex-col justify-between mx-auto" :
                        itemFormat === 'magnet-horizontal' ? "card-magnet-horizontal p-2 flex flex-col justify-between mx-auto" :
                        itemFormat === 'magnet-square' ? "card-magnet-square p-2 flex flex-col justify-between mx-auto" :
                        TocaquiCustomFormats.parse(itemFormat) ? 'card-custom-format p-3 flex flex-col justify-between' :
                        isPlaqueFormat(itemFormat) ? `card-${itemFormat} p-4 flex flex-col justify-between mx-auto` :
                        "card-poster-10x15 p-5 flex flex-col justify-between mx-auto";

                    const rawArtwork=artworkSourceFor(item,side);
                    const adaptedArtwork=fitCurrent?fittedArtwork.values.get(artworkKeyFor(item,rawArtwork)):null;
                    const bgToUse=adaptedArtwork||rawArtwork;

                    return (
                        <div
                            key={item._printEntryId || item.id}
                            className={cardClass}
                            data-qr-individual-selected={preview&&individualSelected?'true':undefined}
                            data-qr-editor-card={editor?'true':undefined}
                            onClick={preview&&side==='front'?selectIndividual:undefined}
                            onKeyDown={preview&&side==='front'?event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();selectIndividual();}}:undefined}
                            tabIndex={preview&&side==='front'?0:undefined}
                            aria-label={preview&&side==='front'?'Ajustar QR de '+cardNumber(item):undefined}
                            style={{
                                ...TocaquiCustomFormats.cardStyle(itemFormat),
                                ...(editor&&TocaquiCustomFormats.parse(itemFormat)?{zoom: Math.min(.82, Math.max(.18,(Math.min(460,window.innerWidth-65))/(TocaquiCustomFormats.parse(itemFormat).widthMm*96/25.4)),310/(TocaquiCustomFormats.parse(itemFormat).heightMm*96/25.4))}:{}),
                                background: bgToUse
                                    ? '#ffffff'
                                    : effectiveTheme === 'gold-luxury'
                                    ? 'linear-gradient(135deg, #0f172a 0%, #312e81 100%)'
                                    : effectiveTheme === 'clean-white'
                                    ? '#ffffff'
                                    : 'linear-gradient(135deg, #1e3a8a 0%, #0f172a 100%)',
                                color: effectiveTheme === 'clean-white' ? '#0f172a' : '#ffffff'
                            }}
                        >
                            {bgToUse && <div aria-hidden="true" className="print-artwork-img pointer-events-none" style={{'--artwork-bleed': effectiveArtworkBleed+'mm','--artwork-width-scale': effectiveArtworkWidth/100}}><img src={bgToUse} alt="" style={{objectFit:adaptedArtwork?"fill":"contain"}} /></div>}
                            {side === 'back' && <div className="flex justify-between items-center text-[9px] font-bold uppercase tracking-wider">
                                <span className="truncate max-w-[120px]">{item.businessName || 'NFC CARD'}</span>
                                <i className="fa-brands fa-nfc-symbol text-xs text-blue-400"></i>
                            </div>}

                            {/* Only show QR Code on Front side */}
                            {side === 'front' && (
                                <div className={itemQrPosition ? 'absolute inset-0 pointer-events-none' : `flex-1 flex ${alignY} ${alignX} my-1`}>
                                    <div
                                        data-signature-obstacle="qr"
                                        onPointerDown={event => {
                                            if (!editor && (!preview || !qrMoveEnabled || !event.currentTarget.closest('.a4-sheet-preview'))) return;
                                            event.stopPropagation();
                                            event.preventDefault();
                                            const card = event.currentTarget.closest('.card-pvc-vertical, .card-pvc-horizontal, .card-poster-10x15, .card-magnet-horizontal, .card-magnet-square, .card-plaque-8x8, .card-plaque-10x10, .card-plaque-12x12, .card-custom-format');
                                            if (!card) return;
                                            const rect = card.getBoundingClientRect();
                                            const elementRect = event.currentTarget.getBoundingClientRect();
                                            if(!editor&&!individualSelected&&!supplementalKey&&itemTemplate && !editingTemplate) selectQrTemplate(itemTemplate);
                                            const start = itemQrPosition || {x: ((elementRect.left+elementRect.width/2-rect.left)/rect.width)*100, y: ((elementRect.top+elementRect.height/2-rect.top)/rect.height)*100};
                                            qrDragRef.current = {card, pointerId:event.pointerId, start, startClientX:event.clientX, startClientY:event.clientY,scope:editor?'editor':individualSelected?'individual':supplementalKey?'supplement':'base',key:editor?qrEditActiveKey:individualSelected?cardQrKey:supplementalKey,marginX:Math.min(50,Math.max(10,elementRect.width/rect.width*50)),marginY:Math.min(50,Math.max(10,elementRect.height/rect.height*50))};
                                            event.currentTarget.setPointerCapture(event.pointerId);
                                        }}
                                        onPointerMove={event => { if (qrDragRef.current) { event.preventDefault(); updateQrDrag(event); } }}
                                        onPointerUp={finishQrDrag}
                                        onClick={event=>event.stopPropagation()}
                                        onPointerCancel={() => { qrDragRef.current = null; setQrDragDraft(null); }}
                                        style={itemQrPosition ? { position: 'absolute', left: itemQrPosition.x + '%', top: itemQrPosition.y + '%', transform: 'translate(-50%, -50%)', pointerEvents: (editor||qrMoveEnabled) ? 'auto' : 'none', touchAction: (editor||qrMoveEnabled) ? 'none' : 'auto', cursor: (editor||qrMoveEnabled) ? 'grab' : 'default', zIndex: 5 } : { pointerEvents: (editor||qrMoveEnabled) ? 'auto' : 'none', touchAction: (editor||qrMoveEnabled) ? 'none' : 'auto', cursor: (editor||qrMoveEnabled) ? 'grab' : 'default' }}
                                        className={`transition-all ${
                                            printConfig.qrBgStyle === 'white-box' ? 'bg-white rounded-xl shadow-md p-1.5' :
                                            printConfig.qrBgStyle === 'glass' ? 'bg-white/25 backdrop-blur-md border border-white/30 rounded-xl p-1.5 shadow-lg' :
                                            printConfig.qrBgStyle === 'dark-box' ? 'bg-slate-900/90 text-white border border-slate-700 rounded-xl p-1.5 shadow-md' :
                                            'bg-transparent p-0'
                                        }`}
                                    >
                                        <img
                                            src={qrImg}
                                            alt="QR Code"
                                            style={{ width: `${itemQrSize}px`, height: `${itemQrSize}px` }}
                                            className="object-contain block"
                                        />
                                    </div>
                                </div>
                            )}

                            {side === 'back' && (
                                <div className="flex-1 flex items-center justify-center text-center p-2">
                                    <span className="text-[10px] font-semibold opacity-70 break-words">{item.businessName || 'TOCAQUI · Tarjeta NFC / QR'}</span>
                                </div>
                            )}

                            {side === 'back' && <div className="flex justify-between items-end text-[8px] font-mono">
                                <span className="text-[7px] truncate max-w-[90px]">{item.businessAddress || 'TOCAQUI'}</span>
                            </div>}
                            {(printConfig.idPosition === 'back' ? side === 'back' : side === 'front') && printConfig.idPosition !== 'hidden' && (
                                <StudioIdentifier value={cardNumber(item)} source={bgToUse} format={itemFormat}
                                    position={printConfig.idPosition} theme={effectiveTheme} widthPct={effectiveArtworkWidth}
                                    bleedMm={effectiveArtworkBleed} fontClass={printConfig.idFontSize}/>
                            )}
                            {signatureOnSide(side)&&signatureGroups.map(group=><StudioPrintSignature key={group.position} lines={group.lines} source={bgToUse} format={itemFormat}
                                position={group.position} theme={effectiveTheme} widthPct={effectiveArtworkWidth} bleedMm={effectiveArtworkBleed}/>)}
                        </div>
                    );
                };

                const printFormatOptions=[
                                                {id:'pvc-horizontal',icon:'fa-address-card',title:'PVC horizontal',desc:'85.6×54 mm · 10/A4'},
                                                {id:'pvc-vertical',icon:'fa-id-card',title:'PVC vertical',desc:'54×85.6 mm · 10/A4'},
                                                {id:'10x15',icon:'fa-image',title:'Letrero 10 × 15',desc:'100×150 mm · 2/A4'},
                                                {id:'plaque-8x8',icon:'fa-square',title:'Placa 8 × 8',desc:'80×80 mm · 6/A4'},
                                                {id:'plaque-10x10',icon:'fa-square',title:'Placa 10 × 10',desc:'100×100 mm · 4/A4'},
                                                {id:'plaque-12x12',icon:'fa-square',title:'Placa 12 × 12',desc:'120×120 mm · 2/A4'},
                                                {id:'magnet-horizontal',icon:'fa-magnet',title:'Imán horizontal',desc:'60×40 mm · 18/A4'},
                                                {id:'magnet-square',icon:'fa-square',title:'Imán cuadrado',desc:'50×50 mm · 15/A4'},...customFormatOptions
                                            ];
                const selectPrintFormat=formatId=>{ if(formatId!==printConfig.templateType){if(printComposition.length)setPrintComposition([]);if(selectedPrintBatch&&selectedPrintBatch.productType!==formatId){setPrintBatchFilter('all');try{sessionStorage.removeItem('tocaqui_print_locked_batch_v1')}catch{}}}setPrintConfig(prev => formatId===prev.templateType?prev:{...prev,templateType:formatId}); };
                const quickDesigns=window.TocaquiTemplateLibrary.matchTemplates(templates.filter(t=>isPrintTemplateCompatible(printConfig.templateType,t.category)),{theme:quickDesignTheme,search:quickDesignSearch,order:'name'}).sort((a,b)=>Number(b.category===printConfig.templateType)-Number(a.category===printConfig.templateType));
                const quickDesignResults=window.TocaquiTemplateLibrary.pageOf(quickDesigns,quickDesignPage,8);
                const openQuickDesign=()=>{setQuickDesignSearch('');setQuickDesignTheme('all');setQuickDesignPage(1);setQuickApplyComposition(false);setQuickPrintDialog('design')};
                const chooseQuickDesign=tpl=>{
                    if(!isPrintTemplateCompatible(printConfig.templateType,tpl.category))return;
                    choosePrintTemplate(tpl);
                    if(quickApplyComposition&&printComposition.length)setPrintComposition(prev=>prev.map(entry=>({...entry,templateId:tpl.id})));
                    setQuickPrintDialog('');
                };
                const openQuickBase=()=>{
                    setMobilePrintSelection('lot');setPrintMixBatchSearch('');setPrintMixBatchPickerOpen(true);
                    setPrintTemplatePickerOpen(false);setPrintBatchPickerOpen(false);setPrintCardPickerOpen(false);
                    goMobilePrintStage('selection');
                    if(window.innerWidth>=768)requestAnimationFrame(()=>document.querySelector('.studio-print-lots')?.scrollIntoView({block:'start',behavior:'auto'}));
                };
                const openQuickSmall=()=>{if(smallEnabled)startSmallDraft();else setQuickPrintDialog('mixed')};
                                const printSteps=[['format','Formato'],['selection','Tarjetas'],['adjust','Ajustes'],['review','Imprimir']];
                const stepIndex=printSteps.findIndex(([id])=>id===mobilePrintStage);
                const goMobilePrintStage=id=>{
                    if((id==='adjust'||id==='review')&&!pages.length)return;
                    setMobilePrintStage(id);
                    requestAnimationFrame(()=>{
                        const nav=document.getElementById('studio-print-stepper');
                        const header=document.querySelector('.app-shell-header');
                        if(nav&&header)nav.style.scrollMarginTop=Math.ceil(header.getBoundingClientRect().bottom+8)+'px';
                        nav?.scrollIntoView({block:'start',inline:'nearest',behavior:'auto'});
                        nav?.querySelector('[aria-current="step"]')?.focus({preventScroll:true});
                    });
                };
                useEffect(()=>{if(!pages.length&&(mobilePrintStage==='adjust'||mobilePrintStage==='review'))setMobilePrintStage('selection');},[pages.length,mobilePrintStage]);
                return (
                    <div className="studio-print-workflow space-y-4" data-mobile-print-stage={mobilePrintStage} data-mobile-print-selection={mobilePrintSelection}>
                        <BackToDashboardButton />

                        <div className="no-print flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <div>
                                <h1 className="text-2xl font-bold text-white tracking-tight">Estudio de Impresión Masiva en Hoja A4</h1>
                                <p className="text-slate-400 text-sm mt-1">{customFormat?(`${customFormatLabel(customFormat.id)} · ${customFormat.faces===1?'una cara':'dos caras'} · ${itemsPerPage} por A4`):plaqueFormat?(`Placa ${isLargePlaque?"12 × 12":printConfig.templateType==='plaque-8x8'?"8 × 8":"10 × 10"} cm · una cara · ${itemsPerPage} piezas por hoja.`):singleSidePoster?"Letreros de 10 × 15 cm: una sola cara, dos espacios por hoja.":"Imprime exactamente la cara seleccionada. Para dúplex, imprime Anverso y luego Reverso por separado."}</p>
                            </div>
                            <div className="studio-print-actions"><button type="button" className="studio-back studio-print-jump" onClick={()=>document.getElementById("studio-print-preparation")?.scrollIntoView({block:"start",inline:"nearest",behavior:"smooth"})}><i className="fa-solid fa-layer-group" aria-hidden="true"/> Preparar hoja</button><button type="button" className="studio-back studio-print-jump" onClick={()=>document.getElementById("studio-print-preview")?.scrollIntoView({block:"start",inline:"nearest",behavior:"smooth"})}><i className="fa-solid fa-eye" aria-hidden="true"/> Ver hoja</button><button
                                onClick={printA4Sheets} disabled={!pages.length||!artworkReady}
                                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-5 py-3 rounded-xl text-xs shadow-lg shadow-emerald-600/25 flex items-center gap-2"
                            >
                                <i className="fa-solid fa-print text-sm"></i> Imprimir {printConfig.activeSide==='front'?'ANVERSO':'REVERSO'} · {pages.length} hoja{pages.length===1?'':'s'}
                            </button>{selectedPosterKey&&<button type="button" aria-pressed={duplicatePoster} className="studio-paper-fit studio-duplicate-poster" onClick={()=>setDuplicatePosterKey(duplicatePoster?'':selectedPosterKey)}><i className="fa-solid fa-copy" aria-hidden="true"/> {duplicatePoster?'Quitar copia':'Duplicar letrero'}</button>}</div>
                        </div>
                        <nav id="studio-print-stepper" className="studio-mobile-print-stepper no-print" aria-label="Pasos de impresión">
                            {printSteps.map(([id,label],i)=><button key={id} type="button" aria-current={id===mobilePrintStage?'step':undefined}
                                disabled={i>=2&&!pages.length} onClick={()=>goMobilePrintStage(id)}>
                                <span className="studio-step-number">{i+1}</span><span>{label}</span>
                            </button>)}
                        </nav>
                        <section aria-label="Composición rápida A4" className="studio-print-quick no-print">
                            <div className="studio-print-quick-head"><strong>Composición rápida A4</strong><span>{pages.length?pages.length+' hoja(s) · '+allPrintItems.length+' TAG':'Prepara ambos lotes en cualquier orden'}</span></div>
                            <div className="studio-print-quick-grid">
                                <button type="button" aria-label="Cambiar formato" onClick={()=>setQuickPrintDialog('format')}><span className="studio-print-quick-label"><i className="fa-solid fa-ruler-combined" aria-hidden="true"/> Formato</span><strong>{printFormatLabel(printConfig.templateType)}</strong><small>Cambiar tamaño</small></button>
                                <button type="button" aria-label="Elegir lote base" onClick={openQuickBase}><span className="studio-print-quick-label"><i className="fa-solid fa-layer-group" aria-hidden="true"/> Lote base</span><strong>{selectedItems.length?selectedItems.length+' TAG':selectedMixBatch?.name||'Elegir lote'}</strong><small>Asignar piezas</small></button>
                                <button type="button" aria-label="Cambiar diseño base" onClick={openQuickDesign}><span className="studio-print-quick-label"><i className="fa-solid fa-swatchbook" aria-hidden="true"/> Diseño base</span><strong>{templates.find(t=>t.id===printConfig.selectedTemplateId)?.name||selectedPrintTemplate?.name||'Elegir plantilla'}</strong><small>Cambiar diseño</small></button>
                                <button type="button" aria-label="Preparar segundo lote" onClick={openQuickSmall} className="studio-print-quick-secondary"><span className="studio-print-quick-label"><i className="fa-solid fa-plus" aria-hidden="true"/> Segundo lote</span><strong>{smallEnabled&&smallIds.length?smallIds.length+' placas preparadas':'Agregar 8 × 8'}</strong><small>{smallEnabled?'Opcional · misma A4':'Mezclar con 10 × 10'}</small></button>
                            </div>
                            {pages.length>0&&printConfig.activeSide==='front'&&<button type="button" className="studio-qr-editor-launch" onClick={()=>openQrPositionEditor()}><i className="fa-solid fa-qrcode" aria-hidden="true"/> <span><strong>Editar QR</strong><small>Ambos lotes o una sola tarjeta</small></span><i className="fa-solid fa-chevron-right" aria-hidden="true"/></button>}
                        </section>
                        {qrEditor&&<TqTopDialog label="Editor de posición QR" onClose={closeQrEditor}><section className="studio-qr-editor">
                            <header className="studio-qr-editor-header"><div><h2>Editar QR</h2><p>Ajusta tamaño y posición. Guarda para aplicar a la hoja.</p></div><button type="button" aria-label="Cerrar editor QR" onClick={closeQrEditor} className="studio-qr-editor-close">×</button></header>
                            <div className="studio-qr-editor-tabs" role="group" aria-label="Qué quieres ajustar">
                                <button type="button" aria-pressed={qrEditor.mode==='base'} onClick={()=>changeQrEditorTarget('base')}>Lote base</button>
                                <button type="button" aria-pressed={qrEditor.mode==='supplement'} disabled={!smallItems.length} onClick={()=>changeQrEditorTarget('supplement')}>Segundo lote</button>
                                <button type="button" aria-pressed={qrEditor.mode==='individual'} onClick={()=>changeQrEditorTarget('individual')}>Una tarjeta</button>
                            </div>
                            {qrEditor.mode==='individual'?<div className="studio-qr-editor-targets">
                                <div className="studio-qr-editor-target-header"><strong>{qrEditItem?'TAG '+cardNumber(qrEditItem):'Selecciona la tarjeta'}</strong>{qrEditItem&&<button type="button" onClick={()=>changeQrEditorTarget('individual')}>Cambiar tarjeta</button>}</div>
                                {!qrEditItem&&<div className="studio-qr-editor-list" aria-label="Tarjetas de la hoja">{allPrintItems.map(item=><button type="button" key={item.id} onClick={()=>changeQrEditorTarget('individual',item)}><strong>{cardNumber(item)}</strong><small>{item._printFormat?'Segundo lote':'Lote base'} · {item.trackingCode||item.id}</small></button>)}</div>}
                            </div>:<div className="studio-qr-editor-targets"><div className="studio-qr-editor-target-header"><strong>{qrEditItem?printFormatLabel(qrEditItem._printFormat||printConfig.templateType):'Sin tarjetas'}</strong><span>{qrEditItems.length} {qrEditItems.length===1?'pieza':'piezas'}</span></div>{qrEditGroups.length>1&&<div className="studio-qr-editor-list">{qrEditGroups.map(item=><button type="button" key={qrEditKey(item,qrEditor.mode)} aria-pressed={qrEditActiveKey===qrEditKey(item,qrEditor.mode)} onClick={()=>changeQrEditorTarget(qrEditor.mode,item)}>{item._printTemplate?.name||'Diseño base'}</button>)}</div>}</div>}
                            {qrEditItem&&qrEditActive&&<><div className="studio-qr-editor-canvas" data-format={qrEditItem._printFormat||printConfig.templateType}>{renderCardContent(qrEditItem,'front',false,true)}</div><div className="studio-qr-editor-size"><div className="studio-qr-editor-size-label"><label htmlFor="studio-qr-size">Tamaño del QR</label><output htmlFor="studio-qr-size">{qrEditActive.size} px</output></div><div className="studio-qr-editor-size-row"><button type="button" aria-label="Encoger QR" disabled={qrEditActive.size<=35} onClick={()=>resizeQrEditor(qrEditActive.size-5)}>−</button><input id="studio-qr-size" type="range" min="35" max="130" step="1" value={qrEditActive.size} onChange={e=>resizeQrEditor(e.target.value)} /><button type="button" aria-label="Agrandar QR" disabled={qrEditActive.size>=130} onClick={()=>resizeQrEditor(qrEditActive.size+5)}>+</button></div></div><div className="studio-qr-editor-controls"><div><strong>Arrastra el QR</strong><span>{qrEditor.mode==='individual'?'Solo cambia esta tarjeta.':'Los ajustes individuales guardados se conservan.'}</span>{qrEditor.mode==='individual'&&individualQrPositions[individualKeyFor(qrEditItem)]&&<button type="button" className="studio-qr-editor-reset" onClick={resetQrEditorIndividual}>Usar posición del lote</button>}</div><div className="studio-qr-editor-arrows" role="group" aria-label="Ajuste fino del QR"><button type="button" className="qr-up" aria-label="Desplazar QR hacia arriba" onClick={()=>adjustQrEditor(0,-2)}>↑</button><button type="button" className="qr-left" aria-label="Desplazar QR a la izquierda" onClick={()=>adjustQrEditor(-2,0)}>←</button><button type="button" className="qr-center" aria-label="Centrar QR en editor" onClick={()=>adjustQrEditor(0,0,true)}>◎</button><button type="button" className="qr-right" aria-label="Desplazar QR a la derecha" onClick={()=>adjustQrEditor(2,0)}>→</button><button type="button" className="qr-down" aria-label="Desplazar QR hacia abajo" onClick={()=>adjustQrEditor(0,2)}>↓</button></div></div></>}
                            <footer className="studio-qr-editor-footer">{Object.values(qrEditor.drafts).filter(d=>d.changed).length>1&&<small className="studio-qr-editor-pending">{Object.values(qrEditor.drafts).filter(d=>d.changed).length} ajustes pendientes de guardar</small>}<button type="button" onClick={closeQrEditor}>Cancelar</button><button type="button" disabled={!Object.values(qrEditor.drafts).some(d=>d.changed)} onClick={saveQrEditor}>Guardar cambios</button></footer>
                        </section></TqTopDialog>}
                        {quickPrintDialog&&<TqTopDialog label={quickPrintDialog==='format'?'Formato de impresión':quickPrintDialog==='design'?'Diseño base':'Composición mixta'} onClose={()=>setQuickPrintDialog('')}>
                            <div className="studio-quick-dialog p-4 sm:p-5 space-y-3">
                                <header className="flex items-start gap-3 justify-between"><div className="min-w-0"><h2 className="text-lg font-bold text-white">{quickPrintDialog==='format'?'Formato de impresión':quickPrintDialog==='design'?'Diseño base':'Composición mixta'}</h2><p className="text-xs text-slate-400 mt-1">{quickPrintDialog==='format'?'Cambia el tamaño aquí, sin salir del estudio. Los TAG incompatibles no se imprimirán.':quickPrintDialog==='design'?'Reutiliza cualquier diseño. La imagen se adapta a la medida elegida; los TAG se conservan.':'Combina 4 placas 10 × 10 y hasta 2 de 8 × 8 en cada hoja A4.'}</p></div><button type="button" aria-label="Cerrar" onClick={()=>setQuickPrintDialog('')} className="shrink-0 w-9 h-9 rounded-xl border border-slate-700 text-slate-300"><i className="fa-solid fa-xmark" aria-hidden="true"/></button></header>
                                {quickPrintDialog==='format'&&<div className="studio-format-grid"><button type="button" className="tq-custom-new" aria-label="Nuevo formato personalizado" onClick={()=>openFormatDialog(id=>{selectPrintFormat(id);setQuickPrintDialog('')})}>＋ Nuevo formato personalizado</button>{printFormatOptions.map(format=><button key={format.id} type="button" aria-pressed={printConfig.templateType===format.id} onClick={()=>{selectPrintFormat(format.id);setQuickPrintDialog('')}} className={'min-w-0 rounded-xl border p-3 text-left '+(printConfig.templateType===format.id?'bg-blue-600/20 border-blue-400 text-white':'bg-slate-900/70 border-slate-700 text-slate-300')}><i className={'fa-solid '+format.icon+' text-blue-400 mr-2'}/><span className="text-xs font-bold">{format.title}</span><span className="block text-[10px] text-slate-400 mt-1">{format.desc}</span></button>)}</div>}
                                {quickPrintDialog==='design'&&<>
                                    <input value={quickDesignSearch} onChange={e=>{setQuickDesignSearch(e.target.value);setQuickDesignPage(1)}} placeholder="Buscar plantilla" aria-label="Buscar plantilla" className="glass-input w-full rounded-xl px-3 py-2 text-sm"/>
                                    {printComposition.length>0&&<label className="flex gap-2 text-xs items-start"><input type="checkbox" checked={quickApplyComposition} onChange={e=>setQuickApplyComposition(e.target.checked)}/> Aplicar también a las {printComposition.length} piezas base ya asignadas. Si no, se conserva su diseño actual.</label>}
                                    <div className="tq-design-theme-filter">{[['all','Todos'],...window.TocaquiTemplateLibrary.THEMES.filter(([k])=>k===quickDesignTheme||templates.some(t=>isPrintTemplateCompatible(printConfig.templateType,t.category)&&window.TocaquiTemplateLibrary.themeFor(t)===k)).map(([k,v])=>[k,v])].map(([k,v])=><button key={k} type="button" aria-pressed={quickDesignTheme===k} onClick={()=>{setQuickDesignTheme(k);setQuickDesignPage(1)}}>{v}</button>)}</div>
                                    <div className="tq-quick-design-gallery">{quickDesignResults.items.map(t=><button type="button" key={t.id} onClick={()=>chooseQuickDesign(t)} className="studio-quick-design-choice" aria-label={t.name} aria-description={t.category===printConfig.templateType?"Misma medida":"Se adaptará al formato seleccionado"} aria-pressed={printConfig.selectedTemplateId===t.id}>{t.frontBg?<img src={t.frontBg} alt=""/>:<i className="fa-solid fa-image text-blue-400" aria-hidden="true"/>}<strong>{t.name}</strong><small>{t.category===printConfig.templateType?"Misma medida":"Adaptar a "+printFormatLabel(printConfig.templateType)}</small></button>)}{!quickDesigns.length&&<p className="text-xs text-slate-400">No hay diseños que coincidan con la búsqueda. Puedes cargar tu propia imagen en Formato e imagen, sin salir del estudio.</p>}</div>
                                {quickDesignResults.pages>1&&<nav className="tq-library-pager" aria-label="Páginas de diseños"><button type="button" aria-label="Página anterior de diseños" disabled={quickDesignResults.page===1} onClick={()=>setQuickDesignPage(quickDesignResults.page-1)}>‹</button><span>{quickDesignResults.page} de {quickDesignResults.pages}</span><button type="button" aria-label="Página siguiente de diseños" disabled={quickDesignResults.page===quickDesignResults.pages} onClick={()=>setQuickDesignPage(quickDesignResults.page+1)}>›</button></nav>}</>}
                                {quickPrintDialog==='mixed'&&<><div className="studio-quick-mix-visual" aria-hidden="true">{[0,1,2,3,4,5].map(i=><span key={i}>{i<4?'10 × 10':'8 × 8'}</span>)}</div><p className="text-xs text-slate-400">Al elegir esta combinación cambia el formato de la composición actual; los lotes y TAG siguen intactos.</p><button type="button" className="studio-primary w-full" onClick={()=>{selectPrintFormat('plaque-10x10');setQuickPrintDialog('');setSmallDraft({batch:smallBatch,template:smallTemplate,ids:smallIds.slice(0,2)})}}>Usar placas 10 × 10 y 8 × 8</button></>}
                                <button type="button" className="studio-secondary w-full min-h-[44px]" onClick={()=>setQuickPrintDialog('')}>Cancelar</button>
                            </div>
                        </TqTopDialog>}
                        {smallDraft&&<TqTopDialog label="Agregar otro lote" onClose={()=>setSmallDraft(null)}>
                            <div className="p-4 sm:p-5 space-y-4">
                                <header className="flex items-start justify-between gap-3">
                                    <div className="min-w-0"><h2 className="text-lg font-bold text-white">Agregar otro lote</h2><p className="text-xs text-slate-400 mt-1">Misma hoja A4 · {selectedItems.length?selectedItems.length+' placas de 10 × 10 conservadas':'puedes preparar el segundo lote primero'}</p></div>
                                    <button type="button" aria-label="Cerrar" onClick={()=>setSmallDraft(null)} className="shrink-0 w-9 h-9 rounded-xl border border-slate-700 text-slate-300"><i className="fa-solid fa-xmark" aria-hidden="true"/></button>
                                </header>
                                <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-3 flex items-center gap-3">
                                    <div className="shrink-0 grid grid-cols-2 gap-0.5 w-14 border border-slate-600 rounded-md p-1" aria-hidden="true">{[0,1,2,3].map(i=><span key={i} className="aspect-square rounded-sm bg-blue-500/60"/>)}{[0,1].map(i=><span key={i} className="aspect-square w-4 mx-auto rounded-sm bg-cyan-400/60"/>)}</div>
                                    <div className="min-w-0"><strong className="block text-xs text-cyan-200">Hasta 2 placas 8 × 8 por hoja</strong><p className="text-[11px] text-slate-400 mt-1">{smallCapacity?Math.ceil(selectedItems.length/4)+' A4 · '+smallCapacity+' espacios inferiores disponibles.':'Prepara hasta 2 placas. Se incorporarán al seleccionar el lote base 10 × 10.'}</p></div>
                                </div>
                                <section className="space-y-2"><h3 className="text-xs font-bold text-white">1 · Selecciona el lote 8 × 8</h3>
                                    <div className="max-h-40 overflow-y-auto overscroll-contain space-y-1.5">{smallLots.map(b=><button type="button" key={b.id} aria-pressed={smallDraft.batch===b.id} onClick={()=>setSmallDraft(d=>({...d,batch:b.id,ids:cardsForSmallLot(b.id).slice(0,smallPlanCapacity).map(q=>q.id)}))} className={`w-full min-h-[42px] px-3 py-2 rounded-xl border text-left flex items-center gap-2 ${smallDraft.batch===b.id?'border-cyan-400 bg-cyan-500/15':'border-slate-700 bg-slate-950/40'}`}><i className="fa-solid fa-layer-group text-cyan-300" aria-hidden="true"/><span className="flex-1 min-w-0"><strong className="block text-xs text-white break-words">{b.name}</strong><small className="text-slate-400">{b.total} TAG disponibles · 8 × 8</small></span>{smallDraft.batch===b.id&&<i className="fa-solid fa-check text-cyan-300" aria-hidden="true"/>}</button>)}</div>
                                    {!smallLots.length&&<p className="text-xs text-amber-200">No hay lotes 8 × 8 emitidos. Emite uno en Centro de Lotes y vuelve a esta composición. Tus placas base no se modifican.</p>}
                                </section>
                                <section className="space-y-2"><h3 className="text-xs font-bold text-white">2 · Elige su plantilla</h3><input value={smallDesignSearch} onChange={e=>setSmallDesignSearch(e.target.value)} aria-label="Buscar diseño del segundo lote" placeholder="Buscar diseño…" className="glass-input w-full rounded-lg px-3 py-2 text-sm"/>
                                    <div className="max-h-44 overflow-y-auto overscroll-contain space-y-1.5">{window.TocaquiTemplateLibrary.matchTemplates(smallDesigns,{search:smallDesignSearch,order:'name'}).sort((a,b)=>Number(b.category==='plaque-8x8')-Number(a.category==='plaque-8x8')).map(t=><button type="button" key={t.id} aria-pressed={smallDraft.template===t.id} onClick={()=>setSmallDraft(d=>({...d,template:t.id}))} className={`w-full min-h-[44px] rounded-xl border p-2 text-left flex items-center gap-2 ${smallDraft.template===t.id?'border-cyan-400 bg-cyan-500/15':'border-slate-700 bg-slate-950/40'}`}>{t.frontBg?<img src={t.frontBg} alt="" className="w-10 h-10 object-contain rounded-md bg-slate-950 shrink-0"/>:<i className="fa-solid fa-image text-violet-300 w-10 text-center" aria-hidden="true"/>}<span className="min-w-0 flex-1"><strong className="block text-xs text-white break-words">{t.name}</strong><small className="text-slate-400">{t.category==='plaque-8x8'?'8 × 8 cm':printFormatLabel(t.category)+' · adaptación a 8 × 8'}</small></span>{smallDraft.template===t.id&&<i className="fa-solid fa-check text-cyan-300" aria-hidden="true"/>}</button>)}</div>
                                    {!smallDesigns.length&&<p className="text-xs text-slate-400">Carga un diseño en Biblioteca de Plantillas una sola vez; podrás usarlo en cualquier medida.</p>}
                                </section>
                                {smallDraft.batch&&<section className="space-y-2"><h3 className="text-xs font-bold text-white">3 · TAG seleccionados · {smallDraft.ids.length}/{smallPlanCapacity}</h3><p className="text-[11px] text-slate-400">Seleccionamos los primeros disponibles. Puedes cambiar cuáles imprimir.</p>
                                    <div className="grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto overscroll-contain">{draftCards.map(q=><button type="button" key={q.id} aria-pressed={smallDraft.ids.includes(q.id)} disabled={!smallDraft.ids.includes(q.id)&&smallDraft.ids.length>=smallPlanCapacity} onClick={()=>toggleDraftTag(q.id)} className={`min-w-0 p-2 rounded-lg border text-xs text-left break-all disabled:opacity-40 ${smallDraft.ids.includes(q.id)?'border-cyan-400 text-cyan-100 bg-cyan-500/15':'border-slate-700 text-slate-400'}`}>TAG {cardNumber(q)} {smallDraft.ids.includes(q.id)?'✓':''}</button>)}</div>
                                </section>}
                                <footer className="grid grid-cols-[1fr_1.5fr] gap-2 border-t border-slate-700 pt-3">
                                    <button type="button" onClick={()=>setSmallDraft(null)} className="min-h-[44px] rounded-xl border border-slate-700 text-slate-300 text-xs font-semibold">Cancelar</button>
                                    <button type="button" disabled={!draftValid} onClick={confirmSmallDraft} className="min-h-[44px] rounded-xl bg-cyan-600 text-white text-xs font-bold disabled:opacity-40">{smallCapacity?'Agregar':'Preparar'} {smallDraft.ids.length} {smallDraft.ids.length===1?'placa':'placas'}{smallCapacity?' a la hoja':''}</button>
                                </footer>
                            </div>
                        </TqTopDialog>}
                        {!artworkReady&&<div role="status" className="no-print text-xs text-amber-300">{fitCurrent&&fittedArtwork.error?<>No se pudo adaptar la imagen. <button type="button" className="underline" onClick={()=>setArtworkRetry(v=>v+1)}>Reintentar</button></>:'Adaptando imagen al formato seleccionado…'}</div>}
                        {singleSidePoster&&selectedItems.length>0&&<div className="studio-poster-count no-print" role="status"><strong>{allPrintItems.length} TAG · {printItems.length+smallItems.length} {printItems.length+smallItems.length===1?'copia':'copias'} · {pages.length} {pages.length===1?'hoja':'hojas'}</strong>{duplicatePoster&&<span>Mismo identificador y QR en ambas piezas.</span>}</div>}

                        <div className={'tq-print-controls studio-print-layout no-print'+(pages.length?' studio-print-populated':'')}>
                            {/* Controls */}
                            <div id="studio-print-preparation" className="studio-print-preparation space-y-3">
                                <header className="studio-print-step studio-desktop-prepare-title"><span>01</span><div><h2>Preparar hoja</h2><p>Formato, diseño y tarjetas para imprimir.</p></div></header>
                                <div className="studio-print-format-section space-y-3">
                                <div className="studio-mobile-stage-intro"><h2>Formato e imagen</h2><p>Elige el tamaño real y la cara que vas a imprimir.</p></div>
                                {/* Side Selector (Anverso / Reverso) */}
                                {singleSidePoster?<div className="studio-poster-side"><i className="fa-solid fa-image"/><span><strong>Anverso</strong><small>{plaqueFormat?"Placa de una sola cara":"Letrero de una sola cara"}</small></span></div>:<div className="glass-panel p-4 rounded-2xl flex items-center justify-between border border-blue-500/30">
                                    <span className="text-xs font-bold uppercase text-slate-300">Vista de Impresión:</span>
                                    <div className="bg-slate-900 p-1 rounded-xl flex items-center border border-slate-800">
                                        <button
                                            onClick={() => setPrintConfig(prev => ({ ...prev, activeSide: 'front' }))}
                                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${printConfig.activeSide === 'front' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}
                                        >
                                            ANVERSO (Frente)
                                        </button>
                                        <button
                                            onClick={() => setPrintConfig(prev => ({ ...prev, activeSide: 'back' }))}
                                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${printConfig.activeSide === 'back' ? 'bg-purple-600 text-white' : 'text-slate-400'}`}
                                        >
                                            REVERSO (Atrás)
                                        </button>
                                    </div>
                                </div>}

                                <div className="glass-panel p-5 rounded-2xl space-y-4">
                                    <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Formato y diseño</h3>
                                    <div className="space-y-2 border-b border-slate-800 pb-3">
                                        <label htmlFor="print-format" className="block text-xs font-semibold text-slate-300">Formato de impresión</label>
                                        <div className="studio-format-grid">
                                            <button type="button" className="tq-custom-new" aria-label="Nuevo formato personalizado" onClick={()=>openFormatDialog(selectPrintFormat)}>＋ Nuevo formato personalizado</button>
                                            {printFormatOptions.map(format => (
                                                <button key={format.id} type="button" aria-pressed={printConfig.templateType===format.id}
                                                    onClick={() => selectPrintFormat(format.id)}
                                                    className={`min-w-0 rounded-xl border p-3 text-left transition-colors ${printConfig.templateType===format.id?'bg-blue-600/20 border-blue-400 text-white':'bg-slate-900/70 border-slate-700 text-slate-300 hover:border-slate-500'}`}>
                                                    <i className={`fa-solid ${format.icon} text-blue-400 mr-2`}></i><span className="text-xs font-bold">{format.title}</span>
                                                    <span className="block text-[10px] text-slate-400 mt-1">{format.desc}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="pt-4 border-t border-slate-800">
                                        <label className="block text-xs font-semibold text-slate-300 mb-2">
                                            Plantilla o Imagen Personalizada
                                        </label>

                                        <div className="flex items-center gap-3">
                                            <label className="flex-1 min-w-0 bg-slate-800/80 border border-slate-700 hover:border-indigo-500 rounded-xl px-3 py-2 text-xs text-slate-300 cursor-pointer flex items-center justify-between gap-3 transition-colors">
                                                <span className="truncate">
                                                    {customTemplateFileName[printConfig.activeSide] || 'Seleccionar archivo o foto...'}
                                                </span>
                                                <span className="bg-indigo-600 text-white px-2.5 py-1 rounded-lg text-[10px] font-semibold flex-shrink-0">
                                                    Examinar
                                                </span>
                                                <input
                                                    type="file"
                                                    accept="image/png,image/jpeg,image/webp"
                                                    className="hidden"
                                                    onChange={async (e) => {
                                                        const file = e.target.files?.[0];
                                                        if (!file) return;

                                                        const side = printConfig.activeSide;
                                                        const targetSize = {
                                                            'pvc-horizontal':[1712,1080],
                                                            'pvc-vertical':[1080,1712],
                                                            '10x15':[1200,1800],
                                                            'plaque-8x8':[960,960],'plaque-10x10':[1200,1200],'plaque-12x12':[1440,1440],
                                                            'magnet-horizontal':[1500,1000],
                                                            'magnet-square':[1200,1200]
                                                        }[printConfig.templateType] || TocaquiCustomFormats.artworkDimensions(printConfig.templateType) || [1712,1080];
                                                        const [targetWidth,targetHeight] = targetSize;

                                                        try {
                                                            const adaptedImage = await compressImageToDataURL(file, targetWidth, targetHeight, 0.92, 'original');
                                                            setPrintConfig(prev => ({
                                                                ...prev,
                                                                theme: 'custom',
                                                                ...(side === 'front'
                                                                    ? { customFrontBg: adaptedImage }
                                                                    : { customBackBg: adaptedImage })
                                                            }));
                                                            setCustomTemplateFileName(prev => ({ ...prev, [side]: file.name }));
                                                            showToast(`Imagen aplicada al ${side === 'front' ? 'Anverso' : 'Reverso'}.`, 'success');
                                                        } catch (err) {
                                                            console.error('Error adapting custom print template', err);
                                                            showToast('No se pudo procesar la imagen seleccionada.', 'warning');
                                                        } finally {
                                                            e.target.value = '';
                                                        }
                                                    }}
                                                />
                                            </label>

                                            {(printConfig.activeSide === 'front' ? printConfig.customFrontBg : printConfig.customBackBg) && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const side = printConfig.activeSide;
                                                        setPrintConfig(prev => side === 'front'
                                                            ? { ...prev, customFrontBg: '' }
                                                            : { ...prev, customBackBg: '' });
                                                        setCustomTemplateFileName(prev => ({ ...prev, [side]: '' }));
                                                        showToast('Imagen personalizada quitada.', 'info');
                                                    }}
                                                    className="bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/30 px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex-shrink-0"
                                                >
                                                    Quitar
                                                </button>
                                            )}
                                        </div>

                                        <p className="text-[10px] text-slate-500 mt-2 leading-relaxed">
                                            La imagen se adapta al fondo de las tarjetas del {printConfig.activeSide === 'front' ? 'Anverso' : 'Reverso'} sin modificar QR, IDs ni configuración de impresión.
                                        </p>
                                    </div>
                                </div>

                                </div>
                                <div className="studio-mobile-selection-intro">
                                    <div className="studio-mobile-stage-intro"><h2>Tarjetas y lotes</h2><p>Elige cómo preparar las piezas. Cambiar de modo no borra la selección.</p></div>
                                    <div className="studio-print-selection-tabs" aria-label="Modo de selección">
                                        <button type="button" aria-pressed={mobilePrintSelection==='lot'} onClick={()=>setMobilePrintSelection('lot')}>Por lote y diseño</button>
                                        <button type="button" aria-pressed={mobilePrintSelection==='direct'} onClick={()=>setMobilePrintSelection('direct')}>Selección directa</button>
                                    </div>
                                </div>
                                <div className="studio-print-lots glass-panel p-3.5 sm:p-4 rounded-2xl space-y-3 border border-cyan-500/20 relative">
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="min-w-0">
                                            <h3 className="text-xs font-bold text-cyan-300 uppercase"><i className="fa-solid fa-layer-group mr-2"></i>Distribuir lote por diseños</h3>
                                            <p className="text-[10px] text-slate-500 mt-1">Selecciona lote, plantilla y cantidad. Luego completa la hoja con otro lote compatible.</p>
                                        </div>
                                        <div className="shrink-0 text-right">
                                            <div className="text-lg font-bold text-white">{compositionItems.length}<span className="text-xs text-slate-500">/{mixBatchCards.length||0}</span></div>
                                            <div className="text-[9px] text-slate-500">{compositionItems.length ? Math.ceil(compositionItems.length/itemsPerPage) : 0} hoja(s)</div>
                                        </div>
                                    </div>

                                    <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                                        <div className="h-full bg-cyan-500 transition-all" style={{width:(mixBatchCards.length?Math.min(100,(compositionItems.length/mixBatchCards.length)*100):0)+'%'}}></div>
                                    </div>

                                    <div className="grid sm:grid-cols-[1fr_1.25fr] gap-2">
                                        <div className="block">
                                            <span className="block text-[9px] uppercase tracking-wider text-slate-500 mb-1">1 · Lote base</span>
                                            <button type="button" onClick={()=>{setPrintMixBatchPickerOpen(v=>!v);setPrintTemplatePickerOpen(false);setPrintMixBatchSearch('')}} className={'w-full min-h-[42px] rounded-xl border px-3 py-2 text-left flex items-center gap-2 '+(printMixBatchPickerOpen?'border-cyan-400 bg-cyan-500/10':'border-slate-700 bg-slate-950/45')}>
                                                <i className="fa-solid fa-layer-group text-cyan-300 text-xs"></i>
                                                <span className="min-w-0 flex-1"><span className="block text-xs font-semibold text-white truncate">{selectedMixBatch?.name||'Seleccionar lote'}</span><span className="block text-[9px] text-slate-500 truncate">{selectedMixBatch?selectedMixBatch.total+' TAG · '+printFormatLabel(selectedMixBatch.productType):'Abre el selector interno'}</span></span>
                                                <i className="fa-solid fa-chevron-down text-slate-500 text-[9px]"></i>
                                            </button>
                                            {printMixBatchPickerOpen&&<div className="mt-2 rounded-xl border border-cyan-500/20 bg-slate-950 overflow-hidden">
                                                <div className="p-2 border-b border-slate-800 sticky top-0 bg-slate-950 z-[1]"><div className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3"><i className="fa-solid fa-magnifying-glass text-slate-500 text-[10px]"></i><input autoFocus value={printMixBatchSearch} onChange={e=>setPrintMixBatchSearch(e.target.value)} placeholder="Buscar lote…" className="w-full bg-transparent py-2.5 text-xs text-white outline-none"/></div></div>
                                                <div className="max-h-52 overflow-y-auto p-1.5 space-y-1">
                                                    {printLotChoices.filter(batch=>batch.id!=='legacy').filter(batch=>!printMixBatchSearch.trim()||[batch.name,batch.id,printFormatLabel(batch.productType)].some(v=>String(v||'').toLowerCase().includes(printMixBatchSearch.trim().toLowerCase()))).map(batch=><button type="button" key={batch.id} onClick={()=>{if(batch.reserved){openReservedLot(batch);return}chooseMixBatch(batch.id);setPrintMixBatchPickerOpen(false)}} className={'w-full rounded-lg p-2.5 text-left flex items-center justify-between gap-3 '+(printMixBatchId===batch.id?'bg-cyan-500/15 border border-cyan-500/20':'hover:bg-slate-900')}>
                                                        <span className="min-w-0"><strong className="block text-[11px] text-white truncate">{batch.name}</strong><span className="block text-[9px] text-slate-500 truncate">{batch.total} {batch.reserved?'unidades · Sin emitir':'TAG'} · {printFormatLabel(batch.productType)}</span></span><i className="fa-solid fa-chevron-right text-slate-600 text-[9px]"></i>
                                                    </button>)}
                                                </div>
                                            </div>}
                                        </div>

                                        <div>
                                            <span className="block text-[9px] uppercase tracking-wider text-slate-500 mb-1">2 · Diseño / plantilla</span>
                                            <button type="button" onClick={()=>{setPrintTemplatePickerOpen(v=>!v);setPrintTemplateSearch('');setPrintMixBatchPickerOpen(false);setPrintBatchPickerOpen(false);setPrintCardPickerOpen(false)}} className={'w-full min-h-[42px] rounded-xl border px-2.5 py-2 text-left flex items-center gap-2 '+(printTemplatePickerOpen?'border-violet-400 bg-violet-500/10':'border-slate-700 bg-slate-950/45')}>
                                                {selectedPrintTemplate?.frontBg
                                                    ? <img src={selectedPrintTemplate.frontBg} alt="" className="w-14 h-14 shrink-0 rounded-lg object-contain bg-slate-950 border border-slate-700"/>
                                                    : <span className="w-8 h-8 shrink-0 rounded-lg bg-violet-500/10 text-violet-300 flex items-center justify-center"><i className="fa-solid fa-swatchbook"></i></span>}
                                                <span className="min-w-0 flex-1">
                                                    <span className="block text-xs font-semibold text-white truncate">{selectedPrintTemplate?.name||'Elegir plantilla'}</span>
                                                    <span className="block text-[9px] text-slate-500 truncate">{selectedMixBatch?printFormatLabel(selectedMixBatch.productType):printFormatLabel(printConfig.templateType)+' · Falta lote'}</span>
                                                </span>
                                                <i className="fa-solid fa-chevron-down text-slate-500 text-[10px]"></i>
                                            </button>
                                        </div>
                                    </div>

                                    {!selectedMixBatch&&<div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 space-y-2" role="status">
                                        {printLotsState==='loading'?<p className="text-xs text-amber-200">Consultando lotes recientes… Tu diseño sigue seleccionado.</p>:printLotsState==='error'?<><p className="text-xs text-amber-200">No se pudieron consultar las reservas. Tu diseño sigue seleccionado.</p><button type="button" onClick={()=>setPrintLotsRetry(v=>v+1)} className="text-xs text-cyan-200 underline">Reintentar lotes</button></>:matchingReservations.length?<><p className="text-xs text-amber-200">Tienes {matchingReservations.length} reserva(s) de este formato sin emitir. Elige una en Lote base para emitir sus TAG sin crear otro lote.</p><button type="button" onClick={()=>{setPrintMixBatchPickerOpen(true);setPrintMixBatchSearch('')}} className="w-full min-h-[40px] rounded-xl border border-amber-500/40 text-amber-100 text-xs font-semibold">Elegir reserva existente</button></>:<><p className="text-xs text-amber-200">No hay un lote emitido para {printFormatLabel(printConfig.templateType)}. Tu diseño sigue seleccionado; crea un lote del mismo formato para asignar TAG únicos.</p><button type="button" onClick={()=>{setBatchFormatRequest(printConfig.templateType);setAdminTab('batch')}} className="w-full min-h-[40px] rounded-xl border border-amber-500/40 text-amber-100 text-xs font-semibold">Crear lote de este formato</button></>}
                                    </div>}
                                    <div className="grid grid-cols-[120px_1fr] gap-2 items-end">
                                        <div>
                                            <span className="block text-[9px] uppercase tracking-wider text-slate-500 mb-1">3 · Cantidad</span>
                                            <div className="flex items-center rounded-xl border border-slate-700 bg-slate-950/45 overflow-hidden h-10">
                                                <button type="button" onClick={()=>setPrintMixQty(q=>Math.max(1,Number(q||1)-1))} className="w-8 h-full text-slate-300">−</button>
                                                <input type="number" min="1" max={Math.max(1,mixAvailableCards.length)} value={printMixQty} onChange={e=>setPrintMixQty(Math.max(1,Math.min(Math.max(1,mixAvailableCards.length),Number(e.target.value)||1)))} className="w-10 flex-1 bg-transparent text-center text-sm font-bold text-white outline-none"/>
                                                <button type="button" onClick={()=>setPrintMixQty(q=>Math.min(Math.max(1,mixAvailableCards.length),Number(q||1)+1))} className="w-8 h-full text-slate-300">+</button>
                                            </div>
                                        </div>
                                        <button type="button" onClick={addToPrintComposition} disabled={!selectedMixBatch||!printMixTemplateId||!mixAvailableCards.length} className="h-10 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-xs font-bold text-white">
                                            <i className="fa-solid fa-plus mr-1.5"></i>Asignar a {Math.min(Number(printMixQty)||1,mixAvailableCards.length||0)} TAG
                                        </button>
                                    </div>

                                    <div className="flex items-center justify-between gap-2 text-[10px]">
                                        <span className="text-slate-500">{mixAvailableCards.length} TAG sin diseño en la composición</span>
                                        {compositionItems.length>0&&<button type="button" onClick={()=>setPrintComposition([])} className="text-rose-300">Vaciar composición</button>}
                                    </div>

                                    {compositionGroups.length>0&&(
                                        <div className="space-y-1.5 border-t border-slate-800 pt-2.5">
                                            {compositionGroups.map(group=>(
                                                <div key={group.key} className="rounded-xl border border-slate-800 bg-slate-950/40 px-2.5 py-2 flex items-center gap-2">
                                                    {group.tpl.frontBg?<img src={group.tpl.frontBg} alt="" className="w-9 h-9 rounded-lg object-cover border border-slate-700 shrink-0"/>:<span className="w-9 h-9 rounded-lg bg-slate-900 shrink-0"></span>}
                                                    <div className="min-w-0 flex-1">
                                                        <div className="text-xs font-semibold text-white truncate">{group.tpl.name}</div>
                                                        <div className="text-[9px] text-slate-500 truncate">{group.count} TAG únicos · {group.cards.slice(0,3).map(card=>cardNumber(card)).join(' · ')}{group.cards.length>3?' …':''}</div>
                                                    </div>
                                                    <div className="flex items-center gap-1 shrink-0">
                                                        <button type="button" onClick={()=>removeOneComposition(group.tpl.id)} className="w-7 h-7 rounded-lg bg-slate-800 text-slate-300">−</button>
                                                        <span className="w-6 text-center text-xs font-bold text-cyan-200">{group.count}</span>
                                                        <button type="button" onClick={()=>addOneComposition(group.tpl.id)} className="w-7 h-7 rounded-lg bg-slate-800 text-slate-300">+</button>
                                                    </div>
                                                </div>
                                            ))}
                                            <div className="rounded-xl border border-blue-500/15 bg-blue-500/5 px-2.5 py-2 text-[10px] text-slate-400">
                                                <i className="fa-solid fa-circle-info text-blue-300 mr-1.5"></i>
                                                {compositionItems.length} asignadas · {mixAvailableCards.length} pendientes · capacidad {itemsPerPage} por A4.
                                            </div>
                                        </div>
                                    )}

                                    {printTemplatePickerOpen&&(
                                        <section aria-label="Biblioteca de diseños" className="rounded-xl border border-violet-500/30 bg-slate-950 p-3 space-y-3">
                                            <div className="flex items-center justify-between gap-2"><div><div className="text-sm font-bold text-white">Elegir diseño</div><div className="text-[10px] text-slate-400">{mixTemplates.length} diseños · toca una imagen para seleccionarla</div></div><button type="button" onClick={()=>setPrintTemplatePickerOpen(false)} className="w-9 h-9 rounded-lg bg-slate-800 text-slate-300" aria-label="Cerrar selector de diseños"><i className="fa-solid fa-xmark"></i></button></div>
                                            <div className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3"><i className="fa-solid fa-magnifying-glass text-slate-500 text-xs"></i><input value={printTemplateSearch} onChange={e=>setPrintTemplateSearch(e.target.value)} placeholder="Buscar Google, WiFi, Catálogo…" className="w-full bg-transparent py-2.5 text-sm text-white outline-none placeholder:text-slate-600"/></div>
                                            <p className="text-[10px] text-cyan-300">Todos los diseños de la biblioteca se adaptan a {printFormatLabel(printConfig.templateType)} sin deformarse. Revisa el QR antes de imprimir.</p>
                                            <div className="tq-choice-table max-h-[26rem] overflow-y-auto overscroll-contain">
                                                {mixTemplates.length?mixTemplates.map(tpl=><button key={tpl.id} type="button" onClick={()=>choosePrintTemplate(tpl)} aria-pressed={tpl.id===printMixTemplateId} className={'min-w-0 rounded-xl border p-2 text-left '+(tpl.id===printMixTemplateId?'border-violet-400 bg-violet-500/15':'border-slate-700 bg-slate-900/70')}>
                                                    <span className="h-28 sm:h-32 w-full rounded-lg bg-slate-950 flex items-center justify-center overflow-hidden">{tpl.frontBg?<img src={tpl.frontBg} alt="" loading="lazy" decoding="async" className="max-w-full max-h-full object-contain"/>:<i className="fa-solid fa-image text-slate-500"></i>}</span>
                                                    <span className="block text-xs font-semibold text-white mt-2 truncate">{tpl.name}</span><span className="block text-[10px] text-slate-400 mt-0.5">{printFormatLabel(tpl.category)} {tpl.id===printMixTemplateId?'· Seleccionada':''}</span>
                                                </button>):<p className="col-span-2 text-xs text-slate-400 p-4">No hay diseños que coincidan con la búsqueda. Limpia la búsqueda para ver toda la biblioteca.</p>}
                                            </div>
                                        </section>
                                    )}
                                </div>

                                <div className="studio-print-direct glass-panel p-3 rounded-2xl space-y-2.5 border border-slate-800">
                                    <div className="studio-direct-heading flex items-center justify-between gap-2">
                                        <div>
                                            <h3 className="text-[11px] font-bold text-slate-300 uppercase">Selección directa</h3><p className="text-[10px] text-cyan-300 mt-1">{printFormatLabel(printConfig.templateType)} · {visiblePrintQrs.length} TAG compatibles</p>
                                            <p className="text-[9px] text-slate-500 mt-0.5">{printComposition.length ? 'La composición por lotes está activa.' : selectedItems.length + ' tarjeta(s) seleccionada(s).'}</p>
                                            {!printComposition.length&&selectedPrintBatch&&<p className="text-[9px] text-cyan-300 mt-1"><i className="fa-solid fa-lock mr-1"></i>Lote bloqueado: {selectedPrintBatch.name}. La selección directa se limita a este lote base.</p>}
                                        </div>
                                        {printComposition.length
                                            ? <button type="button" onClick={()=>setPrintComposition([])} className="min-h-[32px] px-2.5 rounded-lg border border-slate-700 text-[9px] text-slate-300">Usar selección directa</button>
                                            : <button onClick={toggleSelectAll} className="min-h-[32px] px-2.5 rounded-lg border border-blue-500/25 bg-blue-500/10 text-[9px] text-blue-300 font-semibold">Seleccionar todas ({visiblePrintQrs.length})</button>}
                                        {!printComposition.length&&<button type="button" onClick={()=>setSelectedQrIdsForSheet([])} className="min-h-[32px] px-2 rounded-lg border border-slate-700 text-[10px] text-slate-300">Desmarcar todo</button>}
                                    </div>

                                    {!printComposition.length&&(
                                        <>
                                            <div className="grid sm:grid-cols-2 gap-2">
                                                <div className="relative">
                                                    <button type="button" onClick={()=>{setPrintBatchPickerOpen(v=>!v);setPrintTemplatePickerOpen(false);setPrintBatchSearch('')}} className={'w-full min-h-[40px] rounded-xl border px-2.5 text-left flex items-center gap-2 '+(printBatchPickerOpen?'border-blue-400 bg-blue-500/10':'border-slate-700 bg-slate-950/45')}>
                                                        <i className="fa-solid fa-layer-group text-blue-300 text-xs"></i>
                                                        <span className="min-w-0 flex-1"><span className="block text-[8px] uppercase text-slate-500">Lote</span><span className="block truncate text-[11px] font-semibold text-white">{selectedPrintBatch?.name || 'Todos los lotes'}</span></span>
                                                        <span className="text-[9px] text-slate-500">{selectedPrintBatch?.total ?? qrs.length}</span>
                                                        <i className="fa-solid fa-chevron-down text-slate-500 text-[9px]"></i>
                                                    </button>
                                                    {printBatchPickerOpen&&(<>
                                                        <div className="mt-2 rounded-xl border border-slate-700 bg-slate-950 overflow-hidden">
                                                            <div className="p-2 border-b border-slate-800"><div className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3"><i className="fa-solid fa-magnifying-glass text-slate-500 text-[10px]"></i><input value={printBatchSearch} onChange={e=>setPrintBatchSearch(e.target.value)} placeholder="Buscar lote…" className="w-full bg-transparent py-2 text-xs text-white outline-none placeholder:text-slate-600"/></div></div>
                                                            <div className="max-h-56 overflow-y-auto p-1.5 space-y-1">
                                                                <button type="button" onClick={()=>{setSelectedQrIdsForSheet([]);setPrintBatchFilter('all');setPrintDirectPage(1);setPrintBatchPickerOpen(false);try{sessionStorage.removeItem('tocaqui_print_locked_batch_v1')}catch{}}} className={'w-full rounded-lg p-2 text-left flex justify-between gap-2 '+(printBatchFilter==='all'?'bg-blue-500/15 text-white':'text-slate-300 hover:bg-slate-900')}><span className="text-[11px] font-semibold">Todos los lotes</span><span className="text-[9px]">{qrs.length}</span></button>
                                                                {filteredPrintBatches.map(batch=><button type="button" key={batch.id} onClick={()=>{if(batch.reserved){openReservedLot(batch);return}const allowed=qrs.filter(q=>(q.batchId||'legacy')===batch.id);const allowedIds=new Set(allowed.map(q=>q.id));setSelectedQrIdsForSheet([]);setPrintBatchFilter(batch.id);setPrintDirectPage(1);setPrintBatchPickerOpen(false);try{sessionStorage.setItem('tocaqui_print_locked_batch_v1',batch.id)}catch{}const first=allowed[0];if(first){const format=first.productType||'pvc-horizontal';setPrintMixBatchId(batch.id);setPrintConfig(prev=>format===prev.templateType?prev:{...prev,templateType:format});}}} className={'w-full rounded-lg p-2 text-left flex justify-between gap-2 '+(printBatchFilter===batch.id?'bg-blue-500/15 text-white':'text-slate-300 hover:bg-slate-900')}><span className="min-w-0"><strong className="block truncate text-[11px]">{batch.name}</strong><span className="block truncate text-[9px] text-slate-500">{batch.reserved?'Sin emitir · '+printFormatLabel(batch.productType):batch.id}</span></span><span className="text-[9px] shrink-0">{batch.total}</span></button>)}
                                                            </div>
                                                        </div>
                                                    </>)}
                                                </div>
                                                <div className="relative"><i className="fa-solid fa-magnifying-glass absolute left-3 top-3 text-slate-500 text-[10px]"></i><input value={printDirectSearch} onChange={e=>setPrintDirectSearch(e.target.value)} placeholder="Buscar TAG o negocio…" className="w-full min-h-[40px] rounded-xl border border-slate-700 bg-slate-950/45 pl-8 pr-3 text-xs text-white outline-none placeholder:text-slate-600"/></div>
                                            </div>

                                            <details className="tq-fold"><summary>Tarjetas del lote · {selectedItems.length} seleccionadas</summary><div className="space-y-1">
                                                {pagedPrintQrs.map(q=>(
                                                    <label key={q.id} className="grid grid-cols-[20px_1fr_auto] items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/20 px-2.5 py-2 cursor-pointer">
                                                        <input type="checkbox" checked={selectedQrIdsForSheet.includes(q.id)} onChange={e=>{if(e.target.checked)setSelectedQrIdsForSheet(prev=>[...new Set([...prev,q.id])]);else setSelectedQrIdsForSheet(prev=>prev.filter(i=>i!==q.id));}} className="accent-blue-500"/>
                                                        <span className="min-w-0"><span className="block font-mono font-semibold text-white text-[10px] truncate">{cardNumber(q)}</span><span className="block truncate text-[9px] text-slate-500">{q.businessName||'Virgen'}</span></span>
                                                        <span className={'text-[8px] rounded-full border px-1.5 py-0.5 '+(q.status==='active'?'border-emerald-500/20 text-emerald-300':'border-amber-500/20 text-amber-300')}>{q.status==='active'?'Activo':'Pendiente'}</span>
                                                    </label>
                                                ))}
                                            </div>

                                            {printDirectPageCount>1&&<div className="flex items-center justify-between gap-2"><button type="button" disabled={safePrintDirectPage<=1} onClick={()=>setPrintDirectPage(p=>Math.max(1,p-1))} className="min-h-[30px] px-2.5 rounded-lg border border-slate-700 text-[9px] text-slate-300 disabled:opacity-40">Anterior</button><span className="text-[9px] text-slate-500">{safePrintDirectPage}/{printDirectPageCount}</span><button type="button" disabled={safePrintDirectPage>=printDirectPageCount} onClick={()=>setPrintDirectPage(p=>Math.min(printDirectPageCount,p+1))} className="min-h-[30px] px-2.5 rounded-lg border border-slate-700 text-[9px] text-slate-300 disabled:opacity-40">Siguiente</button></div>}</details>
                                        </>
                                    )}
                                </div>

                                    {smallEnabled&&<section aria-label="Lote complementario" className="studio-print-supplement glass-panel p-3 rounded-2xl space-y-2 border border-slate-800">
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="min-w-0"><strong className="block text-sm text-white">Completar la misma A4</strong><span className="block text-[10px] text-slate-400">{selectedItems.length} placas 10 × 10 · {smallItems.length}/{smallCapacity} adicionales 8 × 8</span></div>
                                            <span className="shrink-0 rounded-lg bg-cyan-500/10 px-2 py-1 text-xs font-semibold text-cyan-200">{allPrintItems.length} piezas</span>
                                        </div>
                                        {smallIds.length>0&&<div className="p-2 rounded-lg bg-slate-950/40 border border-cyan-500/20 text-xs"><strong className="block text-cyan-200">{smallLots.find(b=>b.id===smallBatch)?.name}</strong><span className="block text-slate-300">{smallDesigns.find(t=>t.id===smallTemplate)?.name} · {smallIds.length} placas 8 × 8{smallCapacity?'':' preparadas'}</span><span className="block text-slate-400 mt-1 break-words">{smallIds.map(id=>qrs.find(q=>q.id===id)).filter(Boolean).map(q=>cardNumber(q)).join(' · ')}</span></div>}
                                        <button type="button" disabled={!smallPlanCapacity} onClick={startSmallDraft} className="w-full min-h-[44px] rounded-xl border border-cyan-400/50 bg-cyan-600/15 text-cyan-200 text-xs font-bold disabled:opacity-40"><i className="fa-solid fa-plus mr-2" aria-hidden="true"/>{smallIds.length?'Editar lote complementario':'Agregar otro lote'}</button>
                                        {smallIds.length>0?<button type="button" onClick={()=>{setSmallIds([]);setSmallBatch('');setSmallTemplate('')}} className="w-full p-2 text-rose-300 text-xs">Quitar lote complementario</button>:<p className="text-[10px] text-slate-400">{smallCapacity?'Elige un lote 8 × 8 y su plantilla sin alterar los TAG del lote base.':'Puedes preparar el lote 8 × 8 antes de asignar las placas de 10 × 10.'}</p>}
                                    </section>}

                            </div>

                            {/* Live Screen Preview */}
                            <div id="studio-print-preview" className="studio-print-preview flex flex-col items-stretch justify-start">
                                <header className="studio-print-step studio-preview-heading"><span>02</span><div><h2>Vista previa A4</h2><p>{pages.length?pages.length+' '+(pages.length===1?'hoja':'hojas')+' · '+allPrintItems.length+' TAG':'Selecciona las tarjetas en Preparar hoja'} · {printConfig.activeSide==='front'?'Anverso':'Reverso'}{printBatchFilter!=='all'?' · '+(printBatches.find(b=>b.id===printBatchFilter)?.name||''):''}</p></div></header>
                                <div className="studio-paper-stage">
                                <div className="studio-paper-toolbar no-print">
                                    <div className="studio-paper-scale"><span>Vista previa</span><strong>{effectiveZoom}%</strong><button type="button" aria-pressed={fitPreview} className="studio-paper-fit" onClick={()=>setFitPreview(true)}>Ajustar a pantalla</button></div>
                                    <input aria-label="Escala de previsualización" type="range" min="10" max="85" step="1" value={effectiveZoom} onChange={e=>{setFitPreview(false);setPreviewZoom(Number(e.target.value))}} className="accent-blue-500"/>
                                    <span className="studio-paper-note">Impresión: 100% · el zoom no modifica el tamaño real.</span>
                                </div>
                                {pages.length>0&&printConfig.activeSide==='front'&&<section className="studio-qr-quick no-print" aria-label="Ajuste directo del QR">
                                    <div><strong>{individualQrSelection?'Tarjeta '+individualQrSelection.label:'Ajuste QR'}</strong><small>{individualQrSelection?'Arrastra y guarda.':'Arrastra para mover, o abre el editor ampliado.'}</small></div>
                                    <button type="button" className="studio-qr-editor-inline" onClick={()=>openQrPositionEditor()}>Abrir editor QR <i className="fa-solid fa-chevron-right" aria-hidden="true"/></button>
                                    {individualQrSelection?<div className="studio-qr-quick-actions"><button type="button" onClick={saveIndividualQr}>Guardar posición individual</button><button type="button" onClick={cancelIndividualQr}>Cancelar</button>{individualQrPositions[individualQrSelection.key]&&<button type="button" onClick={resetIndividualQr}>Usar posición del lote</button>}</div>:<button type="button" className="studio-qr-quick-status" aria-pressed={qrMoveEnabled} onClick={()=>setQrMoveEnabled(v=>!v)}>{qrMoveEnabled?'Movimiento activo':'Activar movimiento'}</button>}
                                </section>}
                                <div className="studio-paper-scroll" ref={paperViewportRef} role="region" aria-label="Hojas A4 de vista previa" tabIndex={0}>
                                <div className="studio-paper-stack">
                                {pages.length===0&&<div className="studio-paper-empty"><i className="fa-solid fa-file-image" aria-hidden="true"/><p>La hoja aparecerá al seleccionar las tarjetas.</p><button type="button" className="studio-paper-fit" onClick={()=>document.getElementById("studio-print-preparation")?.scrollIntoView({block:"start",behavior:"smooth"})}>Preparar tarjetas</button></div>}
                                {pages.map((pageItems, pageIdx) => (
                                    <div key={pageIdx} className={'a4-sheet-preview preview-compact rounded-lg'+(showCutGuides ? ' cut-guides' : '')} data-custom-sheet={customGeometry?(landscapePreview?'landscape':'portrait'):undefined} style={{zoom: effectiveZoom + '%',...(customGeometry?{width:customGeometry.w+'mm',height:customGeometry.h+'mm',minHeight:customGeometry.h+'mm',padding:0}:{})}}>
                                        <div className="absolute top-2 right-3 text-[10px] font-mono font-bold text-slate-400 no-print">
                                            Hoja A4 #{pageIdx + 1} - Cara: {printConfig.activeSide.toUpperCase()}
                                        </div>

                                        <div className={
                                            printConfig.templateType === 'pvc-vertical' ? "sheet-preview-grid sheet-preview-pvc-vertical" :
                                            printConfig.templateType === 'pvc-horizontal' ? "sheet-preview-grid sheet-preview-pvc-horizontal" :
                                            printConfig.templateType === 'magnet-horizontal' ? "sheet-preview-grid sheet-preview-magnet-horizontal" :
                                            printConfig.templateType === 'magnet-square' ? "sheet-preview-grid sheet-preview-magnet-square" :
                                            customGeometry ? "sheet-preview-grid sheet-preview-custom" :
                                            plaqueFormat ? `sheet-preview-grid sheet-preview-${printConfig.templateType}` :
                                            "sheet-preview-grid sheet-preview-posters"
                                        } style={customGeometry?TocaquiCustomFormats.gridStyle(printConfig.templateType):undefined}>
                                            {pageItems.map(item => renderCardContent(item, printConfig.activeSide,true))}
                                        </div>
                                        {smallItems.slice(pageIdx*2,pageIdx*2+2).map((item,i)=><div key={item.id} className="studio-supplemental" style={{left:(23+84*i)+'mm',top:'210mm'}}>{renderCardContent(item,'front',true)}</div>)}
                                        {renderCutGuides(pageItems.length,smallItems.slice(pageIdx*2,pageIdx*2+2).length)}
                                    </div>
                                ))}
                                </div>
                                </div>
                                </div>
                                <div className="studio-print-adjustments space-y-3">
                                <header className="studio-print-step studio-output-heading"><span>03</span><div><h2>Ajustes de salida</h2><p>Personaliza solo lo que necesites. La hoja se actualiza al instante.</p></div></header>
                                <details className="tq-fold studio-output-fold no-print">
                                    <summary className="cursor-pointer text-xs font-bold text-white">Ajustes de imagen y papel <span className="text-slate-400 font-normal">· sangrado, ancho y recorte</span></summary>
                                    <div className="space-y-3 mt-3">
                                <div className="flex flex-wrap items-center gap-2 no-print text-xs text-slate-400">
                                    <span>Ajuste de imagen:</span>
                                    <button type="button" onClick={()=>setArtworkFitMode('auto')} aria-pressed={artworkFitMode==='auto'} className={`rounded-lg border px-2 py-1 ${artworkFitMode==='auto'?'border-blue-400 bg-blue-500/20 text-white':'border-slate-700'}`}>Adaptar automáticamente</button>
                                    <button type="button" onClick={()=>setArtworkFitMode('contain')} className={`rounded-lg border px-2 py-1 ${artworkFitMode==='contain'?'border-blue-400 bg-blue-500/20 text-white':'border-slate-700'}`}>Diseño completo (sin recorte)</button>
                                    <button type="button" onClick={()=>setArtworkFitMode('cover')} className={`rounded-lg border px-2 py-1 ${artworkFitMode==='cover'?'border-blue-400 bg-blue-500/20 text-white':'border-slate-700'}`}>Sin deformar (recorta)</button>
                                    <span className="text-[10px]">Automático conserva toda la imagen y extiende los colores de sus bordes. Los ajustes se aplican al instante.</span>
                                </div>
                                <div className="flex flex-wrap items-center gap-2 no-print text-xs text-slate-400">
                                    <span>Sangrado del fondo:</span>
                                    {[0,0.5,1,1.5].map(mm=>(
                                        <button key={mm} type="button" disabled={artworkFitMode!=='cover'} onClick={()=>saveArtworkBleed(mm)} className={`rounded-lg border px-2 py-1 ${artworkBleedMm===mm?'border-emerald-400 bg-emerald-500/20 text-emerald-100':'border-slate-700'}`}>
                                            {mm===0?'Sin sangrado':mm+' mm'}
                                        </button>
                                    ))}
                                    <span className="text-[10px] text-emerald-300">Disponible al seleccionar recorte; el ajuste automático protege el área de corte.</span>
                                </div>
                                <div className="flex flex-wrap items-center gap-2 no-print text-xs text-slate-400">
                                    <span>Ancho de imagen:</span>
                                    {[100,102,104,106,110].map(pct=>(
                                        <button key={pct} type="button" disabled={artworkFitMode!=='cover'} onClick={()=>saveArtworkWidth(pct)} className={`rounded-lg border px-2 py-1 ${artworkWidthPct===pct?'border-cyan-400 bg-cyan-500/20 text-white':'border-slate-700'}`}>{pct}%</button>
                                    ))}
                                    <span className="text-[10px]">Amplía solo a los lados; puede recortar los bordes. QR y tamaño de tarjeta no cambian.</span>
                                </div>
                                    </div>
                                </details>
                                <details className="tq-fold studio-output-fold no-print"><summary><i className="fa-solid fa-qrcode text-cyan-400 mr-2"/>Ajustes del QR · {printConfig.qrSizePx}px</summary><div className="space-y-3 mt-3">
                                    <div className="grid grid-cols-2 gap-2">
                                        {[
                                            { id: 'transparent', label: 'Transparente' },
                                            { id: 'glass', label: 'Cristal Glass' },
                                            { id: 'white-box', label: 'Caja Blanca' },
                                            { id: 'dark-box', label: 'Modo Noche' }
                                        ].map(st => (
                                            <button
                                                key={st.id}
                                                onClick={() => setPrintConfig(prev => ({ ...prev, qrBgStyle: st.id }))}
                                                className={`py-1.5 px-2 rounded-lg text-xs font-semibold border ${printConfig.qrBgStyle === st.id ? 'bg-amber-600/30 text-amber-300 border-amber-500' : 'bg-slate-800/40 text-slate-400 border-slate-700/50'}`}
                                            >
                                                {st.label}
                                            </button>
                                        ))}
                                    </div>

                                    <div className="border-t border-slate-800 pt-3 space-y-2">
                                        <button type="button" onClick={() => setQrMoveEnabled(v => !v)} className={`w-full rounded-xl border py-3 text-xs font-bold ${qrMoveEnabled ? 'bg-cyan-600/25 border-cyan-400 text-cyan-200' : 'bg-slate-800 border-slate-600 text-slate-200'}`}>
                                            <i className="fa-solid fa-up-down-left-right mr-2"></i>{qrMoveEnabled ? 'Mover QR activo · Ajuste continuo' : 'Activar movimiento del QR'}
                                        </button>
                                        <button type="button" onClick={saveTemplateQrLayout} className="w-full rounded-xl border border-violet-500/40 bg-violet-600/20 py-2 text-xs font-bold text-violet-200">Guardar QR para {selectedPrintTemplate?.name || 'la plantilla elegida'}</button>
                                        <p className="text-[11px] text-slate-400">Arrastra el QR en la hoja o usa las flechas. Guarda la posición y el tamaño para la plantilla.</p>
                                        <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-700 bg-slate-900/60 p-2">
                                            <span className="text-[11px] text-slate-400">Calibración fina · 1%</span>
                                            <div className="grid grid-cols-3 gap-1">
                                                <span></span><button type="button" aria-label="Subir QR" onClick={()=>nudgeQr(0,-1)} className="min-w-[40px] min-h-[40px] rounded-lg bg-slate-700 text-cyan-200"><i className="fa-solid fa-chevron-up"></i></button><span></span>
                                                <button type="button" aria-label="Mover QR a la izquierda" onClick={()=>nudgeQr(-1,0)} className="min-w-[40px] min-h-[40px] rounded-lg bg-slate-700 text-cyan-200"><i className="fa-solid fa-chevron-left"></i></button>
                                                <button type="button" aria-label="Centrar QR" onClick={()=>saveQrPosition({x:50,y:50})} className="min-w-[40px] min-h-[40px] rounded-lg bg-blue-600/30 text-blue-200" title="Centrar"><i className="fa-solid fa-crosshairs"></i></button>
                                                <button type="button" aria-label="Mover QR a la derecha" onClick={()=>nudgeQr(1,0)} className="min-w-[40px] min-h-[40px] rounded-lg bg-slate-700 text-cyan-200"><i className="fa-solid fa-chevron-right"></i></button>
                                                <span></span><button type="button" aria-label="Bajar QR" onClick={()=>nudgeQr(0,1)} className="min-w-[40px] min-h-[40px] rounded-lg bg-slate-700 text-cyan-200"><i className="fa-solid fa-chevron-down"></i></button><span></span>
                                            </div>
                                        </div>
                                        {qrDragPosition && <div className="flex items-center justify-between gap-2">
                                            <span className="text-[11px] text-emerald-400">Posición guardada: {Math.round(qrDragPosition.x)}% · {Math.round(qrDragPosition.y)}%</span>
                                            <button type="button" onClick={() => { setQrDragPosition(null); setQrDragDraft(null); setQrLayoutDrafts(prev=>{const next={...prev};delete next[printMixTemplateId];return next;}); localStorage.removeItem('tocaqui_print_qr_position_v1'); showToast('Posición del QR restablecida.', 'info'); }} className="text-xs text-cyan-300 underline">Restablecer</button>
                                        </div>}
                                        <div className="pt-2 border-t border-slate-800">
                                            <div className="flex justify-between text-xs text-slate-300 mb-1">
                                                <span>Tamaño del QR {selectedPrintTemplate ? '· '+selectedPrintTemplate.name : ''}:</span>
                                                <span className="font-mono font-bold text-blue-400">{printConfig.qrSizePx} px</span>
                                            </div>
                                            <input
                                                type="range"
                                                min="35"
                                                max="130"
                                                value={printConfig.qrSizePx}
                                                onChange={e => { const size=Number(e.target.value); setPrintConfig(prev => ({ ...prev, qrSizePx:size })); if(printMixTemplateId) setQrLayoutDrafts(prev=>({...prev,[printMixTemplateId]:{...(prev[printMixTemplateId] || {}),position:qrDragPosition || {x:50,y:50},size}})); else {try{localStorage.setItem('tocaqui_print_qr_default_size_v1',String(size));}catch{}} }}
                                                className="w-full accent-blue-500 h-2 bg-slate-800 rounded-lg cursor-pointer"
                                            />
                                        </div>
                                    </div>

                                </div></details>
                                    <details className="tq-fold studio-output-fold studio-tag-options"><summary>Posición del identificador de tarjeta (TAG)</summary><div className="space-y-2 mt-3">
                                        <div className="tq-tag-grid">
                                            {[
                                                ['top-left','Arriba izquierda'],['top-center','Arriba centro'],['top-right','Arriba derecha'],
                                                ['bottom-left','Abajo izquierda'],['bottom-center','Abajo centro'],['bottom-right','Abajo derecha'],
                                                ['back','Solo reverso'],['hidden','Ocultar']
                                            ].filter(([value])=>!singleSidePoster||value!=='back').map(([value,label]) => <button key={value} type="button" aria-pressed={printConfig.idPosition===value}
                                                onClick={() => setPrintConfig(prev=>({...prev,idPosition:value}))}
                                                className={`rounded-lg border px-2 py-2 text-[11px] font-semibold ${printConfig.idPosition===value?'border-blue-400 bg-blue-600/20 text-white':'border-slate-700 bg-slate-900 text-slate-400'}`}>{label}</button>)}
                                        </div>
                                        <p className="text-[10px] text-slate-500">El identificador usa negro o blanco automáticamente según el fondo del diseño, sin cambiar de posición.</p>
                                    </div></details>
                                    <details className="tq-fold studio-signature-options studio-output-fold no-print">
                                        <summary className="cursor-pointer text-xs font-bold text-white"><i className="fa-solid fa-signature mr-2 text-cyan-400" aria-hidden="true"></i>Firma comercial (opcional) <span className="text-slate-400 font-normal">· {printConfig.signatureEnabled?'Activa':'Sin firma'}</span></summary>
                                        <div className="space-y-3 mt-3">
                                            <p className="text-xs text-slate-400">Mini publicidad impresa, independiente del destino del QR y del folio TAG.</p>
                                            <button type="button" aria-pressed={printConfig.signatureEnabled} onClick={()=>setPrintConfig(prev=>({...prev,signatureEnabled:!prev.signatureEnabled}))} className={`w-full rounded-xl border px-3 py-2.5 text-xs font-bold ${printConfig.signatureEnabled?'border-emerald-400 bg-emerald-500/15 text-emerald-200':'border-slate-600 bg-slate-900 text-slate-300'}`}>{printConfig.signatureEnabled?'Quitar firma comercial':'Agregar firma comercial'}</button>
                                            {printConfig.signatureEnabled&&<>
                                                <p className="text-[11px] text-slate-400">Marca todas las que quieras. Las que comparten posición se ordenan en líneas.</p>
                                                <div className="grid grid-cols-2 gap-2">{[['web','Web'],['whatsapp','WhatsApp'],['email','Correo'],['address','Dirección'],['custom','Texto libre']].map(([kind,label])=><button key={kind} type="button" aria-label={'Firma: '+label} aria-pressed={printConfig.signatureKinds.includes(kind)} className={`rounded-lg border px-2 py-2 text-[11px] font-semibold ${printConfig.signatureKinds.includes(kind)?'border-blue-400 bg-blue-600/20 text-white':'border-slate-700 text-slate-400'}`} onClick={()=>setPrintConfig(prev=>({...prev,signatureKinds:prev.signatureKinds.includes(kind)?prev.signatureKinds.filter(k=>k!==kind):[...prev.signatureKinds,kind]}))}>{printConfig.signatureKinds.includes(kind)&&<i className="fa-solid fa-check mr-1 text-cyan-300" aria-hidden="true"></i>}{label}</button>)}</div>
                                                {[['web','Web'],['whatsapp','WhatsApp'],['email','Correo'],['address','Dirección'],['custom','Texto libre']].filter(([kind])=>printConfig.signatureKinds.includes(kind)).map(([kind,label])=><div key={kind} className="space-y-2 border-t border-slate-700 pt-3 studio-signature-field">
                                                    <label htmlFor={'studio-signature-value-'+kind} className="block text-xs font-semibold text-slate-300">{label}</label>
                                                    <input id={'studio-signature-value-'+kind} type="text" inputMode={kind==='email'?'email':kind==='web'?'url':kind==='whatsapp'?'tel':'text'} maxLength={60} value={printConfig.signatureValues[kind]} onChange={e=>{const value=e.target.value;setPrintConfig(prev=>({...prev,signatureValues:{...prev.signatureValues,[kind]:value}}))}} placeholder={kind==='whatsapp'?'+56 9 …':kind==='email'?'contacto@empresa.cl':kind==='address'?'Dirección del local':kind==='web'?'tocaqui.store':'Tu firma comercial'} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"/>
                                                    <div className="flex items-center gap-2"><label htmlFor={'studio-signature-size-'+kind} className="text-xs text-slate-300">Tamaño</label><input id={'studio-signature-size-'+kind} aria-label={'Tamaño de firma '+label} type="range" min="6" max="16" step="1" value={printConfig.signatureSizes[kind]||7} onChange={e=>{const size=Number(e.target.value);setPrintConfig(prev=>({...prev,signatureSizes:{...prev.signatureSizes,[kind]:size}}))}} className="flex-1 min-w-0 accent-cyan-400"/><span className="text-xs text-slate-300 tabular-nums">{((printConfig.signatureSizes[kind]||7)*.75).toFixed(1)} pt</span></div>
                                                    <details className="studio-signature-position-options"><summary className="cursor-pointer text-xs font-semibold text-slate-300 py-1">Posición · {({'top-left':'Arriba izq.','top-center':'Arriba centro','top-right':'Arriba der.','center-left':'Medio izq.','center-center':'Centro','center-right':'Medio der.','bottom-left':'Abajo izq.','bottom-center':'Abajo centro','bottom-right':'Abajo der.'})[printConfig.signaturePositions[kind]||'bottom-center']}</summary>
                                                    <div className="studio-signature-grid mt-2">{[['top-left','Arriba izquierda','Arriba izq.'],['top-center','Arriba centro','Arriba centro'],['top-right','Arriba derecha','Arriba der.'],['center-left','Medio izquierda','Medio izq.'],['center-center','Centro','Centro'],['center-right','Medio derecha','Medio der.'],['bottom-left','Abajo izquierda','Abajo izq.'],['bottom-center','Abajo centro','Abajo centro'],['bottom-right','Abajo derecha','Abajo der.']].map(([position,long,short])=><button type="button" key={position} aria-label={label+' · '+long} aria-pressed={(printConfig.signaturePositions[kind]||'bottom-center')===position} onClick={()=>setPrintConfig(prev=>({...prev,signaturePositions:{...prev.signaturePositions,[kind]:position}}))} className={`rounded-lg border px-1 py-2 text-[10px] font-semibold ${(printConfig.signaturePositions[kind]||'bottom-center')===position?'border-blue-400 bg-blue-600/20 text-white':'border-slate-700 text-slate-400'}`}>{short}</button>)}</div></details>
                                                </div>)}
                                                {!singleSidePoster&&<div className="grid grid-cols-2 gap-2">{[['front','Frente'],['back','Reverso']].map(([side,label])=><button type="button" key={side} aria-pressed={printConfig.signatureSide===side} onClick={()=>setPrintConfig(prev=>({...prev,signatureSide:side}))} className={`rounded-lg border px-2 py-2 text-[11px] font-semibold ${printConfig.signatureSide===side?'border-blue-400 bg-blue-600/20 text-white':'border-slate-700 text-slate-400'}`}>{'Firma · '+label}</button>)}</div>}
                                                {signatureWarning&&<p role="alert" className="text-xs text-amber-300">{signatureWarning}</p>}
                                            </>}
                                        </div>
                                    </details>
<section className="studio-output-row no-print">
                                    <strong className="block text-white">Guías de corte</strong>
                                    <div className="flex flex-wrap gap-2 mt-2">
                                    <button type="button" aria-pressed={straightGuides} onClick={()=>setStraightGuides(v=>!v)} className={`rounded-lg border px-4 py-2 ${straightGuides?'border-cyan-400 bg-cyan-500/20 text-white':'border-slate-700 text-slate-400'}`}>Rectas</button>
                                    <button type="button" aria-pressed={curvedGuides} onClick={()=>setCurvedGuides(v=>!v)} className={`rounded-lg border px-4 py-2 ${curvedGuides?'border-cyan-400 bg-cyan-500/20 text-white':'border-slate-700 text-slate-400'}`}>Curvas</button>
                                    <button type="button" aria-pressed={!showCutGuides} onClick={()=>{setStraightGuides(false);setCurvedGuides(false)}} className={`rounded-lg border px-4 py-2 ${!showCutGuides?'border-cyan-400 bg-cyan-500/20 text-white':'border-slate-700 text-slate-400'}`}>Sin guías</button>
                                    </div>
                                    <span className="block text-slate-400 mt-2">Activa una o ambas: rectas de esquina a esquina para cortes largos y curvas de radio 3,18 mm para rematar. Imprime al 100%.</span>
                                </section>
                                {plaqueFormat&&printConfig.templateType!=='plaque-8x8'&&<div className="studio-output-note no-print text-xs" role="note"><strong className="block text-cyan-200">Distribución compacta · {itemsPerPage} placas por hoja</strong><span className="block text-slate-400 mt-1">{isLargePlaque?'Franja libre de 8,2 cm a la derecha de las placas.':'Franja libre de 9 cm en la parte inferior de la hoja.'} Se conserva libre salvo que selecciones placas complementarias.</span></div>}
                                </div>
                                {smallEnabled&&<button type="button" disabled={!smallPlanCapacity} onClick={startSmallDraft} className="w-full max-w-[780px] no-print min-h-[42px] rounded-xl border border-cyan-400/40 bg-cyan-500/10 text-cyan-200 text-xs font-semibold disabled:opacity-40">{smallItems.length?`Franja inferior · ${smallItems.length} placas 8 × 8`:'Completar franja inferior'}</button>}
                            </div>
                        </div>
                        <div className="studio-mobile-print-footer no-print">
                            <div className="studio-print-selection-summary" role="status">
                                <span><strong>{allPrintItems.length}</strong> TAG seleccionados</span>
                                <span><strong>{pages.length}</strong> {pages.length===1?'hoja A4':'hojas A4'}</span>
                                {mobilePrintStage==='review'&&<span className="studio-print-review-side">{printConfig.activeSide==='front'?'Anverso':'Reverso'} · imprimir al 100%</span>}
                            </div>
                            {mobilePrintStage==='review'&&selectedPosterKey&&<button type="button" aria-pressed={duplicatePoster} className="studio-mobile-secondary" onClick={()=>setDuplicatePosterKey(duplicatePoster?'':selectedPosterKey)}>{duplicatePoster?'Quitar copia':'Duplicar letrero'}</button>}
                            <div className="studio-mobile-print-nav">
                                {stepIndex>0&&<button type="button" className="studio-mobile-secondary" onClick={()=>goMobilePrintStage(printSteps[stepIndex-1][0])}><i className="fa-solid fa-chevron-left" aria-hidden="true"/> Atrás</button>}
                                {mobilePrintStage==='format'&&<button type="button" className="studio-mobile-primary" onClick={()=>goMobilePrintStage('selection')}>Siguiente: tarjetas <i className="fa-solid fa-chevron-right" aria-hidden="true"/></button>}
                                {mobilePrintStage==='selection'&&<button type="button" className="studio-mobile-primary" disabled={!pages.length} onClick={()=>goMobilePrintStage('adjust')}>Siguiente: ajustes <i className="fa-solid fa-chevron-right" aria-hidden="true"/></button>}
                                {mobilePrintStage==='adjust'&&<button type="button" className="studio-mobile-primary" disabled={!pages.length} onClick={()=>goMobilePrintStage('review')}>Siguiente: revisar <i className="fa-solid fa-chevron-right" aria-hidden="true"/></button>}
                                {mobilePrintStage==='review'&&<button type="button" className="studio-mobile-primary studio-mobile-print-submit" onClick={printA4Sheets} disabled={!pages.length||!artworkReady}>Imprimir {printConfig.activeSide==='front'?'ANVERSO':'REVERSO'} <i className="fa-solid fa-print" aria-hidden="true"/></button>}
                            </div>
                        </div>

                        {/* A4 orientation follows the selected product, never rotates the artwork. */}
                        <style>{`@media print { @page { size: A4 ${landscapePreview ? 'landscape' : 'portrait'}; margin: 0; } }`}</style>
                        {/* Printable wrapper: exactly one physical A4 per logical page, for the selected side only. */}
                        <div id="print-area-wrapper" className="hidden" data-print-side={printConfig.activeSide}>
                            {pages.map((pageItems, pageIdx) => (
                                <div className={'print-page-a4'+(showCutGuides ? ' cut-guides' : '')} data-custom-sheet={customGeometry?(landscapePreview?'landscape':'portrait'):undefined} key={pageIdx}>
                                    <div className={printConfig.templateType === '10x15' ? 'print-grid-posters' : printConfig.templateType === 'pvc-horizontal' ? 'print-grid-pvc-horizontal' : printConfig.templateType === 'magnet-horizontal' ? 'print-grid-magnet-horizontal' : printConfig.templateType === 'magnet-square' ? 'print-grid-magnet-square' : customGeometry ? 'print-grid-custom' : plaqueFormat ? `print-grid-${printConfig.templateType}` : 'print-grid-pvc-vertical'} style={customGeometry?TocaquiCustomFormats.gridStyle(printConfig.templateType):undefined}>
                                        {pageItems.map(item => renderCardContent(item, printConfig.activeSide))}
                                    </div>
                                    {smallItems.slice(pageIdx*2,pageIdx*2+2).map((item,i)=><div key={item.id} className="studio-supplemental" style={{left:(23+84*i)+'mm',top:'210mm'}}>{renderCardContent(item,'front')}</div>)}
                                        {renderCutGuides(pageItems.length,smallItems.slice(pageIdx*2,pageIdx*2+2).length)}
                                </div>
                            ))}
                        </div>
                    </div>
                );
            };

            // 7. CLIENT PORTAL VIEW
            // Preserve the print editor and its draft layouts when App state changes.
            const printViewLatest=useRef(PrintView);
            printViewLatest.current=PrintView;
            const StablePrintView=useMemo(()=>function StablePrintView(){return printViewLatest.current();},[]);

            const ClientPortalView = () => {
                const [portalClientId,setPortalClientId]=useState('');
                const [portalSearch,setPortalSearch]=useState('');
                const currentClient = clients.find(c=>c.id===portalClientId);
                const clientQrs = currentClient ? qrs.filter(q => q.clientId === currentClient.id) : [];
                const [editingQr, setEditingQr] = useState(null);
                const [newUrl, setNewUrl] = useState('');
                const activeCards = clientQrs.filter(q=>q.status==='active').length;
                const totalScans = serverAnalytics.scans===null ? "—" : clientQrs.reduce((sum,q)=>sum+getCardScans(q),0);
                const back=()=>{setRoleMode("admin");setAdminTab("dashboard")};
                const matchingClients=clients.filter(c=>[c.name,c.company].some(v=>String(v||"").toLowerCase().includes(portalSearch.trim().toLowerCase())));
                if(!currentClient)return <div className="studio-portal max-w-3xl mx-auto space-y-4"><button type="button" className="studio-back" onClick={back}><i className="fa-solid fa-arrow-left"/> Volver al taller</button><header className="studio-portal-head"><div className="studio-eyebrow">VISTA DEL PROPIETARIO</div><h1>Selecciona un cliente</h1><p>Consulta las tarjetas y destinos vinculados a un negocio. Solo desde tu sesión privada.</p></header><input className="glass-input w-full px-4 py-3 rounded-xl text-sm" placeholder="Buscar cliente o negocio" aria-label="Buscar cliente o negocio" value={portalSearch} onChange={e=>setPortalSearch(e.target.value)}/><div className="studio-portal-list">{matchingClients.map(c=><button type="button" key={c.id} onClick={()=>{setPortalClientId(c.id);setEditingQr(null)}}><span className="studio-portal-icon"><i className="fa-solid fa-building"/></span><span><strong>{c.company||c.name||"Cliente"}</strong><small>{c.name||"Sin nombre de contacto"}</small></span><i className="fa-solid fa-chevron-right"/></button>)}{!matchingClients.length&&<p className="p-4 text-sm text-slate-400">{clients.length?"No hay coincidencias.":"Aún no hay clientes registrados."}</p>}</div></div>;

                return (
                    <div className="studio-portal max-w-5xl mx-auto space-y-4"><div className="studio-portal-nav"><button type="button" className="studio-back" onClick={back}><i className="fa-solid fa-arrow-left"/> Volver al taller</button><button type="button" className="studio-back" onClick={()=>{setEditingQr(null);setPortalClientId("");setPortalSearch("")}}>Cambiar cliente <i className="fa-solid fa-chevron-right"/></button></div>

                        <section className="rounded-2xl border border-indigo-500/20 bg-gradient-to-r from-indigo-600/10 via-slate-900/80 to-blue-500/5 p-4 sm:p-5">
                            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                                <div className="flex items-start gap-3 min-w-0">
                                    <div className="w-11 h-11 shrink-0 rounded-xl bg-indigo-500/15 border border-indigo-500/25 text-indigo-300 flex items-center justify-center">
                                        <i className="fa-solid fa-id-card text-lg"></i>
                                    </div>
                                    <div className="min-w-0">
                                        <div className="text-[10px] uppercase tracking-[.18em] text-indigo-300 font-bold">Portal Cliente TOCAQUI</div>
                                        <h1 className="text-xl sm:text-2xl font-bold text-white mt-1 truncate">{currentClient?.company || 'Mi negocio'}</h1>
                                        <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">Este portal permite administrar el destino de las tarjetas NFC/QR del negocio, comprobar su estado y revisar cuántas veces han sido escaneadas.</p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-3 gap-2 shrink-0">
                                    <div className="rounded-xl border border-slate-800 bg-slate-950/35 px-3 py-2 text-center"><div className="text-lg font-black text-white">{clientQrs.length}</div><div className="text-[9px] text-slate-500">Tarjetas</div></div>
                                    <div className="rounded-xl border border-slate-800 bg-slate-950/35 px-3 py-2 text-center"><div className="text-lg font-black text-emerald-300">{activeCards}</div><div className="text-[9px] text-slate-500">Activas</div></div>
                                    <div className="rounded-xl border border-slate-800 bg-slate-950/35 px-3 py-2 text-center"><div className="text-lg font-black text-amber-300">{totalScans}</div><div className="text-[9px] text-slate-500">Escaneos</div></div>
                                </div>
                            </div>
                        </section>

                        <section className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
                            <div className="px-3.5 sm:px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-3">
                                <div><h2 className="font-bold text-white text-sm">Mis tarjetas y destinos</h2><p className="text-[10px] text-slate-500 mt-0.5">El QR/NFC conserva su identidad; aquí solo cambias el destino dinámico.</p></div>
                                <span className="text-[10px] rounded-full border border-slate-700 px-2 py-1 text-slate-400">{clientQrs.length}</span>
                            </div>
                            <div className="divide-y divide-slate-800/80">
                                {clientQrs.map(qr => (
                                    <article key={qr.id} className="p-3.5 sm:p-4 hover:bg-slate-900/35 transition-colors">
                                        <div className="grid grid-cols-1 lg:grid-cols-[minmax(160px,.8fr)_minmax(260px,1.6fr)_100px_165px] gap-3 lg:items-center">
                                            <div className="min-w-0"><div className="font-mono font-bold text-white text-sm truncate">{cardNumber(qr)}</div><span className={'inline-flex mt-1 rounded-full border px-2 py-0.5 text-[9px] font-semibold '+(qr.status==='active'?'border-emerald-500/20 bg-emerald-500/10 text-emerald-300':'border-amber-500/20 bg-amber-500/10 text-amber-300')}>{qr.status==='active'?'Activa':'Pendiente'}</span></div>
                                            <div className="min-w-0"><div className="text-xs font-semibold text-slate-200 truncate">{qr.businessName || 'Mi tarjeta'}</div><div className="mt-1 rounded-lg border border-slate-800 bg-slate-950/60 px-2.5 py-2 text-[10px] font-mono text-blue-400 truncate" title={qr.dynamicUrl || ''}>{qr.dynamicUrl || 'Sin enlace configurado'}</div></div>
                                            <div><div className="text-[9px] uppercase tracking-wider text-slate-500">Lecturas</div><div className="font-mono text-lg font-bold text-slate-200 mt-0.5">{getCardScans(qr)}</div></div>
                                            <button onClick={() => { setEditingQr(qr); setNewUrl(qr.dynamicUrl || ''); }} className="min-h-[40px] rounded-xl border border-indigo-500/25 bg-indigo-500/10 hover:bg-indigo-500/15 text-indigo-200 px-3 text-[10px] font-semibold">
                                                <i className="fa-solid fa-link mr-1.5"></i>Cambiar destino
                                            </button>
                                        </div>
                                    </article>
                                ))}
                                {clientQrs.length===0 && <div className="p-8 text-center text-sm text-slate-500">Aún no hay tarjetas vinculadas a este cliente.</div>}
                            </div>
                        </section>

                        <section className="grid sm:grid-cols-3 gap-2.5">
                            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-3"><div className="text-[9px] uppercase text-slate-500">1 · Tarjeta física</div><p className="text-[11px] text-slate-300 mt-1">El QR y NFC mantienen siempre la misma identidad.</p></div>
                            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-3"><div className="text-[9px] uppercase text-slate-500">2 · Destino dinámico</div><p className="text-[11px] text-slate-300 mt-1">La URL puede cambiar sin volver a imprimir ni grabar.</p></div>
                            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-3"><div className="text-[9px] uppercase text-slate-500">3 · Seguimiento</div><p className="text-[11px] text-slate-300 mt-1">Las lecturas quedan contabilizadas por tarjeta.</p></div>
                        </section>

                        {editingQr && (
                            <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Cambiar destino">
                                <div className="glass-panel w-full max-w-md rounded-2xl p-4 sm:p-5 border border-slate-700 space-y-4">
                                    <div className="flex items-start justify-between gap-3">
                                        <div><h3 className="font-bold text-white">Cambiar destino</h3><p className="text-[10px] text-slate-500 mt-1">El QR/NFC no cambia; solo se actualiza la URL.</p></div>
                                        <button type="button" aria-label="Cerrar" onClick={()=>setEditingQr(null)} className="w-9 h-9 rounded-lg bg-slate-800 text-slate-400"><i className="fa-solid fa-xmark"></i></button>
                                    </div>
                                    <form onSubmit={(e) => { e.preventDefault(); updateQR(editingQr.id, { dynamicUrl: sanitizeUrl(newUrl) }); setEditingQr(null); }} className="space-y-3">
                                        <label className="block text-[10px] uppercase tracking-wider text-slate-500">Nuevo enlace</label>
                                        <input type="url" required value={newUrl} onChange={e => setNewUrl(e.target.value)} className="w-full glass-input px-3 py-2.5 rounded-xl text-sm font-mono" placeholder="https://..." />
                                        <button type="submit" className="w-full min-h-[44px] bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl">Guardar destino</button>
                                    </form>
                                </div>
                            </div>
                        )}
                    </div>
                );
            };

            const portalLatest=useRef(ClientPortalView);
            portalLatest.current=ClientPortalView;
            const StableClientPortalView=useMemo(()=>function StableClientPortalView(){return portalLatest.current();},[]);
            // Local, approximate Places usage: counts requests made by this browser only.
            const PLACES_USAGE_STORAGE = 'tocaqui_places_usage_v1';
            const currentPlacesMonth = () => new Date().toISOString().slice(0, 7);
            const readPlacesUsage = () => {
                const month = currentPlacesMonth();
                try {
                    const stored = JSON.parse(localStorage.getItem(PLACES_USAGE_STORAGE) || '{}');
                    if (stored.month === month) return { month, requests: Number(stored.requests) || 0, successes: Number(stored.successes) || 0, errors: Number(stored.errors) || 0, selections: Number(stored.selections) || 0 };
                } catch (e) {}
                return { month, requests: 0, successes: 0, errors: 0, selections: 0 };
            };
            const recordPlacesUsage = (type) => {
                try {
                    const next = readPlacesUsage();
                    if (type === 'request') next.requests++;
                    if (type === 'success') next.successes++;
                    if (type === 'error') next.errors++;
                    if (type === 'selection') next.selections++;
                    localStorage.setItem(PLACES_USAGE_STORAGE, JSON.stringify(next));
                    window.dispatchEvent(new Event('tocaqui-places-usage-updated'));
                } catch (e) {}
            };

            // 8. SETTINGS VIEW
            const SettingsView = () => {
                const [pinInput, setPinInput] = useState('');
                const [oldPinInput,setOldPinInput]=useState('');
                const [placesUsage, setPlacesUsage] = useState(readPlacesUsage);
                const [authorizedDevices, setAuthorizedDevices] = useState([]);
                const [currentDeviceId, setCurrentDeviceId] = useState('');
                const [devicesLoading, setDevicesLoading] = useState(false);
                const [deviceActionBusy, setDeviceActionBusy] = useState(false);
                const [pairingInfo, setPairingInfo] = useState(null);
                const [showRevokedDevices, setShowRevokedDevices] = useState(false);
                const [googleCloudBusy, setGoogleCloudBusy] = useState(false);
                const [googleCloudMessage, setGoogleCloudMessage] = useState('');
                const [cloudProjectInput, setCloudProjectInput] = useState(googleCloudConfig.projectId || '');
                const [cloudOAuthInput, setCloudOAuthInput] = useState(googleCloudConfig.oauthClientId || driveConfig.clientId || '');
                useEffect(()=>{
                    if(googleCloudConfig.projectId)setCloudProjectInput(googleCloudConfig.projectId);
                    if(googleCloudConfig.oauthClientId)setCloudOAuthInput(googleCloudConfig.oauthClientId);
                },[googleCloudConfig.projectId,googleCloudConfig.oauthClientId]);
                useEffect(() => {
                    const refresh = () => setPlacesUsage(readPlacesUsage());
                    window.addEventListener('tocaqui-places-usage-updated', refresh);
                    return () => window.removeEventListener('tocaqui-places-usage-updated', refresh);
                }, []);


                const saveSettings = async () => {
 try{
 if(pinInput||oldPinInput){
 if(!/^[0-9]{4}$/.test(pinInput)||!/^[0-9]{4}$/.test(oldPinInput))throw new Error('Ingresa PIN actual y nuevo PIN de cuatro dígitos');
 await workshopApi({action:'changePin',session:workshopSession,currentPin:oldPinInput,newPin:pinInput});
 setMasterPin(pinInput);localStorage.removeItem('nfc_master_pin_v6');setPinInput('');setOldPinInput('');
 showToast('PIN actualizado en Supabase.','success');
 }
 }catch(e){showToast(e.message,'error')}
 };

                const loadAuthorizedDevices = async () => {
                    if (!workshopSession) return;
                    setDevicesLoading(true);
                    try {
                        const result = await workshopApi({ action:'devices', session:workshopSession });
                        setAuthorizedDevices(Array.isArray(result.devices) ? result.devices : []);
                        setCurrentDeviceId(result.currentDeviceId || '');
                    } catch (e) {
                        showToast(e.message || 'No se pudieron cargar los equipos.', 'error');
                    } finally {
                        setDevicesLoading(false);
                    }
                };

                useEffect(() => {
                    if (cloudReady && workshopSession) void loadAuthorizedDevices();
                }, [cloudReady, workshopSession]);

                const generateDevicePairing = async () => {
                    if (deviceActionBusy) return;
                    setDeviceActionBusy(true);
                    try {
                        const result = await workshopApi({ action:'createPairing', session:workshopSession });
                        if (!result.code || !result.pairingUrl) throw new Error('El servidor no devolvió la clave de vinculación.');
                        const qrImage = await generateQRBase64(result.pairingUrl, 360);
                        setPairingInfo({ code:result.code, url:result.pairingUrl, expiresAt:result.expiresAt, qrImage });
                    } catch (e) {
                        showToast(e.message || 'No se pudo generar el acceso.', 'error');
                    } finally {
                        setDeviceActionBusy(false);
                    }
                };

                const revokeAuthorizedDevice = async (deviceId) => {
                    if (deviceActionBusy || deviceId === currentDeviceId) return;
                    setDeviceActionBusy(true);
                    try {
                        await workshopApi({ action:'revokeDevice', session:workshopSession, deviceId });
                        await loadAuthorizedDevices();
                        showToast('Equipo revocado. Sus sesiones quedaron cerradas.', 'success');
                    } catch (e) {
                        showToast(e.message || 'No se pudo revocar el equipo.', 'error');
                    } finally {
                        setDeviceActionBusy(false);
                    }
                };

                const copyDeviceAccess = async (value, label) => {
                    try {
                        await navigator.clipboard.writeText(value);
                        showToast(label + ' copiado.', 'success');
                    } catch {
                        showToast('No se pudo copiar automáticamente.', 'info');
                    }
                };

                const shareDeviceAccess = async () => {
                    if (!pairingInfo?.url) return;
                    const text = 'Acceso temporal TOCAQUI. Abre este enlace para vincular tu navegador. Luego ingresa el PIN de 4 dígitos.';
                    try {
                        if (navigator.share) await navigator.share({ title:'Vincular equipo TOCAQUI', text, url:pairingInfo.url });
                        else await copyDeviceAccess(pairingInfo.url, 'Enlace de vinculación');
                    } catch (e) {
                        if (e?.name !== 'AbortError') showToast('No se pudo compartir el acceso.', 'error');
                    }
                };

                const activeDevices = authorizedDevices.filter(device => !device.revoked_at);
                const revokedDevices = authorizedDevices.filter(device => !!device.revoked_at);
                const visibleDevices = showRevokedDevices ? revokedDevices : activeDevices;

                const saveGoogleCloudBootstrap = async () => {
                    const projectId = cloudProjectInput.trim();
                    const oauthClientId = cloudOAuthInput.trim();
                    if (!projectId || !oauthClientId) {
                        setGoogleCloudMessage('Completa Project ID y OAuth Client ID.');
                        return false;
                    }
                    setGoogleCloudBusy(true);
                    try{
                        await workshopApi({action:'googleCloudConfigSet',session:workshopSession,projectId,oauthClientId});
                        setGoogleCloudConfig(prev => ({ ...prev, projectId, oauthClientId, configured:true }));
                        setGoogleCloudMessage('Configuración central guardada. Este proyecto ya queda disponible en todos tus equipos autorizados.');
                        return true;
                    }catch(e){
                        setGoogleCloudMessage(e.message||'No se pudo guardar la configuración central.');
                        return false;
                    }finally{
                        setGoogleCloudBusy(false);
                    }
                };

                const getGoogleCloudToken = async () => {
                    const projectId = cloudProjectInput.trim() || googleCloudConfig.projectId;
                    const oauthClientId = cloudOAuthInput.trim() || googleCloudConfig.oauthClientId;
                    if (!projectId || !oauthClientId) throw new Error('Guarda Project ID y OAuth Client ID primero.');
                    const cached = window.__tocaquiGoogleCloudToken;
                    if (cached?.accessToken && cached.expiresAt > Date.now() + 60000) return cached.accessToken;
                    if (!window.google?.accounts?.oauth2) throw new Error('Google Identity Services todavía no está disponible. Recarga la página.');
                    const token = await new Promise((resolve,reject)=>{
                        const client = window.google.accounts.oauth2.initTokenClient({
                            client_id: oauthClientId,
                            scope: 'https://www.googleapis.com/auth/cloud-platform',
                            callback: response => {
                                if (response?.error || !response?.access_token) reject(new Error(response?.error_description || response?.error || 'Google no entregó autorización.'));
                                else resolve(response);
                            }
                        });
                        client.requestAccessToken({ prompt:'consent' });
                    });
                    window.__tocaquiGoogleCloudToken = {
                        accessToken: token.access_token,
                        expiresAt: Date.now() + Math.max(300, Number(token.expires_in || 3600)) * 1000
                    };
                    return token.access_token;
                };

                const googleCloudFetch = async (url, token, options={}) => {
                    const response = await fetch(url, {
                        ...options,
                        headers: {
                            ...(options.body ? {'Content-Type':'application/json'} : {}),
                            ...(options.headers || {}),
                            Authorization: 'Bearer ' + token
                        }
                    });
                    const text = await response.text();
                    let data = {};
                    try { data = text ? JSON.parse(text) : {}; } catch { data = { raw:text }; }
                    if (!response.ok) throw new Error(data?.error?.message || data?.message || ('Google Cloud respondió ' + response.status));
                    return data;
                };

                const waitGoogleOperation = async (baseUrl, operationName, token) => {
                    if (!operationName) return {};
                    for (let attempt=0; attempt<30; attempt++) {
                        const result = await googleCloudFetch(baseUrl + '/' + operationName, token);
                        if (result.done) {
                            if (result.error) throw new Error(result.error.message || 'La operación de Google Cloud falló.');
                            return result.response || result;
                        }
                        await new Promise(resolve => setTimeout(resolve, 700));
                    }
                    throw new Error('Google Cloud aún está procesando la operación. Intenta actualizar en unos segundos.');
                };

                const enableGoogleService = async (projectId, service, token) => {
                    const result = await googleCloudFetch(
                        'https://serviceusage.googleapis.com/v1/projects/' + encodeURIComponent(projectId) + '/services/' + encodeURIComponent(service) + ':enable',
                        token,
                        { method:'POST', body:'{}' }
                    );
                    if (result.name) await waitGoogleOperation('https://serviceusage.googleapis.com/v1', result.name, token);
                };

                const refreshGoogleCloudKeys = async () => {
                    if (googleCloudBusy) return;
                    setGoogleCloudBusy(true);
                    setGoogleCloudMessage('Consultando claves de Google Cloud…');
                    try {
                        const projectId = cloudProjectInput.trim() || googleCloudConfig.projectId;
                        const token = await getGoogleCloudToken();
                        const result = await workshopApi({action:'googleCloudListKeys',session:workshopSession,accessToken:token,projectId});
                        setGoogleCloudKeys(Array.isArray(result.keys) ? result.keys : []);
                        setGoogleCloudMessage('Claves sincronizadas con Google Cloud.');
                    } catch (e) {
                        setGoogleCloudMessage(e.message || 'No se pudieron cargar las claves.');
                    } finally {
                        setGoogleCloudBusy(false);
                    }
                };

                const createGoogleCloudKey = async () => {
                    if (googleCloudBusy) return;
                    setGoogleCloudBusy(true);
                    setGoogleCloudMessage('Preparando Google Cloud…');
                    try {
                        const projectId = cloudProjectInput.trim() || googleCloudConfig.projectId;
                        const oauthClientId = cloudOAuthInput.trim() || googleCloudConfig.oauthClientId;
                        if (!projectId || !oauthClientId) throw new Error('Completa y guarda Project ID y OAuth Client ID primero.');
                        const token = await getGoogleCloudToken();
                        setGoogleCloudMessage('Habilitando APIs y creando clave restringida…');
                        const result = await workshopApi({action:'googleCloudCreateKey',session:workshopSession,accessToken:token,projectId});
                        if (!result.configured || !result.keyName) throw new Error('Google no confirmó la nueva clave.');
                        setGoogleCloudKeys(Array.isArray(result.keys) ? result.keys : []);
                        setPlacesBackendStatus({configured:true,loading:false,updatedAt:new Date().toISOString()});
                        setGoogleCloudConfig(prev => ({...prev, projectId, oauthClientId, configured:true, activeKeyName:result.keyName, lastCreatedAt:new Date().toISOString()}));
                        setGoogleCloudMessage('Google Places quedó conectado al backend de TOCAQUI.');
                    } catch (e) {
                        setGoogleCloudMessage(e.message || 'No se pudo crear la clave.');
                        setGoogleCloudBusy(false);
                    }
                };

                const useGoogleCloudKey = async key => {
                    if (googleCloudBusy || !key?.name) return;
                    setGoogleCloudBusy(true);
                    setGoogleCloudMessage('Aplicando clave seleccionada…');
                    try {
                        const token = await getGoogleCloudToken();
                        const result = await workshopApi({action:'googleCloudKeyString',session:workshopSession,accessToken:token,keyName:key.name});
                        if (!result.configured) throw new Error('Google no confirmó la clave.');
                        setPlacesBackendStatus({configured:true,loading:false,updatedAt:new Date().toISOString()});
                        setGoogleCloudConfig(prev => ({...prev, activeKeyName:key.name}));
                        setGoogleCloudMessage('Clave aplicada al backend de TOCAQUI.');
                    } catch (e) {
                        setGoogleCloudMessage(e.message || 'No se pudo aplicar la clave.');
                        setGoogleCloudBusy(false);
                    }
                };


                return (
                    <div className="tq-settings max-w-3xl mx-auto space-y-6">
                        {pairingInfo && (
                            <div className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 no-print">
                                <div className="w-full max-w-lg rounded-3xl border border-cyan-500/30 bg-slate-950 p-5 sm:p-6 shadow-2xl">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex items-start gap-3">
                                            <div className="w-12 h-12 shrink-0 rounded-2xl bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 flex items-center justify-center">
                                                <i className="fa-solid fa-laptop text-xl"></i>
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-bold text-white">Clave de vinculación generada</h3>
                                                <p className="text-xs text-amber-300 mt-1">Un solo uso · vence en 15 minutos · después se requiere el PIN de 4 dígitos.</p>
                                            </div>
                                        </div>
                                        <button type="button" onClick={()=>setPairingInfo(null)} className="w-9 h-9 rounded-xl bg-slate-800 text-slate-300 hover:text-white" aria-label="Cerrar">
                                            <i className="fa-solid fa-xmark"></i>
                                        </button>
                                    </div>

                                    {pairingInfo.qrImage && (
                                        <div className="mt-5 flex flex-col items-center gap-2 rounded-2xl border border-cyan-500/25 bg-white p-4">
                                            <img src={pairingInfo.qrImage} alt="QR para vincular equipo TOCAQUI" className="w-48 h-48 object-contain" />
                                            <div className="text-[11px] font-semibold text-slate-700 text-center">Escanea con Safari u otro teléfono para vincular el equipo</div>
                                        </div>
                                    )}

                                    <div className="mt-3 rounded-2xl border border-slate-700 bg-slate-900 p-4">
                                        <div className="text-[10px] uppercase tracking-[0.18em] text-slate-500 mb-2">Clave temporal</div>
                                        <div className="font-mono text-sm sm:text-base leading-7 text-cyan-200 break-all select-all">{pairingInfo.code}</div>
                                    </div>

                                    <div className="mt-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-3">
                                        <div className="text-[10px] uppercase tracking-[0.18em] text-slate-500 mb-1">Enlace directo recomendado</div>
                                        <div className="font-mono text-[11px] leading-5 text-slate-300 break-all select-all">{pairingInfo.url}</div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-4">
                                        <button type="button" onClick={()=>copyDeviceAccess(pairingInfo.code,'Clave')} className="rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 px-3 py-3 text-xs font-semibold text-white">
                                            <i className="fa-solid fa-copy mr-2 text-cyan-300"></i>Copiar clave
                                        </button>
                                        <button type="button" onClick={()=>copyDeviceAccess(pairingInfo.url,'Enlace')} className="rounded-xl border border-blue-500/30 bg-blue-500/10 hover:bg-blue-500/20 px-3 py-3 text-xs font-semibold text-blue-100">
                                            <i className="fa-solid fa-link mr-2"></i>Copiar enlace
                                        </button>
                                        <button type="button" onClick={shareDeviceAccess} className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 px-3 py-3 text-xs font-semibold text-emerald-100">
                                            <i className="fa-solid fa-share-nodes mr-2"></i>Enviar
                                        </button>
                                    </div>

                                    <p className="text-[11px] text-slate-500 mt-4 text-center">Para Safari u otro navegador, lo más simple es enviar el enlace directo.</p>
                                </div>
                            </div>
                        )}
                        <BackToDashboardButton />

                        <div>
                            <h1 className="text-2xl font-bold text-white tracking-tight">Configuración & APIs Cloud</h1>
                            <p className="text-slate-400 text-sm mt-1">Configura el PIN de 4 dígitos y conectores con Google Cloud APIs.</p>
                        </div>

                        <div className="glass-panel p-6 rounded-2xl space-y-4">
                            <h2 className="text-lg font-bold text-white flex items-center gap-2">
                                <i className="fa-solid fa-lock text-amber-400"></i> PIN Maestro de Activación (4 dígitos)
                            </h2>
                            <div className="studio-pin-fields">
                                <label><span>PIN actual</span><input type="password" aria-label="PIN actual" inputMode="numeric" maxLength="4" value={oldPinInput} onChange={e=>setOldPinInput(e.target.value.replace(/\D/g,''))} placeholder="••••" className="glass-input px-2 py-2 rounded-xl w-full" /></label>
                                <label><span>Nuevo PIN</span><input aria-label="Nuevo PIN"
                                    type="password"
                                    inputMode="numeric"
                                    maxLength="4"
                                    placeholder="••••"
                                    value={pinInput}
                                    onChange={e => setPinInput(e.target.value.replace(/\D/g, ''))}
                                    className="glass-input px-2 py-2 rounded-xl font-mono text-center font-bold tracking-widest w-full"
                                /></label>
                                <button onClick={saveSettings} className="bg-amber-600 hover:bg-amber-500 text-white font-bold px-4 py-2 rounded-xl text-xs">
                                    Guardar PIN
                                </button>
                            </div>
                        </div>

                        <div className="glass-panel p-6 rounded-2xl space-y-4 border border-cyan-500/20">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                <div>
                                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                                        <i className="fa-solid fa-laptop text-cyan-400"></i> Equipos autorizados
                                    </h2>
                                    <p className="text-xs text-slate-400 mt-1">Cada navegador se autoriza por separado. Genera un acceso temporal para Safari, otro computador o un teléfono.</p>
                                </div>
                                <button type="button" disabled={deviceActionBusy} onClick={generateDevicePairing} className="shrink-0 rounded-xl bg-cyan-600 hover:bg-cyan-500 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50">
                                    <i className="fa-solid fa-key mr-2"></i>{deviceActionBusy ? 'Generando…' : 'Generar acceso'}
                                </button>
                            </div>

                            {pairingInfo && (
                                <div className="rounded-2xl border border-cyan-500/30 bg-cyan-500/5 p-4 space-y-3">
                                    <div className="flex items-start gap-3">
                                        <div className="w-10 h-10 shrink-0 rounded-xl bg-cyan-500/10 text-cyan-300 flex items-center justify-center"><i className="fa-solid fa-link"></i></div>
                                        <div className="min-w-0">
                                            <div className="text-sm font-bold text-white">Acceso temporal listo</div>
                                            <div className="text-[11px] text-amber-300 mt-0.5">Un solo uso · vence en 15 minutos · el PIN sigue siendo obligatorio</div>
                                        </div>
                                    </div>
                                    {pairingInfo.qrImage && (
                                        <div className="flex justify-center rounded-xl bg-white p-3">
                                            <img src={pairingInfo.qrImage} alt="QR de acceso temporal" className="w-40 h-40 object-contain" />
                                        </div>
                                    )}
                                    <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
                                        <div className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">Código</div>
                                        <div className="font-mono text-xs text-slate-200 break-all">{pairingInfo.code}</div>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                        <button type="button" onClick={()=>copyDeviceAccess(pairingInfo.code,'Código')} className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 text-xs font-semibold text-slate-200"><i className="fa-solid fa-copy mr-2"></i>Copiar código</button>
                                        <button type="button" onClick={()=>copyDeviceAccess(pairingInfo.url,'Enlace')} className="rounded-xl border border-blue-500/30 bg-blue-500/10 px-3 py-2.5 text-xs font-semibold text-blue-200"><i className="fa-solid fa-link mr-2"></i>Copiar enlace</button>
                                        <button type="button" onClick={shareDeviceAccess} className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5 text-xs font-semibold text-emerald-200"><i className="fa-solid fa-share-nodes mr-2"></i>Enviar</button>
                                    </div>
                                </div>
                            )}

                            <div className="space-y-3">
                                <div className="grid grid-cols-2 gap-2">
                                    <button type="button" onClick={()=>setShowRevokedDevices(false)} className={showRevokedDevices?'rounded-xl border border-slate-800 bg-slate-950/40 p-3 text-left':'rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-left'}>
                                        <div className="text-2xl font-bold text-white">{activeDevices.length}</div>
                                        <div className="text-[11px] text-slate-400 mt-1">Equipos activos</div>
                                    </button>
                                    <button type="button" onClick={()=>setShowRevokedDevices(true)} className={showRevokedDevices?'rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-left':'rounded-xl border border-slate-800 bg-slate-950/40 p-3 text-left'}>
                                        <div className="text-2xl font-bold text-white">{revokedDevices.length}</div>
                                        <div className="text-[11px] text-slate-400 mt-1">Historial revocado</div>
                                    </button>
                                </div>

                                <div className="flex items-center justify-between gap-3">
                                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{showRevokedDevices?'Historial de equipos':'Equipos con acceso'}</span>
                                    <button type="button" onClick={loadAuthorizedDevices} disabled={devicesLoading} className="text-xs text-cyan-300 disabled:opacity-50"><i className="fa-solid fa-rotate mr-1"></i>Actualizar</button>
                                </div>

                                {devicesLoading ? (
                                    <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4 text-xs text-slate-400"><i className="fa-solid fa-spinner fa-spin mr-2"></i>Cargando equipos…</div>
                                ) : visibleDevices.length ? visibleDevices.map(device => {
                                    const current = device.id === currentDeviceId;
                                    const revoked = !!device.revoked_at;
                                    const created = device.created_at ? new Date(device.created_at).toLocaleString('es-CL') : 'Sin registro';
                                    const lastUsed = device.last_used_at ? new Date(device.last_used_at).toLocaleString('es-CL') : 'Aún sin uso';
                                    const revokedAt = device.revoked_at ? new Date(device.revoked_at).toLocaleString('es-CL') : '';
                                    const isPhone = /iphone|ipad|android|mobile/i.test(device.device_label||'');
                                    return (
                                        <div key={device.id} className="rounded-2xl border border-slate-800 bg-slate-950/45 p-3.5">
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <div className={revoked?'w-11 h-11 shrink-0 rounded-xl flex items-center justify-center bg-rose-500/10 text-rose-300':'w-11 h-11 shrink-0 rounded-xl flex items-center justify-center bg-emerald-500/10 text-emerald-300'}>
                                                        <i className={isPhone?'fa-solid fa-mobile-screen-button':'fa-solid fa-laptop'}></i>
                                                    </div>
                                                    <div className="min-w-0">
                                                        <div className="flex flex-wrap items-center gap-1.5">
                                                            <span className="text-sm font-semibold text-white truncate">{device.device_label || 'Equipo TOCAQUI'}</span>
                                                            {current && !revoked && <span className="text-[9px] rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/20 px-2 py-0.5">Este equipo</span>}
                                                            {revoked && <span className="text-[9px] rounded-full bg-rose-500/10 text-rose-300 border border-rose-500/20 px-2 py-0.5">Revocado</span>}
                                                        </div>
                                                        <div className="text-[11px] text-slate-400 mt-1"><i className="fa-regular fa-clock mr-1"></i>Última actividad: {lastUsed}</div>
                                                        <div className="text-[10px] text-slate-600 mt-0.5">Registrado: {created}{revokedAt?' · Revocado: '+revokedAt:''}</div>
                                                    </div>
                                                </div>
                                                {!revoked && !current && <button type="button" disabled={deviceActionBusy} onClick={()=>revokeAuthorizedDevice(device.id)} className="shrink-0 rounded-xl border border-rose-500/25 bg-rose-500/5 hover:bg-rose-500/10 px-3 py-2.5 text-xs font-semibold text-rose-300 disabled:opacity-50"><i className="fa-solid fa-ban mr-1.5"></i>Revocar acceso</button>}
                                            </div>
                                        </div>
                                    );
                                }) : (
                                    <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4 text-xs text-slate-400">{showRevokedDevices?'No hay equipos revocados.':'No hay equipos activos.'}</div>
                                )}
                            </div>
                        </div>

                        <div className="glass-panel p-6 rounded-2xl space-y-4 border border-blue-500/20">
                            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                                <div>
                                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                                        <i className="fa-brands fa-google text-blue-400"></i> Google Places · Conexión central
                                    </h2>
                                    <p className="text-xs text-slate-400 mt-1">Configura Google una sola vez. La credencial queda protegida en backend y todos tus equipos autorizados usan la misma conexión.</p>
                                </div>
                                <span className={placesBackendStatus.configured?'shrink-0 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5 text-[10px] font-bold text-emerald-300':'shrink-0 rounded-full border border-amber-500/25 bg-amber-500/10 px-3 py-1.5 text-[10px] font-bold text-amber-300'}>
                                    <i className={placesBackendStatus.configured?'fa-solid fa-circle-check mr-1':'fa-solid fa-triangle-exclamation mr-1'}></i>{placesBackendStatus.configured?'Conectado al backend':'Pendiente de configurar'}
                                </span>
                            </div>

                            <div className="rounded-2xl border border-slate-800 bg-slate-950/45 p-4 space-y-3">
                                <div className="flex items-center gap-2">
                                    <span className="w-7 h-7 rounded-lg bg-blue-500/10 text-blue-300 flex items-center justify-center text-xs font-bold">1</span>
                                    <div><div className="text-sm font-semibold text-white">Configuración inicial</div><div className="text-[11px] text-slate-500">Se guarda una sola vez en TOCAQUI y se comparte con todos tus equipos autorizados.</div></div>
                                </div>
                                <input type="text" value={cloudProjectInput} onChange={e=>setCloudProjectInput(e.target.value)} placeholder="Google Cloud Project ID" className="w-full glass-input px-3.5 py-2.5 rounded-xl text-xs font-mono"/>
                                <input type="text" value={cloudOAuthInput} onChange={e=>setCloudOAuthInput(e.target.value)} placeholder="OAuth Client ID ...apps.googleusercontent.com" className="w-full glass-input px-3.5 py-2.5 rounded-xl text-xs font-mono"/>
                                <button type="button" onClick={saveGoogleCloudBootstrap} className="w-full rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 py-2.5 text-xs font-semibold text-white">
                                    <i className="fa-solid fa-floppy-disk mr-2"></i>Guardar configuración base
                                </button>
                            </div>

                            <div className="rounded-2xl border border-slate-800 bg-slate-950/45 p-4 space-y-3">
                                <div className="flex items-center gap-2">
                                    <span className="w-7 h-7 rounded-lg bg-cyan-500/10 text-cyan-300 flex items-center justify-center text-xs font-bold">2</span>
                                    <div><div className="text-sm font-semibold text-white">Conectar servicio</div><div className="text-[11px] text-slate-500">Solo esta autorización inicial abre Google; la API key queda guardada de forma privada en el backend.</div></div>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    <button type="button" disabled={googleCloudBusy} onClick={createGoogleCloudKey} className="rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 py-3 px-3 text-xs font-bold text-white">
                                        <i className="fa-solid fa-key mr-2"></i>{googleCloudBusy?'Procesando…':(placesBackendStatus.configured?'Reconectar Google Places':'Conectar Google Places')}
                                    </button>
                                    <button type="button" disabled={googleCloudBusy} onClick={refreshGoogleCloudKeys} className="rounded-xl border border-cyan-500/25 bg-cyan-500/10 hover:bg-cyan-500/15 disabled:opacity-50 py-3 px-3 text-xs font-bold text-cyan-200">
                                        <i className="fa-solid fa-rotate mr-2"></i>Sincronizar claves
                                    </button>
                                </div>
                                {googleCloudMessage&&<div className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-2.5 text-[11px] text-slate-300">{googleCloudBusy&&<i className="fa-solid fa-spinner fa-spin mr-2 text-blue-300"></i>}{googleCloudMessage}</div>}
                            </div>

                            <div className="rounded-2xl border border-slate-800 bg-slate-950/45 p-4 space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                    <div>
                                        <div className="text-sm font-semibold text-white">Administración avanzada</div>
                                        <div className="text-[11px] text-slate-500">{googleCloudKeys.length ? googleCloudKeys.length + ' encontrada(s)' : 'Opcional: sincroniza las credenciales disponibles de tu proyecto Google Cloud.'}</div>
                                    </div>
                                </div>
                                {googleCloudKeys.length>0&&(
                                    <div className="space-y-2 max-h-72 overflow-y-auto">
                                        {googleCloudKeys.map(key=>{
                                            const inUse = googleCloudConfig.activeKeyName===key.name;
                                            return (
                                                <div key={key.name} className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                                    <div className="min-w-0">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <span className="text-sm font-semibold text-white truncate">{key.displayName||'Clave Google Cloud'}</span>
                                                            {inUse&&<span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-[9px] font-bold text-emerald-300">EN USO</span>}
                                                        </div>
                                                        <div className="text-[10px] text-slate-500 mt-1">Creada: {key.createTime?new Date(key.createTime).toLocaleString('es-CL'):'Sin fecha'} · Places API (New) · uso interno TOCAQUI</div>
                                                    </div>
                                                    {!inUse&&<button type="button" disabled={googleCloudBusy} onClick={()=>useGoogleCloudKey(key)} className="shrink-0 rounded-lg border border-blue-500/25 bg-blue-500/10 px-3 py-2 text-xs font-semibold text-blue-200 disabled:opacity-50">Aplicar a TOCAQUI</button>}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            <div className="rounded-2xl border border-emerald-500/15 bg-emerald-500/[0.04] p-4">
                                <div className="flex items-start gap-3">
                                    <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-300 flex items-center justify-center shrink-0"><i className="fa-solid fa-shield-halved"></i></div>
                                    <div><div className="text-sm font-semibold text-white">Credencial protegida en TOCAQUI</div><p className="text-[11px] text-slate-400 mt-1">La API key no se guarda en Safari, PWA ni localStorage. Una vez conectada, web, iPhone y computador consultan Google Places mediante Supabase.</p></div>
                                </div>
                            </div>

                            <p className="text-[10px] leading-4 text-slate-500">Las nuevas claves se crean con restricción de navegador para <span className="font-mono text-slate-400">go.tocaqui.store</span> y restricciones para Maps JavaScript API y Places API. Generar otra clave no reinicia cuotas ni facturación del proyecto.</p>
                        </div>

                        <div className="glass-panel p-6 rounded-2xl space-y-3">
                            <h2 className="text-lg font-bold text-white"><i className="fa-solid fa-chart-simple text-cyan-400 mr-2"></i>Consultas Google Places</h2>
                            <p className="text-xs text-slate-400">Contador local del mes {placesUsage.month}. Solo registra la actividad de este navegador desde que se activó el contador; no representa el consumo total de Google Cloud ni el saldo gratuito restante.</p>
                            <div className="grid grid-cols-2 gap-2">
                                <div className="rounded-xl bg-slate-800/70 p-3"><div className="text-xl font-bold text-cyan-300">{placesUsage.selections}</div><div className="text-xs text-slate-400">Negocios seleccionados</div></div>
                                <div className="rounded-xl bg-slate-800/70 p-3"><div className="text-xl font-bold text-white">{placesUsage.requests}</div><div className="text-xs text-slate-400">Solicitudes automáticas</div></div>
                                <div className="rounded-xl bg-slate-800/70 p-3"><div className="text-xl font-bold text-emerald-300">{placesUsage.successes}</div><div className="text-xs text-slate-400">Correctas</div></div>
                                <div className="rounded-xl bg-slate-800/70 p-3"><div className="text-xl font-bold text-rose-300">{placesUsage.errors}</div><div className="text-xs text-slate-400">Errores</div></div>
                            </div>
                            <p className="text-xs text-amber-200/80">Una búsqueda escrita puede generar varias solicitudes automáticas. Las selecciones se cuentan al elegir un negocio de Google. Google factura según SKU y sesiones; estas cifras no son el saldo oficial.</p>
                        </div>

                        <div className="glass-panel p-6 rounded-2xl space-y-4">
                            <h2 className="text-lg font-bold text-white flex items-center gap-2">
                                <i className="fa-brands fa-google-drive text-emerald-400"></i> Google Drive API v3 (Conector OAuth 2.0)
                            </h2>
                            <div className="space-y-3">
                                <input type="text" placeholder="Google OAuth Client ID" value={driveConfig.clientId} onChange={e => setDriveConfig({...driveConfig, clientId: e.target.value})} className="w-full glass-input px-3.5 py-2.5 rounded-xl text-xs font-mono" />
                                <input type="text" placeholder="Folder ID de Google Drive" value={driveConfig.folderId} onChange={e => setDriveConfig({...driveConfig, folderId: e.target.value})} className="w-full glass-input px-3.5 py-2.5 rounded-xl text-xs font-mono" />
                                <button onClick={() => showToast('Conexión con Google Drive guardada.', 'success')} className="py-2.5 px-4 bg-emerald-600 text-white font-bold rounded-xl text-xs">Conectar con Google Drive</button>
                            </div>
                        </div>
<details className="studio-danger-zone"><summary>Administración avanzada · reinicio de datos</summary><section className="rounded-2xl border border-rose-500/15 bg-rose-500/[0.025] p-3.5 sm:p-4">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                <div className="flex items-start gap-3">
                                    <div className="w-9 h-9 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 flex items-center justify-center shrink-0"><i className="fa-solid fa-rotate-left"></i></div>
                                    <div>
                                        <div className="text-xs font-bold text-rose-200">Reinicio de datos operativos</div>
                                        <p className="text-[10px] text-slate-500 mt-1 max-w-2xl">Selecciona exactamente qué datos eliminar. El PIN, los equipos autorizados y la configuración se conservan.</p>
                                    </div>
                                </div>
                                <button type="button" onClick={()=>{setResetConfirmText('');setResetChoices({cards:false,clients:false,templates:false,events:false,feedback:false});setResetOpen(true)}} className="min-h-[40px] rounded-xl border border-rose-500/25 bg-rose-500/10 hover:bg-rose-500/15 text-rose-200 px-4 text-xs font-semibold shrink-0">
                                    <i className="fa-solid fa-trash-can-arrow-up mr-1.5"></i>Reiniciar datos
                                </button>
                            </div>
                        </section>

                        </details>{resetOpen && (
                            <div className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true">
                                <div className="glass-panel w-full max-w-md rounded-2xl border border-rose-500/25 p-4 sm:p-5 shadow-2xl">
                                    <div className="flex items-start justify-between gap-3">
                                        <div><div className="text-[10px] uppercase tracking-[.16em] text-rose-300 font-bold">Acción irreversible</div><h3 className="text-lg font-bold text-white mt-1">Vaciar datos operativos</h3></div>
                                        <button type="button" onClick={()=>{if(!resetBusy){setResetOpen(false);setResetConfirmText('')}}} className="w-9 h-9 rounded-xl bg-slate-800 text-slate-400"><i className="fa-solid fa-xmark"></i></button>
                                    </div>
                                    <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-3 mt-4 text-xs text-slate-300 space-y-3">
                                        {[{id:'clients',name:'Clientes',desc:'Las tarjetas se conservan y quedan sin cliente asociado.'},{id:'templates',name:'Plantillas e imágenes',desc:'Se quitan las asignaciones de diseño de las tarjetas.'},{id:'cards',name:'Tarjetas y lotes',desc:'También borra sus eventos y comentarios asociados.'},{id:'events',name:'Escaneos y activaciones',desc:'Borra el historial de actividad.'},{id:'feedback',name:'Comentarios privados',desc:'Borra las opiniones registradas.'}].map(item=><label key={item.id} className="flex items-start gap-2"><input type="checkbox" checked={resetChoices[item.id]} onChange={e=>setResetChoices(prev=>({...prev,[item.id]:e.target.checked}))}/><span><strong className="block text-white">{item.name}</strong><span className="text-slate-400">{item.desc}</span></span></label>)}
                                        <p className="text-emerald-300">PIN, equipos autorizados y configuración se conservan.</p>
                                    </div>
                                    <label className="block text-[10px] uppercase tracking-wider text-slate-500 mt-4 mb-1.5">Escribe REINICIAR TOCAQUI</label>
                                    <input id="tocaqui-reset-confirm" name="reset-confirmation" autoComplete="off" value={resetConfirmText} onChange={e=>setResetConfirmText(e.target.value)} className="w-full glass-input px-3 py-2.5 rounded-xl text-sm" placeholder="REINICIAR TOCAQUI"/>
                                    <div className="grid grid-cols-2 gap-2 mt-4">
                                        <button type="button" disabled={resetBusy} onClick={()=>{setResetOpen(false);setResetConfirmText('')}} className="min-h-[42px] rounded-xl border border-slate-700 bg-slate-800 text-slate-300 text-xs font-semibold">Cancelar</button>
                                        <button type="button" disabled={resetBusy||!cloudReady||!templatesReady||!Object.values(resetChoices).some(Boolean)||resetConfirmText!=='REINICIAR TOCAQUI'} onClick={resetTestInventory} className="min-h-[42px] rounded-xl bg-rose-600 text-white text-xs font-semibold disabled:opacity-40">{resetBusy?'Reiniciando…':'Confirmar reinicio'}</button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                );
            };

            // Keep Settings mounted while editing configuration on mobile/PWA.
            const settingsViewLatest=useRef(SettingsView);
            settingsViewLatest.current=SettingsView;
            const StableSettingsView=useMemo(()=>function StableSettingsView(){return settingsViewLatest.current();},[]);

            // MODAL ACTIVATION FLOW WITH SECURITY PIN & GOOGLE PLACES
            const ActivationModal = () => {
                if (!activateModal.open) return null;
                const qr = activateModal.qr;

                const [pinEntered, setPinEntered] = useState('');
                const [pinVerified, setPinVerified] = useState(false);
                const [pinError, setPinError] = useState(false);
                const [activationSaving, setActivationSaving] = useState(false);
                const [deviceCredential,setDeviceCredential]=useState(()=>localStorage.getItem('tocaqui_device_credential_v1')||'');
                const [pairCode,setPairCode]=useState('');
                const [pairError,setPairError]=useState('');
                const [pairBusy,setPairBusy]=useState(false);
                const deviceApi=async payload=>{
                    const response=await fetch('https://nasdgjalsfxnwymqicio.supabase.co/functions/v1/tocaqui-device-activation',{method:'POST',headers:{'Content-Type':'application/json','apikey':'sb_publishable_b2pGQWqC4OtByq_l8r86oA_ZxLWZty3'},body:JSON.stringify(payload)});
                    const result=await response.json();
                    if(!response.ok||!result.ok)throw new Error(result.error||'Solicitud rechazada');
                    return result;
                };
                const pairDevice=async()=>{
                    if(pairBusy)return;
                    setPairBusy(true);setPairError('');
                    try{
                        const result=await deviceApi({action:'pair',code:pairCode.trim().toLowerCase(),label:/iPhone|iPad/i.test(navigator.userAgent)?'iPhone TOCAQUI':'Computador TOCAQUI'});
                        localStorage.setItem('tocaqui_device_credential_v1',result.credential);
                        setDeviceCredential(result.credential);setPairCode('');
                        showToast('Dispositivo vinculado. Usa tu PIN.','success');
                    }catch(e){setPairError(e.message||'No se pudo vincular');}
                    finally{setPairBusy(false);}
                };

                const draftKey='tocaqui_activation_draft_v1:'+qr.id;
                const [draft] = useState(()=>{try{const d=JSON.parse(sessionStorage.getItem(draftKey)||'null');return d && d.expires>Date.now()?d:null;}catch{return null;}});
                const inferType=()=>{if(qr.functionType!=='custom_url')return qr.functionType||'google_review';if(window.TocaquiDestinations.parseTransferUrl(qr.dynamicUrl))return 'transfer';const extra=window.TocaquiDestinations.infer(qr.dynamicUrl);if(extra)return extra;try{const h=new URL(qr.dynamicUrl).hostname.toLowerCase();if(h==='wa.me'||h==='api.whatsapp.com')return 'whatsapp';if(h==='instagram.com'||h==='www.instagram.com')return 'instagram';if(['facebook.com','www.facebook.com','m.facebook.com','fb.com','www.fb.com'].includes(h))return 'facebook';if(['tiktok.com','www.tiktok.com','vm.tiktok.com'].includes(h))return 'tiktok';if(['youtube.com','www.youtube.com','m.youtube.com','youtu.be'].includes(h))return 'youtube';}catch{}return 'custom_url';};
                const [searchQuery, setSearchQuery] = useState('');
                const [selectedPlace, setSelectedPlace] = useState(activateModal.preselectedPlace || (draft ? draft.selectedPlace : (qr.businessName && qr.placeId ? { name: qr.businessName, address: qr.businessAddress || '', placeId: qr.placeId } : null)));
                const [destinationType, setDestinationType] = useState(activateModal.preselectedDestinationType || (window.TocaquiDestinations.parseTransferUrl(qr.dynamicUrl)?'transfer':draft?.destinationType||inferType()));
                const presetType = ['google_review','review_gate'].includes(destinationType)?destinationType:'custom_url';
                const [socialInput, setSocialInput] = useState(()=>(window.TocaquiDestinations.parseWifiUrl(qr.dynamicUrl)||window.TocaquiDestinations.parseTransferUrl(qr.dynamicUrl))?'':(draft?.socialInput ?? (qr.functionType==='custom_url'?qr.dynamicUrl:'') ?? ''));
                const [wifi,setWifi]=useState(()=>({...{ssid:'',password:'',security:'WPA'},...(window.TocaquiDestinations.parseWifiUrl(qr.dynamicUrl)||{}),confirmed:false}));
                const [transfer,setTransfer]=useState(()=>({...{business:qr.businessName||'',holder:'',rut:'',bank:'',accountType:'',account:'',email:''},...(window.TocaquiDestinations.parseTransferUrl(qr.dynamicUrl)||{}),confirmed:false}));
                const [assignedClient, setAssignedClient] = useState(draft?.assignedClient ?? qr.clientId ?? '');
                const [clientPickerOpen,setClientPickerOpen]=useState(false);
                const [clientPickerSearch,setClientPickerSearch]=useState('');
                const selectedActivationClient=clients.find(c=>c.id===assignedClient)||null;
                const activationClientMatches=clients.filter(client=>{
                    const term=clientPickerSearch.trim().toLowerCase();
                    return !term || [client.name,client.company,client.email,client.phone].some(v=>String(v||'').toLowerCase().includes(term));
                }).slice(0,30);
                const storeDraft=()=>{try{sessionStorage.setItem(draftKey,JSON.stringify({destinationType,socialInput:['wifi_guest','transfer'].includes(destinationType)?'':socialInput,assignedClient,selectedPlace,expires:Date.now()+24*60*60*1000}));}catch{}};
                useEffect(()=>{storeDraft();},[destinationType,socialInput,assignedClient,selectedPlace]);
                const computedDestination=destinationType==='transfer'?window.TocaquiDestinations.transferUrl(transfer,transfer.confirmed):destinationType==='wifi_guest'?window.TocaquiDestinations.wifiUrl(wifi.ssid,wifi.password,wifi.security,wifi.confirmed):presetType==='custom_url'?makeSocialDestination(destinationType,socialInput):(selectedPlace?.placeId?'https://search.google.com/local/writereview?placeid='+encodeURIComponent(selectedPlace.placeId):'');

                const [placeSuggestions, setPlaceSuggestions] = useState([]);
                const [placesLoading, setPlacesLoading] = useState(false);
                const [placesError, setPlacesError] = useState('');
                const placesRequestIdRef = useRef(0);
                const [manualPlaceId,setManualPlaceId]=useState((activateModal.preselectedPlace?.placeId)||qr.placeId||'');
                const [manualBusinessName,setManualBusinessName]=useState((activateModal.preselectedPlace?.name)||qr.businessName||'');

                useEffect(() => {
                    const query = searchQuery.trim();
                    if (query.length < 2 || selectedPlace) {
                        setPlaceSuggestions([]);
                        setPlacesLoading(false);
                        return;
                    }
                    if (!placesBackendStatus.configured) {
                        setPlaceSuggestions([]);
                        setPlacesLoading(false);
                        setPlacesError(placesBackendStatus.loading ? '' : 'Google Places todavía no está configurado en TOCAQUI.');
                        return;
                    }
                    const requestId = ++placesRequestIdRef.current;
                    const timer = setTimeout(async () => {
                        setPlacesLoading(true);
                        setPlacesError('');
                        try {
                            recordPlacesUsage('request');
                            const result=await workshopApi({action:'placesAutocomplete',session:workshopSession,input:query});
                            recordPlacesUsage('success');
                            if (requestId !== placesRequestIdRef.current) return;
                            setPlaceSuggestions(Array.isArray(result.suggestions)?result.suggestions:[]);
                        } catch (err) {
                            if (requestId !== placesRequestIdRef.current) return;
                            recordPlacesUsage('error');
                            setPlaceSuggestions([]);
                            setPlacesError(err.message || 'No se pudo consultar Google Places.');
                        } finally {
                            if (requestId === placesRequestIdRef.current) setPlacesLoading(false);
                        }
                    }, 320);
                    return () => clearTimeout(timer);
                }, [searchQuery, selectedPlace, workshopSession, placesBackendStatus.configured, placesBackendStatus.loading]);

                const selectGooglePlace = async (prediction) => {
                    setPlacesLoading(true);
                    setPlacesError('');
                    try {
                        const result=await workshopApi({action:'placesDetails',session:workshopSession,placeId:prediction.placeId});
                        const picked=result.place;
                        if(!picked?.placeId)throw new Error('Google no devolvió el Place ID.');
                        setSelectedPlace(picked);
                        recordPlacesUsage('selection');
                        setManualBusinessName(picked.name||'');
                        setManualPlaceId(picked.placeId||'');
                        setSearchQuery('');
                        setPlaceSuggestions([]);
                    } catch (err) {
                        setPlacesError(err.message || 'No se pudieron cargar los datos del negocio seleccionado.');
                    } finally {
                        setPlacesLoading(false);
                    }
                };
                                const handleConfirmActivation = async () => {
                    if (activationSaving) return;
                    setPinError(false);

                    if (presetType !== 'custom_url' && (!selectedPlace?.placeId || !selectedPlace?.name)) {
                        showToast('Debes seleccionar un negocio real con Place ID', 'error');
                        return;
                    }
                    if (presetType === 'custom_url' && !computedDestination) {
                        showToast('Revisa el número, usuario o enlace de este destino.', 'error');
                        return;
                    }
                    if (!/^\d{4}$/.test(pinEntered)) {
                        setPinError(true);
                        showToast('Ingresa el PIN de activación de 4 dígitos.', 'warning');
                        return;
                    }

                    setActivationSaving(true);
                    try {
                        if(!deviceCredential)throw new Error('Vincula este dispositivo primero.');

                        let finalUrl = computedDestination;
                        if ((presetType === 'google_review' || presetType === 'review_gate') && selectedPlace) {
                            finalUrl = `https://search.google.com/local/writereview?placeid=${selectedPlace.placeId}`;
                        }
                        finalUrl = sanitizeUrl(finalUrl);

                        const existingCard = qrs.find(item => item.id === qr.id) || qr;
                        const now = Date.now();
                        const history = [...(existingCard.history || [])];

                        if (finalUrl && finalUrl !== existingCard.dynamicUrl) {
                            history.push({
                                timestamp: now,
                                type: 'update',
                                description: (destinationType==='transfer'||window.TocaquiDestinations.parseTransferUrl(existingCard.dynamicUrl))?'Datos de transferencia actualizados':(destinationType==='wifi_guest'||window.TocaquiDestinations.parseWifiUrl(existingCard.dynamicUrl))?'Destino Wi-Fi de invitados actualizado':`Cambio de URL: ${existingCard.dynamicUrl || 'vacía'} → ${finalUrl}`
                            });
                        }
                        if (assignedClient && assignedClient !== existingCard.clientId) {
                            const cl = clients.find(c => c.id === assignedClient);
                            history.push({
                                timestamp: now,
                                type: 'assignment',
                                description: `Asignada a cliente: ${cl ? cl.name : assignedClient}`
                            });
                        }
                        history.push({
                            timestamp: now,
                            type: 'activation',
                            description: `Tarjeta activada con función ${presetType}`
                        });

                        const activatedCard = {
                            ...existingCard,
                            status: 'active',
                            clientId: assignedClient,
                            businessName: destinationType==='transfer'?window.TocaquiDestinations.transferData(transfer).business:selectedPlace ? selectedPlace.name : (existingCard.businessName || 'Negocio Asignado'),
                            businessAddress: selectedPlace ? selectedPlace.address : (existingCard.businessAddress || ''),
                            placeId: selectedPlace ? selectedPlace.placeId : (existingCard.placeId || null),
                            functionType: presetType,
                            destinationType,
                            dynamicUrl: finalUrl,
                            updatedAt: now,
                            history
                        };

                        let savedCard;
                        try {
                            const saved=await deviceApi({action:'activate',credential:deviceCredential,pin:pinEntered,card:activatedCard});
                            savedCard=saved.card;
                            if(!savedCard || savedCard.id!==activatedCard.id || savedCard.status!=='active' || savedCard.dynamicUrl!==finalUrl) throw new Error('La tarjeta fue enviada, pero no se confirmó el destino guardado. Revisa su estado antes de reintentar.');
                        } catch(error) {
                            if(/PIN invalid|PIN de activación|bloqueado/i.test(error.message||'')) setPinError(true);
                            if(/device not authorized/i.test(error.message||'')){
                                localStorage.removeItem('tocaqui_device_credential_v1');
                                setDeviceCredential('');
                            }
                            throw error;
                        }
                        setPinVerified(true);

                        setQrs(prev => {
                            const exists = prev.some(item => item.id === savedCard.id);
                            return exists
                                ? prev.map(item => item.id === savedCard.id ? savedCard : item)
                                : [savedCard, ...prev];
                        });

                        const previousCloud = last.current.qrs || [];
                        last.current = {
                            ...last.current,
                            qrs: previousCloud.some(item => item.id === savedCard.id)
                                ? previousCloud.map(item => item.id === savedCard.id ? savedCard : item)
                                : [savedCard, ...previousCloud]
                        };

                        try{sessionStorage.removeItem(draftKey);}catch{}
                        setActivationResult({card:savedCard,destinationType});
                        setActivateModal({ open: false, qr: null });
                    } catch (err) {
                        console.error('Activation error', err);
                        const message = String(err?.message || err || '');
                        if (/PIN de activación requerido/i.test(message)) setPinError(true);
                        showToast('No se pudo activar la tarjeta: ' + message, 'error');
                    } finally {
                        setActivationSaving(false);
                    }
                };

                return (
                    <div className="tq-activation-overlay" role="dialog" aria-modal="true" aria-label={qr.status==='active'?'Editar tarjeta':'Activar tarjeta'}>
                        <div className="tq-activation-sheet">
                            <div className="tq-activation-header">
                                <div className="flex items-center gap-3 min-w-0">
                                    <span className="tq-activation-header-icon" aria-hidden="true"><WorkshopGlyph name="card"/></span>
                                    <div className="min-w-0">
                                        <h3 className="font-bold text-white text-base sm:text-lg">{qr.status==='active'?'Editar tarjeta':'Activar tarjeta'}</h3>
                                        <p className="tq-activation-folio">{cardNumber(qr)} <span className="tq-activation-status">{qr.status==='active'?'Activa':'Por activar'}</span></p>
                                    </div>
                                </div>
                                <button type="button" onClick={() => {try{sessionStorage.removeItem(draftKey);}catch{}setActivateModal({open:false,qr:null});}} className="tq-dialog-close" aria-label="Cerrar">×</button>
                            </div>

                            <div className="tq-activation-scroll">
                                <details className="tq-activation-metadata"><summary><span><small>Lote</small><strong>{qr.batchName||qr.batchId||'Sin lote'}</strong></span><span><small>Diseño</small><strong>{templates.find(t=>t.id===qr.designTemplateId)?.name||'Sin diseño'}</strong></span><span className="tq-metadata-arrow" aria-hidden="true">⌄</span></summary><p>ID de tarjeta: <span>{qr.trackingCode}</span></p></details>
                                <section className="tq-activation-section">
                                    <div className="tq-activation-section-head"><h4>Cliente <span>Opcional</span></h4></div>
                                    <button type="button" onClick={()=>setClientPickerOpen(v=>!v)} className={'tq-activation-client '+(clientPickerOpen?'is-open':'')}>
                                        <span className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-300 flex items-center justify-center shrink-0"><WorkshopGlyph name="user"/></span>
                                        <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-white truncate">{selectedActivationClient?.name||'Sin cliente asignado'}</span><span className="block text-[10px] text-slate-500 truncate">{selectedActivationClient?.company||'Buscar o elegir un cliente'}</span></span>
                                        <WorkshopGlyph name="chevron" size={14}/>
                                    </button>
                                    {clientPickerOpen&&<div className="mt-2 rounded-xl border border-indigo-500/20 bg-slate-950 overflow-hidden">
                                        <div className="sticky top-0 z-[2] bg-slate-950 border-b border-slate-800 p-2">
                                            <div className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3"><i className="fa-solid fa-magnifying-glass text-slate-500 text-[10px]"></i><input autoFocus value={clientPickerSearch} onChange={e=>setClientPickerSearch(e.target.value)} placeholder="Buscar cliente, empresa, teléfono…" className="w-full bg-transparent py-2.5 text-xs text-white outline-none"/></div>
                                        </div>
                                        <div className="max-h-52 overflow-y-auto p-1.5 space-y-1">
                                            <button type="button" onClick={()=>{setAssignedClient('');setClientPickerOpen(false)}} className={'w-full rounded-lg px-3 py-2.5 text-left text-xs '+(!assignedClient?'bg-indigo-500/15 text-white':'text-slate-300 hover:bg-slate-900')}><i className="fa-solid fa-user-slash mr-2 text-slate-500"></i>Sin cliente asignado</button>
                                            {activationClientMatches.map(client=><button type="button" key={client.id} onClick={()=>{setAssignedClient(client.id);setClientPickerOpen(false)}} className={'w-full rounded-lg px-3 py-2.5 text-left flex items-center gap-3 '+(assignedClient===client.id?'bg-indigo-500/15':'hover:bg-slate-900')}>
                                                <span className="w-8 h-8 rounded-lg bg-slate-800 text-indigo-300 flex items-center justify-center shrink-0"><i className="fa-solid fa-user-tie text-xs"></i></span>
                                                <span className="min-w-0"><strong className="block text-xs text-white truncate">{client.name}</strong><span className="block text-[9px] text-slate-500 truncate">{client.company||client.email||client.phone||client.id}</span></span>
                                            </button>)}
                                            {!activationClientMatches.length&&<div className="p-3 text-xs text-slate-500">No hay clientes que coincidan.</div>}
                                        </div>
                                    </div>}
                                </section>

                                <section className="tq-activation-section">
                                    <div className="tq-activation-section-head"><h4>Destino de la tarjeta</h4><p>Elige qué abrirán el QR y el NFC.</p></div>
                                    <div className="tq-activation-destinations">
                                        {[
                                            {id:'whatsapp',icon:'fa-brands fa-whatsapp',name:'WhatsApp'},
                                            {id:'instagram',icon:'fa-brands fa-instagram',name:'Instagram'},
                                            {id:'facebook',icon:'fa-brands fa-facebook',name:'Facebook'},
                                            {id:'tiktok',icon:'fa-brands fa-tiktok',name:'TikTok'},
                                            {id:'youtube',icon:'fa-brands fa-youtube',name:'YouTube'},
                                            {id:'google_review',icon:'fa-brands fa-google',name:'Google Reseñas'},
                                            {id:'review_gate',icon:'fa-solid fa-star-half-stroke',name:'Experiencia + reseña'},
                                            {id:'wifi_guest',icon:'fa-solid fa-wifi',name:'Wi-Fi de invitados'},
                                            {id:'payment',icon:'fa-solid fa-credit-card',name:'Enlace de pago'},
                                            {id:'transfer',icon:'fa-solid fa-credit-card',name:'Transferencia bancaria'},
                                            {id:'custom_url',icon:'fa-solid fa-link',name:'Otro enlace'}
                                        ].filter(option=>option.id!=='transfer'||!!window.TocaquiDestinations.parseTransferUrl(qr.dynamicUrl)).map(option=><button key={option.id} type="button" data-activation-destination={option.id} aria-pressed={destinationType===option.id} onClick={()=>{setDestinationType(option.id);if(option.id!==destinationType){setSocialInput('');setWifi({ssid:'',password:'',security:'WPA',confirmed:false});setTransfer({business:qr.businessName||'',holder:'',rut:'',bank:'',accountType:'',account:'',email:'',confirmed:false});}}} className="tq-activation-destination"><span className="tq-dest-brand" aria-hidden="true">{workshopBrandAssets[option.id]?<img src={workshopBrandAssets[option.id]} alt=""/>:(['wifi_guest','payment','transfer'].includes(option.id)?<i className={option.icon}/>:<WorkshopGlyph name={option.id==='review_gate'?'star':'link'}/>)}</span><span className="tq-dest-label">{option.name}</span><span className="tq-dest-check" aria-hidden="true">{destinationType===option.id?'✓':''}</span></button>)}
                                    </div>
                                    {destinationType==='wifi_guest'&&<WifiFields value={wifi} onChange={setWifi}/>}
                                    {destinationType==='transfer'&&<TransferFields value={transfer} onChange={setTransfer} businessLocked={!!qr.businessName&&qr.status==='active'}/>}
                                    {presetType==='custom_url'&&!['wifi_guest','transfer'].includes(destinationType)&&<div className="space-y-2">
                                        <label className="block text-xs font-semibold text-slate-300" htmlFor="social-destination">{destinationType==='whatsapp'?'Número de WhatsApp':destinationType==='instagram'?'Usuario o enlace de Instagram':destinationType==='tiktok'?'Usuario o enlace de TikTok':destinationType==='facebook'?'Enlace de Facebook':destinationType==='youtube'?'Enlace de YouTube':destinationType==='payment'?'Enlace de cobro Mercado Pago':'Enlace HTTPS'}</label>
                                        <input id="social-destination" type={destinationType==='whatsapp'?'tel':'text'} value={socialInput} onChange={e=>setSocialInput(e.target.value)} className="w-full glass-input px-3 py-3 rounded-xl text-sm" placeholder={destinationType==='whatsapp'?'+56 9 1234 5678':destinationType==='instagram'||destinationType==='tiktok'?'@tunegocio':'https://...'}/>
                                        {socialInput&&<p role="status" className={'text-[11px] '+(computedDestination?'text-emerald-300':'text-rose-300')}>{computedDestination?'Formato correcto · Comprueba que sea la cuenta indicada.':'Revisa el número, usuario o enlace.'}</p>}
                                        {computedDestination&&<p className="break-all text-[10px] text-slate-400">{computedDestination}</p>}
                                        {destinationType==='payment'&&<p className="text-xs">Pega el enlace creado por el comercio en Mercado Pago. TOCAQUI abre el cobro; no procesa ni confirma pagos.</p>}
                                    </div>}
                                    {presetType!=='custom_url'&&(
                                <section className="tq-destination-config">
                                    <div className="tq-activation-section-head"><h4>Negocio</h4><p>Selecciona el negocio para Google Reseñas.</p></div>

                                    {selectedPlace ? (
                                        <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3 flex items-center justify-between gap-3">
                                            <div className="min-w-0">
                                                <div className="text-sm font-semibold text-white truncate">{selectedPlace.name}</div>
                                                <div className="text-[11px] text-slate-400 truncate">{selectedPlace.address||selectedPlace.placeId}</div>
                                            </div>
                                            <button type="button" onClick={()=>{setSelectedPlace(null);setSearchQuery('');}} className="shrink-0 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs text-slate-200">Cambiar</button>
                                        </div>
                                    ) : (
                                        <div>
                                            {<div className="relative">
                                                <span className="tq-field-search-icon"><WorkshopGlyph name="search" size={16}/></span>
                                                <input type="text" placeholder="Buscar negocio en Google..." value={searchQuery} onChange={e=>{setSearchQuery(e.target.value);setSelectedPlace(null);}} className="w-full glass-input pl-9 pr-9 py-3 rounded-xl text-sm"/>
                                                {placesLoading&&<i className="fa-solid fa-spinner fa-spin absolute right-3 top-3.5 text-cyan-400 text-xs"></i>}
                                            </div>}
                                            {placesError&&<p className="text-[11px] text-rose-300 mt-2">{placesError}</p>}
                                            {searchQuery&&placeSuggestions.length>0&&(
                                                <div className="mt-2 overflow-hidden rounded-xl border border-slate-800 bg-slate-950 divide-y divide-slate-800">
                                                    {placeSuggestions.map((prediction,idx)=>(
                                                        <button type="button" key={prediction.placeId||idx} onClick={()=>selectGooglePlace(prediction)} className="w-full px-3 py-3 hover:bg-slate-900 text-left flex items-center justify-between gap-3">
                                                            <span className="min-w-0"><span className="block text-sm font-semibold text-white truncate">{prediction.mainText||prediction.text||'Negocio'}</span><span className="block text-[11px] text-slate-500 truncate">{prediction.secondaryText||''}</span></span>
                                                            <i className="fa-solid fa-chevron-right text-slate-600 text-xs"></i>
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    <details open={!placesBackendStatus.configured} className="mt-3 rounded-xl border border-slate-800 bg-slate-950/40 p-3">
                                        <summary className="cursor-pointer text-xs font-semibold text-slate-300">Ingresar negocio manualmente / Place ID</summary>
                                        <div className="mt-3 space-y-2">
                                            <input type="text" className="w-full glass-input px-3 py-2.5 rounded-xl text-sm" placeholder="Nombre comercial" value={manualBusinessName} onChange={e=>setManualBusinessName(e.target.value)}/>
                                            <input type="text" className="w-full glass-input px-3 py-2.5 rounded-xl text-xs font-mono" placeholder="Place ID (ChIJ...)" value={manualPlaceId} onChange={e=>setManualPlaceId(e.target.value)}/>
                                            <button type="button" onClick={()=>{if(manualPlaceId.trim()&&manualBusinessName.trim())setSelectedPlace({name:manualBusinessName.trim(),address:'',placeId:manualPlaceId.trim()});else showToast('Completa nombre y Place ID.','warning');}} className="w-full rounded-xl bg-slate-800 py-2.5 text-xs font-semibold text-white">Usar estos datos</button>
                                        </div>
                                    </details>
                                </section>

                                )}
<p className="tq-activation-note">Diseño de impresión: {templates.find(t=>t.id===qr.designTemplateId)?.name || 'no identificado en esta tarjeta'}. Comprueba que corresponda al destino antes de imprimir.</p>
                                    
                                    <a href={computedDestination||undefined} target="_blank" rel="noopener noreferrer" onClick={e=>{if(!computedDestination){e.preventDefault();showToast('Completa un destino válido para probarlo.','warning');return;}storeDraft();}} aria-disabled={!computedDestination} className={'block text-center rounded-xl border px-3 py-2.5 text-xs font-bold '+(computedDestination?'border-cyan-500/30 bg-cyan-500/10 text-cyan-200':'border-slate-800 text-slate-500')}><i className="fa-solid fa-arrow-up-right-from-square mr-2"></i>Probar destino</a>
                                    <p className="text-[10px] text-slate-500">Al volver encontrarás el formulario guardado. La apertura en la app depende del teléfono.</p>
                                </section>
                                
                                <section className="tq-activation-section tq-activation-pin">
                                    <div className="tq-activation-section-head"><h4>Confirmar cambios</h4><p>Ingresa el PIN del taller para guardar.</p></div>
                                    {!deviceCredential&&(
                                        <div className="mb-3 rounded-xl border border-blue-500/25 bg-blue-500/10 p-3 space-y-2">
                                            <p className="text-xs text-blue-200 font-semibold">Este navegador todavía no está autorizado.</p>
                                            <input value={pairCode} onChange={e=>setPairCode(e.target.value.trim().toLowerCase())} className="w-full glass-input px-3 py-2.5 rounded-xl text-xs font-mono" placeholder="Código de vinculación"/>
                                            {pairError&&<p className="text-[11px] text-rose-300">{pairError}</p>}
                                            <button type="button" onClick={pairDevice} disabled={pairBusy||!/^[a-f0-9]{64}$/.test(pairCode)} className="w-full rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white disabled:opacity-40">{pairBusy?'Vinculando...':'Autorizar navegador'}</button>
                                        </div>
                                    )}
                                    <input type="password" inputMode="numeric" autoComplete="one-time-code" maxLength="4" value={pinEntered} onChange={e=>{setPinEntered(e.target.value.replace(/\D/g,'').slice(0,4));setPinError(false);setPinVerified(false);}} className={pinError?'w-full glass-input px-3.5 py-3 rounded-xl text-center text-xl font-mono font-bold tracking-[0.5em] border-rose-500/70':'w-full glass-input px-3.5 py-3 rounded-xl text-center text-xl font-mono font-bold tracking-[0.5em]'} placeholder="••••" aria-label="PIN de activación"/>
                                    {pinError&&<p className="text-[11px] text-rose-300 mt-2">PIN inválido, bloqueado o no autorizado.</p>}
                                </section>

                            </div>
                            <div className="tq-activation-footer">
                                <div className="flex items-center justify-between gap-3">
                                    <div className="hidden sm:block min-w-0"><div className="text-[10px] text-slate-500">Destino</div><div className="text-[10px] text-cyan-200 truncate max-w-[280px]">{destinationType==='transfer'?(computedDestination?'Datos bancarios configurados':'Completa los datos bancarios'):computedDestination||'Completa los datos para activar'}</div></div>
                                    <button onClick={handleConfirmActivation} disabled={activationSaving||!computedDestination} className="tq-activation-primary">
                                        {activationSaving?'Activando…':qr.status==='active'?'Guardar cambios':'Activar tarjeta'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            };

            // Keep the activation form mounted through background panel refreshes.
            const activationModalLatest=useRef(ActivationModal);
            activationModalLatest.current=ActivationModal;
            const StableActivationModal=useMemo(()=>function StableActivationModal(){return activationModalLatest.current();},[]);

            // Preview only: does not perform a real scan or change card activation.
            const ScanSimulatorModal = () => {
                const [cameraOn,setCameraOn]=useState(false);
                const [cameraError,setCameraError]=useState('');
                const [starting,setStarting]=useState(false);
                const mode=scanSimModal.mode||'choose';
                const [manualInput,setManualInput]=useState('');
                const [businessQuery,setBusinessQuery]=useState('');
                const [businessSuggestions,setBusinessSuggestions]=useState([]);
                const [businessLoading,setBusinessLoading]=useState(false);
                const [businessError,setBusinessError]=useState('');
                const businessWizardKey='tocaqui_business_assignment_wizard_v1';
                const [businessWizardDraft]=useState(()=>{try{const d=JSON.parse(sessionStorage.getItem(businessWizardKey)||'null');return d&&d.expires>Date.now()?d:null}catch{return null}});
                const [selectedBusiness,setSelectedBusiness]=useState(businessWizardDraft?.selectedBusiness||null);
                const [businessCardSearch,setBusinessCardSearch]=useState(businessWizardDraft?.businessCardSearch||'');
                const [businessBatchFilter,setBusinessBatchFilter]=useState(businessWizardDraft?.businessBatchFilter||'all');
                const [businessDesignFilter,setBusinessDesignFilter]=useState(businessWizardDraft?.businessDesignFilter||'all');
                const [businessCardPage,setBusinessCardPage]=useState(businessWizardDraft?.businessCardPage||1);
                const businessCardPageSize=10;
                const businessRequestIdRef=useRef(0);
                useEffect(()=>{
                    if(!scanSimModal.open||mode!=='business')return;
                    try{sessionStorage.setItem(businessWizardKey,JSON.stringify({
                        selectedBusiness,businessCardSearch,businessBatchFilter,businessDesignFilter,businessCardPage,expires:Date.now()+2*60*60*1000
                    }))}catch{}
                },[scanSimModal.open,mode,selectedBusiness,businessCardSearch,businessBatchFilter,businessDesignFilter,businessCardPage]);
                const videoRef=useRef(null),streamRef=useRef(null),frameRef=useRef(null);

                const stop=()=>{
                    if(frameRef.current)clearTimeout(frameRef.current);
                    frameRef.current=null;
                    if(streamRef.current)streamRef.current.getTracks().forEach(t=>t.stop());
                    streamRef.current=null;
                    setCameraOn(false);
                    setStarting(false);
                };
                const close=()=>{
                    stop();
                    setManualInput('');
                    setCameraError('');
                    setBusinessQuery('');
                    setBusinessSuggestions([]);
                    setBusinessError('');
                    setSelectedBusiness(null);
                    setBusinessCardSearch('');
                    setBusinessBatchFilter('all');
                    setBusinessDesignFilter('all');
                    try{sessionStorage.removeItem(businessWizardKey)}catch{}
                    setScanSimModal({open:false,mode:'choose',code:'',reviewGateStep:'stars',selectedStars:0});
                };
                const openMode=next=>{
                    stop();
                    setCameraError('');
                    setScanSimModal(prev=>({...prev,mode:next,code:''}));
                };
                const cardSearchText=card=>[
                    card.serialNumber,card.trackingCode,card.id,card.batchId,card.batchName,
                    card.businessName,clients.find(c=>c.id===card.clientId)?.name,
                    clients.find(c=>c.id===card.clientId)?.company
                ].filter(Boolean).join(' ').toLowerCase();

                const resolveExactCard=value=>{
                    const raw=String(value||'').trim();
                    if(!raw)return null;
                    const tagMatch=raw.match(/TAG-[A-Z0-9-]+/i)?.[0]?.toUpperCase();
                    const serialMatch=raw.match(/TQ-\d{4,}/i)?.[0]?.toUpperCase();
                    return qrs.find(card=>
                        (tagMatch && [card.trackingCode,card.id].some(v=>String(v||'').toUpperCase()===tagMatch)) ||
                        (serialMatch && String(card.serialNumber||'').toUpperCase()===serialMatch) ||
                        [card.trackingCode,card.id,card.serialNumber].some(v=>String(v||'').toLowerCase()===raw.toLowerCase())
                    )||null;
                };
                const openCard=card=>{
                    if(!card){setCameraError('No encontré esa tarjeta en el inventario TOCAQUI.');return;}
                    stop();
                    setCameraError('');
                    if(card.status!=='active'){
                        setScanSimModal({open:false,mode:'choose',code:'',reviewGateStep:'stars',selectedStars:0});
                        setTimeout(()=>setActivateModal({open:true,qr:card}),0);
                    }else{
                        setScanSimModal(prev=>({...prev,mode:'result',code:card.trackingCode||card.id}));
                    }
                };
                const scanValue=value=>{
                    const card=resolveExactCard(value);
                    if(!card){
                        const hasTocaqui=/TAG-|TQ-/i.test(String(value||''));
                        setCameraError(hasTocaqui?'La tarjeta es TOCAQUI, pero no está en el inventario cargado.':'El código leído no corresponde a una tarjeta TOCAQUI.');
                        return;
                    }
                    openCard(card);
                };

                useEffect(()=>{
                    if(!scanSimModal.open||mode!=='business'||selectedBusiness)return;
                    const query=businessQuery.trim();
                    if(query.length<2){
                        setBusinessSuggestions([]);
                        setBusinessLoading(false);
                        setBusinessError('');
                        return;
                    }
                    if(!placesBackendStatus.configured){
                        setBusinessSuggestions([]);
                        setBusinessLoading(false);
                        setBusinessError(placesBackendStatus.loading?'':'Google Places aún no está conectado en TOCAQUI.');
                        return;
                    }
                    const requestId=++businessRequestIdRef.current;
                    const timer=setTimeout(async()=>{
                        setBusinessLoading(true);
                        setBusinessError('');
                        try{
                            const result=await workshopApi({action:'placesAutocomplete',session:workshopSession,input:query});
                            if(requestId!==businessRequestIdRef.current)return;
                            setBusinessSuggestions(Array.isArray(result.suggestions)?result.suggestions:[]);
                        }catch(e){
                            if(requestId!==businessRequestIdRef.current)return;
                            setBusinessSuggestions([]);
                            setBusinessError(e.message||'No se pudo buscar el negocio.');
                        }finally{
                            if(requestId===businessRequestIdRef.current)setBusinessLoading(false);
                        }
                    },280);
                    return()=>clearTimeout(timer);
                },[scanSimModal.open,mode,businessQuery,selectedBusiness,placesBackendStatus.configured,placesBackendStatus.loading,workshopSession]);

                const chooseBusiness=async prediction=>{
                    setBusinessLoading(true);
                    setBusinessError('');
                    try{
                        const result=await workshopApi({action:'placesDetails',session:workshopSession,placeId:prediction.placeId});
                        if(!result.place?.placeId)throw new Error('Google no devolvió el Place ID.');
                        setSelectedBusiness(result.place);
                        setBusinessQuery('');
                        setBusinessSuggestions([]);
                        setBusinessCardSearch('');
                    }catch(e){
                        setBusinessError(e.message||'No se pudo cargar el negocio seleccionado.');
                    }finally{
                        setBusinessLoading(false);
                    }
                };

                const assignBusinessToCard=card=>{
                    if(!selectedBusiness||!card)return;
                    const business=selectedBusiness;
                    try{sessionStorage.removeItem(businessWizardKey)}catch{}
                    setScanSimModal({open:false,mode:'choose',code:'',reviewGateStep:'stars',selectedStars:0});
                    setTimeout(()=>setActivateModal({
                        open:true,
                        qr:card,
                        preselectedPlace:business,
                        preselectedDestinationType:'google_review'
                    }),0);
                };

                const start=async()=>{
                    if(starting||cameraOn)return;
                    setStarting(true);setCameraError('');
                    if(!window.isSecureContext){setCameraError('El lector necesita HTTPS.');setStarting(false);return;}
                    if(!navigator.mediaDevices?.getUserMedia){setCameraError('Este navegador no permite acceso a la cámara.');setStarting(false);return;}
                    try{
                        let detector=null;
                        if('BarcodeDetector' in window){
                            try{
                                const supported=await BarcodeDetector.getSupportedFormats();
                                if(supported.includes('qr_code')) detector=new BarcodeDetector({formats:['qr_code']});
                            }catch(e){}
                        }
                        const decoder=detector?null:await loadStudioQrDecoder();
                        if(!detector&&!decoder)throw new Error('No hay decodificador QR disponible.');

                        let stream;
                        try{
                            stream=await navigator.mediaDevices.getUserMedia({
                                video:{facingMode:{ideal:'environment'},width:{ideal:1280,max:1920},height:{ideal:720,max:1080}},
                                audio:false
                            });
                        }catch(firstError){
                            if(firstError?.name==='NotAllowedError'||firstError?.name==='SecurityError')throw firstError;
                            stream=await navigator.mediaDevices.getUserMedia({video:true,audio:false});
                        }
                        streamRef.current=stream;
                        const track=stream.getVideoTracks()[0];
                        try{
                            const caps=track?.getCapabilities?.();
                            if(caps?.focusMode?.includes?.('continuous')) await track.applyConstraints({advanced:[{focusMode:'continuous'}]});
                        }catch(e){}

                        const video=videoRef.current;
                        if(!video){stop();return;}
                        video.srcObject=stream;
                        await video.play();
                        setCameraOn(true);setStarting(false);

                        const canvas=document.createElement('canvas');
                        const ctx=canvas.getContext('2d',{willReadFrequently:true});
                        let busy=false,passes=0;
                        const tick=async()=>{
                            if(!streamRef.current)return;
                            if(!busy&&video.readyState>=2&&video.videoWidth){
                                busy=true;
                                try{
                                    if(detector){
                                        const codes=await detector.detect(video);
                                        if(codes?.[0]?.rawValue){scanValue(codes[0].rawValue);return;}
                                    }else if(decoder){
                                        const maxWidth=720;
                                        const scale=Math.min(1,maxWidth/video.videoWidth);
                                        canvas.width=Math.max(320,Math.round(video.videoWidth*scale));
                                        canvas.height=Math.max(240,Math.round(video.videoHeight*scale));
                                        ctx.drawImage(video,0,0,canvas.width,canvas.height);
                                        const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);
                                        passes++;
                                        const found=decoder(pixels.data,pixels.width,pixels.height,{inversionAttempts:passes%5===0?'attemptBoth':'dontInvert'});
                                        if(found?.data){scanValue(found.data);return;}
                                    }
                                }catch(e){}
                                finally{busy=false;}
                            }
                            frameRef.current=setTimeout(tick,detector?70:110);
                        };
                        frameRef.current=setTimeout(tick,40);
                    }catch(e){
                        stop();
                        if(e?.name==='NotAllowedError'||e?.name==='SecurityError')setCameraError('Permite el acceso a la cámara para go.tocaqui.store.');
                        else if(e?.name==='NotFoundError')setCameraError('No se encontró una cámara disponible.');
                        else if(e?.name==='NotReadableError')setCameraError('La cámara está siendo usada por otra aplicación.');
                        else setCameraError(e?.message||'No se pudo iniciar el lector QR.');
                    }
                };

                useEffect(()=>{
                    if(!scanSimModal.open||mode!=='camera'||scanSimModal.code)return;
                    const id=setTimeout(()=>start(),120);
                    return()=>{clearTimeout(id);stop();};
                },[scanSimModal.open,mode,scanSimModal.code]);

                useEffect(()=>()=>stop(),[]);
                useEffect(()=>{
                    setBusinessCardPage(1);
                },[businessCardSearch,businessBatchFilter,businessDesignFilter,selectedBusiness?.placeId]);

                if(!scanSimModal.open)return null;

                const scannedQr=qrs.find(q=>q.trackingCode===scanSimModal.code||q.id===scanSimModal.code);
                const term=manualInput.trim().toLowerCase();
                const manualMatches=term.length<1?[]:qrs.filter(card=>cardSearchText(card).includes(term)).slice(0,8);
                const pendingBusinessCards=qrs.filter(card=>card.status!=='active');
                const businessBatches=[...new Map(pendingBusinessCards.map(card=>[
                    card.batchId||card.batchName||'sin-lote',
                    {id:card.batchId||card.batchName||'sin-lote',label:card.batchName||card.batchId||'Sin lote'}
                ])).values()].sort((a,b)=>a.label.localeCompare(b.label,undefined,{numeric:true}));
                const businessDesigns=[...new Map(pendingBusinessCards.map(card=>{
                    const tpl=templates.find(t=>t.id===card.designTemplateId);
                    const id=card.designTemplateId||'sin-diseno';
                    return [id,{id,label:tpl?.name||'Sin diseño asignado',category:tpl?.category||card.productType||''}];
                })).values()].sort((a,b)=>a.label.localeCompare(b.label,undefined,{numeric:true}));
                const businessCardTerm=businessCardSearch.trim().toLowerCase();
                const availableBusinessCards=pendingBusinessCards
                    .filter(card=>businessBatchFilter==='all'||(card.batchId||card.batchName||'sin-lote')===businessBatchFilter)
                    .filter(card=>businessDesignFilter==='all'||(card.designTemplateId||'sin-diseno')===businessDesignFilter)
                    .filter(card=>{
                        if(!businessCardTerm)return true;
                        const tpl=templates.find(t=>t.id===card.designTemplateId);
                        return (cardSearchText(card)+' '+(tpl?.name||'')+' '+(tpl?.category||'')).includes(businessCardTerm);
                    })
                    .sort((a,b)=>{
                        const batchA=String(a.batchName||a.batchId||'Sin lote');
                        const batchB=String(b.batchName||b.batchId||'Sin lote');
                        const batchCmp=batchA.localeCompare(batchB,undefined,{numeric:true});
                        return batchCmp||String(cardNumber(a)).localeCompare(String(cardNumber(b)),undefined,{numeric:true});
                    });
                const businessCardPageCount=Math.max(1,Math.ceil(availableBusinessCards.length/businessCardPageSize));
                const safeBusinessCardPage=Math.min(businessCardPage,businessCardPageCount);
                const pagedBusinessCards=availableBusinessCards.slice((safeBusinessCardPage-1)*businessCardPageSize,safeBusinessCardPage*businessCardPageSize);
                const businessCardGroups=pagedBusinessCards.reduce((acc,card)=>{
                    const key=card.batchId||card.batchName||'sin-lote';
                    if(!acc[key])acc[key]={label:card.batchName||card.batchId||'Sin lote',cards:[]};
                    acc[key].cards.push(card);
                    return acc;
                },{});

                if(scannedQr?.status==='active'){
                    const owner=clients.find(c=>c.id===scannedQr.clientId);
                    return (
                        <div className="tq-field-quick fixed inset-0 z-[70] bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
                            <div className="w-full max-w-md rounded-3xl border border-emerald-500/25 bg-slate-950 shadow-2xl p-5">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 flex items-center justify-center"><i className="fa-solid fa-circle-check"></i></div>
                                        <div className="min-w-0"><div className="text-[10px] uppercase tracking-[.16em] text-emerald-300 font-bold">Tarjeta activa</div><h3 className="font-bold text-white truncate">{cardNumber(scannedQr)}</h3></div>
                                    </div>
                                    <button type="button" onClick={close} className="w-9 h-9 rounded-xl bg-slate-800 text-slate-300" aria-label="Cerrar"><i className="fa-solid fa-xmark"></i></button>
                                </div>
                                <div className="grid grid-cols-2 gap-2 mt-4 text-xs">
                                    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3"><div className="text-[9px] uppercase text-slate-500">Negocio</div><div className="text-white font-semibold mt-1 truncate">{scannedQr.businessName||'Sin negocio'}</div></div>
                                    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3"><div className="text-[9px] uppercase text-slate-500">Cliente</div><div className="text-white font-semibold mt-1 truncate">{owner?.name||'Sin cliente'}</div></div>
                                    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 col-span-2"><div className="text-[9px] uppercase text-slate-500">Destino</div><div className="text-cyan-200 font-mono text-[10px] mt-1 break-all">{scannedQr.dynamicUrl||'Sin destino'}</div></div>
                                </div>
                                <div className="grid grid-cols-2 gap-2 mt-4">
                                    <button type="button" onClick={()=>{close();setTimeout(()=>setActivateModal({open:true,qr:scannedQr}),0);}} className="rounded-xl bg-blue-600 hover:bg-blue-500 text-white py-3 text-xs font-bold"><i className="fa-solid fa-pen-to-square mr-2"></i>Gestionar</button>
                                    <button type="button" onClick={()=>openMode('choose')} className="rounded-xl bg-slate-800 text-slate-200 py-3 text-xs font-semibold"><i className="fa-solid fa-arrow-rotate-left mr-2"></i>Otra tarjeta</button>
                                </div>
                            </div>
                        </div>
                    );
                }

                if(mode==='business'){
                    return (
                        <div className="tq-field-quick fixed inset-0 z-[70] bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
                            <div className="w-full max-w-2xl max-h-[92dvh] rounded-3xl border border-blue-500/20 bg-slate-950 shadow-2xl overflow-hidden flex flex-col">
                                <div className="shrink-0 flex items-center justify-between px-4 sm:px-5 py-4 border-b border-slate-800">
                                    <div>
                                        <div className="text-[10px] uppercase tracking-[.16em] text-blue-300 font-bold"><i className="fa-solid fa-bolt mr-2"/>Asignación rápida</div>
                                        <h3 className="font-bold text-white text-lg mt-0.5">Conecta una tarjeta</h3>
                                        <p className="text-[11px] text-slate-400 mt-1">Selecciona el negocio, la tarjeta y confirma su destino.</p>
                                    </div>
                                    <button type="button" onClick={close} className="w-9 h-9 rounded-xl bg-slate-800 text-slate-300" aria-label="Cerrar"><i className="fa-solid fa-xmark"></i></button>
                                </div>

                                <div className="shrink-0 grid grid-cols-3 gap-1.5 px-4 sm:px-5 py-3 border-b border-slate-800/70 bg-slate-950/70">
                                    {[['1','Negocio'],['2','Tarjeta'],['3','Activar']].map(([n,label],idx)=>{
                                        const done=idx===0?!!selectedBusiness:false;
                                        const active=idx===0?!selectedBusiness:idx===1?!!selectedBusiness:false;
                                        return <div key={n} className="flex items-center gap-2 min-w-0">
                                            <span className={(done?'bg-emerald-500/15 text-emerald-300 border-emerald-500/25':active?'bg-blue-500/15 text-blue-300 border-blue-500/25':'bg-slate-900 text-slate-500 border-slate-800')+" w-7 h-7 rounded-lg border flex items-center justify-center text-[10px] font-bold shrink-0"}>{done?<i className="fa-solid fa-check"></i>:n}</span>
                                            <span className={active||done?'text-[10px] font-semibold text-slate-200 truncate':'text-[10px] text-slate-600 truncate'}>{label}</span>
                                        </div>;
                                    })}
                                </div>

                                <div className="p-4 sm:p-5 min-h-0 overflow-y-auto">
                                    {!selectedBusiness ? (
                                        <section>
                                            <label className="block text-xs font-semibold text-slate-300 mb-2">Buscar negocio en Google</label>
                                            <div className="relative">
                                                <i className="fa-solid fa-magnifying-glass absolute left-3 top-3.5 text-slate-500 text-xs"></i>
                                                <input autoFocus value={businessQuery} onChange={e=>{setBusinessQuery(e.target.value);setBusinessError('');}} className="w-full glass-input pl-9 pr-9 py-3 rounded-xl text-sm" placeholder="Ej: Café Aurora, Barbería Central…"/>
                                                {businessLoading&&<i className="fa-solid fa-spinner fa-spin absolute right-3 top-3.5 text-blue-300 text-xs"></i>}
                                            </div>
                                            {businessError&&<div className="mt-3 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3 py-2.5 text-xs text-amber-200">{businessError}</div>}
                                            {!businessQuery&&<div className="mt-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-4 text-xs text-slate-400"><i className="fa-solid fa-location-dot text-blue-300 mr-2"></i>Busca el local por su nombre. TOCAQUI guardará el Place ID, nombre y dirección.</div>}
                                            {businessSuggestions.length>0&&<div className="mt-3 overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 divide-y divide-slate-800">
                                                {businessSuggestions.map((prediction,idx)=><button type="button" key={prediction.placeId||idx} onClick={()=>chooseBusiness(prediction)} className="w-full px-3.5 py-3.5 hover:bg-slate-900 text-left flex items-center justify-between gap-3">
                                                    <span className="min-w-0"><span className="block text-sm font-semibold text-white truncate">{prediction.mainText||prediction.text||'Negocio'}</span><span className="block text-[11px] text-slate-500 truncate mt-0.5">{prediction.secondaryText||''}</span></span>
                                                    <i className="fa-solid fa-chevron-right text-slate-600 text-xs"></i>
                                                </button>)}
                                            </div>}
                                            <div className="grid grid-cols-2 gap-2 mt-4">
                                                <button type="button" onClick={()=>openMode('manual')} className="rounded-xl border border-slate-700 bg-slate-900 py-3 text-xs font-semibold text-slate-300"><i className="fa-solid fa-keyboard mr-2"></i>Buscar tarjeta</button>
                                                <button type="button" onClick={()=>openMode('camera')} className="rounded-xl border border-slate-700 bg-slate-900 py-3 text-xs font-semibold text-slate-300"><i className="fa-solid fa-camera mr-2"></i>Escanear QR</button>
                                            </div>
                                        </section>
                                    ) : (
                                        <section className="space-y-3">
                                            <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.07] p-3.5 flex items-center justify-between gap-3">
                                                <div className="min-w-0">
                                                    <div className="text-[9px] uppercase tracking-wider text-emerald-300 font-bold">Negocio seleccionado</div>
                                                    <div className="text-sm font-bold text-white mt-1 truncate">{selectedBusiness.name}</div>
                                                    <div className="text-[11px] text-slate-400 mt-0.5 truncate">{selectedBusiness.address||selectedBusiness.placeId}</div>
                                                </div>
                                                <button type="button" onClick={()=>{setSelectedBusiness(null);setBusinessQuery('');setBusinessSuggestions([]);}} className="shrink-0 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-300">Cambiar</button>
                                            </div>

                                            <div className="flex items-end justify-between gap-3">
                                                <div><div className="text-[10px] uppercase tracking-wider text-blue-300 font-bold">Paso 2</div><h4 className="text-sm font-bold text-white mt-0.5">Selecciona la tarjeta</h4><p className="text-[11px] text-slate-500">Solo aparecen tarjetas disponibles por activar.</p></div>
                                                <span className="rounded-full border border-slate-700 px-2.5 py-1 text-[10px] text-slate-400">{qrs.filter(card=>card.status!=='active').length} disponibles</span>
                                            </div>

                                            <div className="sticky top-0 z-[3] -mx-1 px-1 py-2 bg-slate-950/95 backdrop-blur space-y-2"><div className="grid sm:grid-cols-[1fr_180px_180px] gap-2">
                                                <div className="relative">
                                                    <i className="fa-solid fa-magnifying-glass absolute left-3 top-3.5 text-slate-500 text-xs"></i>
                                                    <input value={businessCardSearch} onChange={e=>setBusinessCardSearch(e.target.value)} className="w-full glass-input pl-9 pr-3 py-3 rounded-xl text-sm" placeholder="Buscar TQ, lote o diseño…"/>
                                                </div>
                                                <TocaquiPicker
                                                    label="Lote"
                                                    value={businessBatchFilter}
                                                    onChange={setBusinessBatchFilter}
                                                    placeholder="Todos los lotes"
                                                    searchPlaceholder="Buscar lote…"
                                                    icon="fa-layer-group"
                                                    tone="blue"
                                                    options={[{value:'all',label:'Todos los lotes',subLabel:pendingBusinessCards.length+' tarjetas disponibles',icon:'fa-layer-group'},...businessBatches.map(batch=>({value:batch.id,label:batch.label,subLabel:'Lote de fabricación',count:pendingBusinessCards.filter(card=>(card.batchId||card.batchName||'sin-lote')===batch.id).length,icon:'fa-boxes-stacked'}))]}
                                                />
                                                <TocaquiPicker
                                                    label="Diseño"
                                                    value={businessDesignFilter}
                                                    onChange={setBusinessDesignFilter}
                                                    placeholder="Todos los diseños"
                                                    searchPlaceholder="Buscar diseño…"
                                                    icon="fa-swatchbook"
                                                    tone="violet"
                                                    options={[{value:'all',label:'Todos los diseños',subLabel:businessDesigns.length+' diseños disponibles',icon:'fa-swatchbook'},...businessDesigns.map(design=>{const tpl=templates.find(t=>t.id===design.id);return {value:design.id,label:design.label,subLabel:design.category||'Plantilla',thumb:tpl?.frontBg,count:pendingBusinessCards.filter(card=>(card.designTemplateId||'sin-diseno')===design.id).length}})]}
                                                />
                                            </div></div>

                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="rounded-full border border-blue-500/20 bg-blue-500/[0.06] px-2.5 py-1 text-[10px] text-blue-200">{availableBusinessCards.length} disponibles · mostrando {pagedBusinessCards.length}</span>
                                                <span className="rounded-full border border-slate-700 px-2.5 py-1 text-[10px] text-slate-400">{businessBatches.length} lotes</span>
                                                <span className="rounded-full border border-slate-700 px-2.5 py-1 text-[10px] text-slate-400">{businessDesigns.length} diseños</span>
                                                {(businessBatchFilter!=='all'||businessDesignFilter!=='all'||businessCardSearch)&&<button type="button" onClick={()=>{setBusinessCardSearch('');setBusinessBatchFilter('all');setBusinessDesignFilter('all');}} className="text-[10px] text-cyan-300 underline">Limpiar filtros</button>}
                                            </div>

                                            {availableBusinessCards.length ? <div className="space-y-3">
                                                {Object.entries(businessCardGroups).map(([groupId,group])=>(
                                                    <section key={groupId} className="rounded-2xl border border-slate-800 bg-slate-950/30 overflow-hidden">
                                                        <div className="sticky top-0 z-[1] flex items-center justify-between gap-3 px-3.5 py-2.5 border-b border-slate-800 bg-slate-900/95 backdrop-blur">
                                                            <div className="min-w-0"><div className="text-[9px] uppercase tracking-wider text-slate-500">Lote</div><div className="text-xs font-bold text-white truncate">{group.label}</div></div>
                                                            <span className="rounded-full border border-slate-700 px-2 py-1 text-[9px] text-slate-400">{group.cards.length} tarjeta{group.cards.length===1?'':'s'}</span>
                                                        </div>
                                                        <div className="divide-y divide-slate-800">
                                                            {group.cards.map(card=>{
                                                                const tpl=templates.find(t=>t.id===card.designTemplateId);
                                                                return <button type="button" key={card.id} onClick={()=>assignBusinessToCard(card)} className="w-full hover:bg-slate-900 px-3.5 py-3 text-left transition-colors">
                                                                    <div className="flex items-center justify-between gap-3">
                                                                        {tpl?.frontBg?<img src={tpl.frontBg} alt="" loading="lazy" decoding="async" className="w-14 h-10 sm:w-16 sm:h-11 rounded-lg object-contain bg-slate-950 border border-slate-700 shrink-0"/>:<span className="w-14 h-10 sm:w-16 sm:h-11 rounded-lg bg-slate-900 border border-slate-800 text-slate-600 flex items-center justify-center shrink-0"><i className="fa-solid fa-image"></i></span>}
                                                                        <div className="min-w-0 flex-1">
                                                                            <div className="flex items-center gap-2 min-w-0"><span className="text-sm font-bold text-white truncate">{cardNumber(card)}</span>{tpl?.category&&<span className="shrink-0 rounded-md bg-slate-800 px-1.5 py-0.5 text-[8px] uppercase text-slate-400">{tpl.category}</span>}</div>
                                                                            <div className="text-[10px] text-slate-500 mt-0.5 truncate">{tpl?.name||'Sin diseño asignado'} · {card.productType||'formato no definido'}</div>
                                                                        </div>
                                                                        <span className="shrink-0 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-200 px-2.5 py-1.5 text-[10px] font-semibold">Elegir</span>
                                                                    </div>
                                                                </button>;
                                                            })}
                                                        </div>
                                                    </section>
                                                ))}
                                            </div> : <div className="rounded-2xl border border-amber-500/20 bg-amber-500/[0.06] p-4 text-xs text-amber-200">No hay tarjetas pendientes que coincidan con los filtros.</div>}
                                            {availableBusinessCards.length>businessCardPageSize&&<div className="sticky bottom-0 z-[3] -mx-1 px-1 pt-2 pb-1 bg-slate-950/95 backdrop-blur flex items-center justify-between gap-2">
                                                <button type="button" disabled={safeBusinessCardPage<=1} onClick={()=>setBusinessCardPage(p=>Math.max(1,p-1))} className="min-h-[38px] px-3 rounded-xl border border-slate-700 text-xs text-slate-300 disabled:opacity-35"><i className="fa-solid fa-chevron-left mr-1.5"></i>Anterior</button>
                                                <span className="text-[10px] text-slate-500">Página {safeBusinessCardPage} de {businessCardPageCount} · 10 por página</span>
                                                <button type="button" disabled={safeBusinessCardPage>=businessCardPageCount} onClick={()=>setBusinessCardPage(p=>Math.min(businessCardPageCount,p+1))} className="min-h-[38px] px-3 rounded-xl border border-slate-700 text-xs text-slate-300 disabled:opacity-35">Siguiente<i className="fa-solid fa-chevron-right ml-1.5"></i></button>
                                            </div>}
                                        </section>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                }

                if(mode==='choose'){
                    return (
                        <div className="tq-field-quick fixed inset-0 z-[70] bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
                            <div className="w-full max-w-lg rounded-3xl border border-slate-700 bg-slate-950 shadow-2xl overflow-hidden">
                                <div className="flex items-center justify-between px-4 sm:px-5 py-4 border-b border-slate-800">
                                    <div><div className="text-[10px] uppercase tracking-[.16em] text-emerald-300 font-bold">Acceso rápido</div><h3 className="font-bold text-white text-lg mt-0.5">Abrir una tarjeta</h3><p className="text-[11px] text-slate-400 mt-1">Escanea una tarjeta o busca por folio.</p></div>
                                    <button type="button" onClick={close} className="w-9 h-9 rounded-xl bg-slate-800 text-slate-300" aria-label="Cerrar"><i className="fa-solid fa-xmark"></i></button>
                                </div>
                                <div className="p-4 sm:p-5 grid gap-2">
                                    <button type="button" onClick={()=>openMode('camera')} className="tq-field-primary"><i className="fa-solid fa-qrcode mr-2" aria-hidden="true"></i>Escanear QR</button>
                                    <button type="button" onClick={()=>openMode('manual')} className="tq-field-secondary"><i className="fa-solid fa-magnifying-glass mr-2" aria-hidden="true"></i>Buscar tarjeta por folio</button>
                                    <button type="button" onClick={()=>openMode('business')} className="tq-field-secondary"><i className="fa-solid fa-location-dot mr-2" aria-hidden="true"></i>Buscar negocio</button>
                                    <button type="button" onClick={()=>{close();setRoleMode('admin');setAdminTab('qrs');}} className="sm:col-span-2 min-h-[44px] rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-semibold">
                                        <i className="fa-solid fa-list-check mr-2 text-cyan-300"></i>Ver todas las tarjetas en Gestión
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                }

                if(mode==='manual'){
                    return (
                        <div className="tq-field-quick fixed inset-0 z-[70] bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
                            <div className="w-full max-w-xl max-h-[88dvh] rounded-3xl border border-blue-500/20 bg-slate-950 shadow-2xl overflow-hidden flex flex-col">
                                <div className="flex items-center justify-between px-4 sm:px-5 py-4 border-b border-slate-800">
                                    <div><h3 className="font-bold text-white">Acceso manual</h3><p className="text-[11px] text-slate-400">Número TQ, TAG, lote, cliente o negocio.</p></div>
                                    <div className="flex gap-2"><button type="button" onClick={()=>openMode('choose')} className="w-9 h-9 rounded-xl bg-slate-800 text-slate-300"><i className="fa-solid fa-arrow-left"></i></button><button type="button" onClick={close} className="w-9 h-9 rounded-xl bg-slate-800 text-slate-300"><i className="fa-solid fa-xmark"></i></button></div>
                                </div>
                                <div className="p-4 sm:p-5 min-h-0 overflow-y-auto">
                                    <div className="relative">
                                        <i className="fa-solid fa-magnifying-glass absolute left-3 top-3.5 text-slate-500 text-xs"></i>
                                        <input autoFocus value={manualInput} onChange={e=>{setManualInput(e.target.value);setCameraError('');}} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();const exact=resolveExactCard(manualInput);if(exact)openCard(exact);}}} className="w-full glass-input pl-9 pr-3 py-3 rounded-xl text-sm" placeholder="Ej: TQ-000123, TAG-…, nombre o lote"/>
                                    </div>
                                    {cameraError&&<div className="mt-3 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3 py-2.5 text-xs text-amber-200">{cameraError}</div>}
                                    {!term&&<div className="mt-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-4 text-xs text-slate-400"><i className="fa-solid fa-circle-info text-blue-300 mr-2"></i>Escribe cualquier dato de la tarjeta. No necesitas escanearla.</div>}
                                    {term&&manualMatches.length===0&&<div className="mt-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-4 text-xs text-slate-400">No hay coincidencias. Revisa el número o abre Gestión de Tarjetas.</div>}
                                    {manualMatches.length>0&&<div className="mt-3 space-y-2">
                                        {manualMatches.map(card=>{
                                            const owner=clients.find(c=>c.id===card.clientId);
                                            return <button type="button" key={card.id} onClick={()=>openCard(card)} className="w-full rounded-xl border border-slate-800 bg-slate-900/60 hover:border-blue-500/30 hover:bg-slate-900 px-3 py-3 text-left">
                                                <div className="flex items-center justify-between gap-3">
                                                    <div className="min-w-0"><div className="text-sm font-bold text-white truncate">{cardNumber(card)}</div><div className="text-[10px] text-slate-500 truncate mt-0.5">{card.batchName||card.batchId||'Sin lote'}{owner?' · '+owner.name:''}{card.businessName?' · '+card.businessName:''}</div></div>
                                                    <span className={card.status==='active'?'shrink-0 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 text-[9px] font-bold text-emerald-300':'shrink-0 rounded-full border border-amber-500/20 bg-amber-500/10 px-2 py-1 text-[9px] font-bold text-amber-300'}>{card.status==='active'?'ACTIVA':'POR ACTIVAR'}</span>
                                                </div>
                                            </button>;
                                        })}
                                    </div>}
                                </div>
                            </div>
                        </div>
                    );
                }

                return (
                    <div className="tq-field-quick tq-field-camera fixed inset-0 z-[70] bg-black/90 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
                        <div className="w-full max-w-xl rounded-3xl border border-slate-700 bg-slate-950 shadow-2xl overflow-hidden">
                            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
                                <div><h3 className="font-bold text-white">Escanear QR TOCAQUI</h3><p className="text-[11px] text-slate-400">La cámara se activa únicamente en esta pantalla.</p></div>
                                <div className="flex gap-2"><button type="button" onClick={()=>openMode('choose')} className="w-9 h-9 rounded-xl bg-slate-800 text-slate-300"><i className="fa-solid fa-arrow-left"></i></button><button type="button" onClick={close} className="w-9 h-9 rounded-xl bg-slate-800 text-slate-300"><i className="fa-solid fa-xmark"></i></button></div>
                            </div>
                            <div className="p-3 sm:p-4">
                                <div className="relative overflow-hidden rounded-2xl bg-black border border-slate-800 aspect-[4/3]">
                                    <video ref={videoRef} playsInline muted autoPlay className="absolute inset-0 w-full h-full object-cover"></video>
                                    <div className="absolute inset-[8%] rounded-3xl border-2 border-cyan-400/90 shadow-[0_0_0_999px_rgba(2,6,23,.16)] pointer-events-none">
                                        <span className="absolute -top-0.5 -left-0.5 w-9 h-9 border-t-4 border-l-4 border-cyan-300 rounded-tl-2xl"></span>
                                        <span className="absolute -top-0.5 -right-0.5 w-9 h-9 border-t-4 border-r-4 border-cyan-300 rounded-tr-2xl"></span>
                                        <span className="absolute -bottom-0.5 -left-0.5 w-9 h-9 border-b-4 border-l-4 border-cyan-300 rounded-bl-2xl"></span>
                                        <span className="absolute -bottom-0.5 -right-0.5 w-9 h-9 border-b-4 border-r-4 border-cyan-300 rounded-br-2xl"></span>
                                    </div>
                                    {starting&&<div className="absolute inset-0 flex items-center justify-center bg-black/45 text-white text-sm"><i className="fa-solid fa-spinner fa-spin mr-2"></i>Iniciando cámara…</div>}
                                    {cameraOn&&<div className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/65 border border-white/15 px-3 py-1.5 text-[11px] text-white">Acerca el QR hasta llenar el recuadro</div>}
                                </div>
                                {cameraError&&<div role="alert" className="mt-3 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3 py-2.5 text-xs text-amber-200">{cameraError}</div>}
                                {!cameraOn&&!starting&&<button type="button" onClick={start} className="mt-3 w-full rounded-xl bg-blue-600 hover:bg-blue-500 py-3 text-sm font-bold text-white"><i className="fa-solid fa-camera mr-2"></i>Activar cámara</button>}
                                <button type="button" onClick={()=>openMode('manual')} className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-900 py-3 text-xs font-semibold text-slate-300"><i className="fa-solid fa-keyboard mr-2"></i>Ingresar tarjeta manualmente</button>
                            </div>
                        </div>
                    </div>
                );
            };

            // Keep card/business assignment mounted through background refreshes.
            const scanSimulatorLatest=useRef(ScanSimulatorModal);
            scanSimulatorLatest.current=ScanSimulatorModal;
            const StableScanSimulatorModal=useMemo(()=>function StableScanSimulatorModal(){return scanSimulatorLatest.current();},[]);

            const ConfirmModal = () => {
                if (!confirmModal.open) return null;
                return (
                    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                        <div className="glass-panel w-full max-w-sm rounded-2xl p-6 border border-slate-700">
                            <h3 className="font-bold text-lg text-white mb-2">{confirmModal.title}</h3>
                            <p className="text-xs text-slate-300 mb-5">{confirmModal.message}</p>
                            <div className="flex gap-3">
                                <button onClick={() => setConfirmModal({ open: false, title: '', message: '', onConfirm: null })} className="flex-1 py-2.5 bg-slate-800 text-slate-300 text-xs font-semibold rounded-xl">Cancelar</button>
                                <button onClick={confirmModal.onConfirm} className="flex-1 py-2.5 bg-red-600 text-white text-xs font-bold rounded-xl">Confirmar</button>
                            </div>
                        </div>
                    </div>
                );
            };

            return (
                <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
                    {cloudReady && <TopHeader />}
                    {!cloudReady && (
                      <main className="workshop-entry no-print" aria-label="Ingreso al taller">
                        <div className="workshop-entry-inner">
                          <div className="workshop-entry-brand"><img src="/branding-v3/studio-logo.svg" alt="TOCAQUI" /><span>TALLER · NFC &amp; QR</span></div>
                          {(resumeChecking || workshopSession) ? <section className="workshop-entry-card" role="status" aria-live="polite">
                            <h1>Preparando tu taller</h1>
                            {cloudError ? <><p>{cloudError}</p><button className="workshop-entry-primary" type="button" onClick={()=>setLoadRetry(v=>v+1)}>Reintentar</button></> : <p><i className="fa-solid fa-spinner fa-spin mr-2" aria-hidden="true"></i>Conectando con tu cuenta…</p>}
                          </section> : <form onSubmit={signInAdmin} className="workshop-entry-card">
                            <div className="workshop-entry-kicker"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg> Acceso privado</div>
                            <h1>Bienvenido a tu taller</h1>
                            <p className="workshop-entry-subtitle">Gestiona tus tarjetas, diseños y negocios desde un solo lugar.</p>
                            <label htmlFor="workshop-login-email">Correo electrónico</label>
                            <input id="workshop-login-email" type="email" autoComplete="username" inputMode="email" autoCapitalize="none" spellCheck={false} required value={loginEmail} onChange={e=>setLoginEmail(e.target.value)} placeholder="Tu correo" disabled={loginBusy||pairingBusyLogin}/>
                            <label htmlFor="workshop-login-password">Contraseña</label>
                            <div className="workshop-entry-password">
                              <input id="workshop-login-password" type={showLoginPassword?'text':'password'} autoComplete="current-password" required value={loginPassword} onChange={e=>setLoginPassword(e.target.value)} placeholder="Tu contraseña" disabled={loginBusy||pairingBusyLogin}/>
                              <button className="workshop-entry-eye" type="button" onClick={()=>setShowLoginPassword(v=>!v)} aria-label={showLoginPassword?'Ocultar contraseña':'Mostrar contraseña'} aria-pressed={showLoginPassword}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>{showLoginPassword&&<path d="m3 3 18 18"/>}</svg></button>
                            </div>
                            {cloudError && <p role="alert" className="workshop-entry-error">{cloudError}</p>}
                            <button type="submit" className="workshop-entry-primary" disabled={loginBusy||pairingBusyLogin}>{loginBusy?'Ingresando…':'Entrar al taller'} {loginBusy?<span className="workshop-entry-spinner" aria-hidden="true"/>:<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>}</button>
                            {pairCodeLogin && /^[a-f0-9]{64}$/.test(pairCodeLogin.trim().toLowerCase()) && <div className="workshop-entry-legacy">
                              <button type="button" disabled={pairingBusyLogin||loginBusy} onClick={pairWorkshopDevice}>{pairingBusyLogin?'Abriendo enlace…':'Continuar con el enlace de acceso'}</button>
                            </div>}
                          </form>}
                          <p className="workshop-entry-footer"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/></svg> Tu espacio de trabajo seguro</p>
                        </div>
                      </main>
                    )}
                    <div className={"flex-1 flex overflow-hidden "+(!cloudReady?"hidden":"")}>
                        {roleMode === 'admin' ? (
                            <>
                                <AdminSidebar />
                                <main className="tocaqui-app-main flex-1 min-w-0 overflow-y-auto p-4 sm:p-6 lg:p-8 no-print">
                                    <div className="studio-module max-w-7xl mx-auto" data-studio-module={adminTab}>
                                        {adminTab === 'dashboard' && <StableDashboardView />}
                                        {templatesRefreshing&&templatesReady&&['batch','templates','print'].includes(adminTab)&&<div role="status" className="mb-3 rounded-xl border border-cyan-500/15 bg-cyan-500/[0.05] px-3 py-2 text-[10px] text-cyan-200 flex items-center gap-2"><i className="fa-solid fa-arrows-rotate fa-spin"></i>Sincronizando plantillas en segundo plano…</div>}
                                        {!templatesReady&&['batch','templates','print'].includes(adminTab)?<div role="status" className="space-y-3">
                                            {templateError?<div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.06] p-4 text-xs text-amber-200">No se pudieron cargar las plantillas. <button type="button" className="underline font-semibold" onClick={()=>setTemplateRetry(v=>v+1)}>Reintentar</button></div>:<>
                                                <div className="flex items-center gap-2 text-xs text-slate-400"><i className="fa-solid fa-spinner fa-spin text-cyan-300"></i>Cargando biblioteca TOCAQUI…</div>
                                                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">{Array.from({length:6}).map((_,i)=><div key={i} className="rounded-2xl border border-slate-800 bg-slate-900/50 p-3 animate-pulse"><div className="h-24 rounded-xl bg-slate-800"></div><div className="h-3 w-2/3 bg-slate-800 rounded mt-3"></div><div className="h-2 w-1/2 bg-slate-800 rounded mt-2"></div></div>)}</div>
                                            </>}
                                        </div>:null}
                                        {templatesReady && adminTab === 'batch' && <StableBatchView />}
                                        {adminTab === 'qrs' && <StableQRManagementView />}
                                        {(adminTab === 'clients' || adminTab === 'client-detail') && <StableClientView />}
                                        {templatesReady && adminTab === 'templates' && TemplatesView()}
                                        {templatesReady && adminTab === 'print' && <StablePrintView />}
                                        {adminTab === 'identidades' && <div className="studio-identity-container"><BackToDashboardButton label="Volver al taller"/><iframe title="Identidades profesionales TOCAQUI" src="/identidades/" className="studio-identity-frame" loading="lazy" referrerPolicy="same-origin" /></div>}
                                        {adminTab === 'settings' && <StableSettingsView />}
                                    </div>
                                </main>
<nav className="tq-mobile-nav no-print" aria-label="Accesos rápidos">{[['dashboard','Inicio','fa-chart-pie'],['batch','Lotes','fa-layer-group'],['qrs','Tarjetas','fa-credit-card'],['templates','Diseños','fa-swatchbook'],['more','Más','fa-bars']].map(([id,label,icon])=><button key={id} type="button" aria-current={adminTab===id?'page':undefined} onClick={()=>{if(id==='more'){setMobileSidebarOpen(true);}else{setAdminTab(id);setMobileSidebarOpen(false);}}}><StudioLineIcon icon={icon} size={20}/><span>{label}</span></button>)}</nav>
                            </>
                        ) : (
                            <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 no-print">
                                <StableClientPortalView />
                            </main>
                        )}
                    </div>

                    {formatDialog&&<CustomFormatDialog records={customFormats} ready={customFormatsReady} retry={()=>setTemplateRetry(x=>x+1)} save={saveCustomFormat} onClose={()=>setFormatDialog(null)} onChoose={id=>{formatDialog.onChoose?.(id);setFormatDialog(null)}}/>}
                    {individualQr && (
                        <div className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 no-print" role="dialog" aria-modal="true" aria-label={'QR de ' + individualQr.trackingCode} onClick={() => setIndividualQr(null)}>
                            <div className="w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain rounded-2xl border border-slate-700 bg-slate-900 p-4 sm:p-5 shadow-2xl space-y-3" style={{WebkitOverflowScrolling:'touch'}} onClick={e => e.stopPropagation()}>
                                <div className="flex justify-between items-start gap-3">
                                    <div>
                                        <h2 className="font-bold text-white text-lg">QR de {individualQr.trackingCode}</h2>
                                        <p className="text-xs text-slate-400 mt-1">{individualQr.businessName || 'Tarjeta sin negocio asignado'}</p>
                                    </div>
                                    <button type="button" aria-label="Cerrar QR" onClick={() => setIndividualQr(null)} className="p-2 text-slate-400 hover:text-white"><i className="fa-solid fa-xmark"></i></button>
                                </div>
                                {individualQrProtectedId===individualQr.id ? <>
                                <div className="bg-white rounded-xl p-3 mx-auto w-full max-w-[250px] aspect-square flex items-center justify-center">
                                    {individualQrImage ? <img src={individualQrImage} alt={'Código QR de '+individualQr.trackingCode} className="w-full h-full object-contain" /> : <span className="text-slate-700 text-sm">Generando QR...</span>}
                                </div>
                                <div className="flex items-center justify-between text-xs">
                                    <span className={individualQr.status === 'active' ? 'text-emerald-400' : 'text-amber-400'}>{individualQr.status === 'active' ? 'Tarjeta activa' : 'Pendiente de activación'}</span>
                                    <span className="font-mono text-slate-400">{individualQr.trackingCode}</span>
                                </div>
                                <dl className="grid grid-cols-2 gap-2 premium-panel text-xs break-words">
                                    {[
                                        ['Número de serie',cardNumber(individualQr)],
                                        ['Lote',individualQr.batchName||individualQr.batchId||'Sin lote'],
                                        ['Cliente',clients.find(client=>client.id===individualQr.clientId)?.name||'Sin asignar'],
                                        ['Plantilla',templates.find(tpl=>tpl.id===individualQr.designTemplateId)?.name||individualQr.designTemplateName||'Sin asignar'],
                                        ['Escaneos',serverAnalytics.scans===null?'—':getCardScans(individualQr)],
                                        ['Destino',individualQr.dynamicUrl||'Sin configurar']
                                    ].map(([label,value])=><div key={label} className="min-w-0"><dt className="text-slate-400">{label}</dt><dd>{value}</dd></div>)}
                                </dl>
                                <details className="premium-panel text-xs">
                                    <summary className="cursor-pointer font-semibold">Historial de la tarjeta</summary>
                                    {Array.isArray(individualQr.history)&&individualQr.history.length ?
                                        <ul className="tq-card-history-list">
                                            {individualQr.history.slice().reverse().map((event,index)=>{const info=activityInfo(event);return <li key={index}><details><summary><span>{info.title}</span>{Number.isFinite(event?.timestamp)&&<time>{activityDate(event.timestamp)}</time>}</summary>{info.urlChange?<dl className="tq-change-detail"><div><dt>Destino anterior</dt><dd>{info.urlChange[1]}</dd></div><div><dt>Destino nuevo</dt><dd>{info.urlChange[2]}</dd></div></dl>:<p className="tq-full-detail">{info.description}</p>}</details></li>})}
                                        </ul> : <p className="mt-2 text-slate-400">Sin eventos en el historial.</p>}
                                </details>
                                <div className="grid grid-cols-2 gap-2">
                                    <button type="button" onClick={downloadIndividualQr} disabled={!individualQrImage} className="rounded-xl bg-blue-600 text-white font-semibold text-sm py-3 disabled:opacity-50"><i className="fa-solid fa-download mr-2"></i>Descargar PNG</button>
                                    <button type="button" onClick={shareIndividualQr} disabled={!individualQrImage} className="rounded-xl bg-slate-700 text-white font-semibold text-sm py-3 disabled:opacity-50"><i className="fa-solid fa-share-nodes mr-2"></i>Compartir</button>
                                </div>
                                <div className="rounded-xl border border-slate-700 bg-slate-950/60 p-3 space-y-2">
                                    <div className="flex items-center gap-2 text-slate-200 text-sm font-semibold"><i className="fa-brands fa-nfc-symbol text-cyan-400"></i> Enlace NFC de esta tarjeta</div>
                                    <p className="text-[11px] text-slate-400">Este enlace lleva a la misma tarjeta que el QR y permite actualizar su destino.</p>
                                    <div className="flex gap-2 items-center">
                                        <input aria-label="URL para grabar en NFC" readOnly value={getNfcTagUrl(individualQr.trackingCode)} onFocus={e=>e.target.select()} className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-900 text-slate-200 text-xs font-mono p-2.5" />
                                        <button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(getNfcTagUrl(individualQr.trackingCode));showToast('Enlace NFC copiado.','success');}catch{showToast('Mantén pulsado el enlace para copiarlo.','info');}}} className="shrink-0 bg-blue-600 text-white text-xs font-semibold rounded-lg px-3 py-2.5"><i className="fa-solid fa-copy mr-1"></i>Copiar</button>
                                    </div>
                                    <details className="text-xs text-slate-300">
                                        <summary className="cursor-pointer text-cyan-300 font-semibold py-1">Cómo grabar el NFC</summary>
                                        <p className="mt-2 text-slate-400">iPhone: abre NFC Tools → Escribir → Añadir registro → URL/URI. Pega este enlace, pulsa Escribir y acerca el chip NFC al teléfono.</p>
                                        <p className="mt-2 text-slate-400">Android compatible: utiliza el botón NFC de Gestión de Tarjetas o NFC Tools.</p>
                                        <p className="mt-2 text-amber-300">Verifica el identificador impreso antes de grabar. Cada tarjeta del lote tiene un enlace distinto.</p>
                                    </details>
                                </div>
                                <a href={getBaseTagUrl(individualQr.trackingCode)} target="_blank" rel="noopener noreferrer" className="block text-center text-cyan-300 border border-cyan-500/30 rounded-xl py-2.5 text-sm font-semibold">Probar enlace QR <i className="fa-solid fa-arrow-up-right-from-square ml-1"></i></a>
                                <p className="text-[11px] text-slate-400 text-center">Este QR conserva su identificador dinámico. El destino se administra desde Configurar.</p>
                                </> : <p className="text-sm text-slate-400" role="status">{individualQrProtectionError?'No se pudo preparar el QR. Cierra y vuelve a abrirlo para reintentar.':'Preparando QR de forma segura…'}</p>}
                            </div>
                        </div>
                    )}
                    {personalClaimCard&&<PersonalClaimDialog key={personalClaimCard.id} card={personalClaimCard} session={workshopSession} onClose={()=>setPersonalClaimCard(null)}/>}
                    {activateModal.open && <StableActivationModal key={activateModal.qr?.id} />}
                    {activationResult && <div className="tq-field-quick tq-field-result fixed inset-0 z-[90] bg-black/80 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Tarjeta activada"><div className="w-full max-w-sm rounded-3xl border border-emerald-500/25 bg-slate-950 p-5 space-y-4 shadow-2xl"><div className="flex items-center gap-3"><span className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-300 flex items-center justify-center"><i className="fa-solid fa-check"></i></span><div><h2 className="font-bold text-white">Tarjeta guardada y activa</h2><p className="text-[11px] text-slate-400 font-mono break-all">{activationResult.card.trackingCode}</p></div></div><p className="text-xs text-slate-300 break-all">Destino guardado: {activationResult.card.dynamicUrl}</p><a href={getBaseTagUrl(activationResult.card.trackingCode)} target="_blank" rel="noopener noreferrer" className="block text-center rounded-xl bg-blue-600 py-3 text-sm font-bold text-white">Probar QR activado</a><p className="text-[10px] text-slate-500">Abre el enlace dinámico de la tarjeta y registra una lectura.</p><button type="button" onClick={()=>setActivationResult(null)} className="w-full rounded-xl border border-slate-700 py-3 text-sm text-slate-200">Volver a tarjetas</button></div></div>}
                    <StableScanSimulatorModal />
                    <ConfirmModal />

                    {toast.show && (
                        <div className={'fixed left-1/2 -translate-x-1/2 bottom-6 z-[120] w-[calc(100%-24px)] max-w-md border px-4 py-4 rounded-2xl shadow-2xl flex items-center gap-3 backdrop-blur-xl '+(toast.type==='error'?'bg-rose-950/95 border-rose-500/40':toast.type==='success'?'bg-emerald-950/95 border-emerald-500/40':'bg-slate-950/95 border-slate-600')}>
                            <i className={'fa-solid text-xl '+(toast.type==='error'?'fa-circle-exclamation text-rose-300':toast.type==='success'?'fa-circle-check text-emerald-300':'fa-circle-info text-cyan-300')}></i>
                            <span className="text-[13px] leading-5 font-bold text-white">{toast.msg}</span>
                        </div>
                    )}
                </div>
            );
        };

        if (!window.supabase || typeof window.supabase.createClient !== 'function') {
          throw new Error('No se cargo Supabase JS. Comprueba la conexion a la biblioteca externa.');
        }
        class TocaquiErrorBoundary extends React.Component {
          constructor(props) { super(props); this.state={error:null}; }
          static getDerivedStateFromError(error) { return {error}; }
          componentDidCatch(error, info) { console.error('TOCAQUI runtime', error, info); }
          render() { return this.state.error
            ? <div style={{padding:24,color:'white',fontFamily:'system-ui'}}><h2>Error de interfaz TOCAQUI</h2><p>{String(this.state.error.message || this.state.error)}</p><p>Los datos locales no se han eliminado.</p></div>
            : this.props.children; }
        }
        const root = ReactDOM.createRoot(document.getElementById('root'));
        const cloud=window.supabase.createClient('https://nasdgjalsfxnwymqicio.supabase.co','sb_publishable_b2pGQWqC4OtByq_l8r86oA_ZxLWZty3');
root.render(<TocaquiErrorBoundary><App cloud={cloud} /></TocaquiErrorBoundary>);
