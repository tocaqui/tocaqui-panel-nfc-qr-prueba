const baseHeaders = {
  'Cache-Control': 'private, no-store, max-age=0',
  'Access-Control-Allow-Origin': 'https://go.tocaqui.store',
  'Access-Control-Allow-Methods': 'GET, HEAD, POST, OPTIONS',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex, nofollow',
  'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"
};

function textReply(status:number, body:string, method='GET') {
  return new Response(method === 'HEAD' ? null : body, {
    status,
    headers: { ...baseHeaders, 'Content-Type': 'text/plain; charset=utf-8' }
  });
}

function htmlReply(status:number, body:string, method='GET') {
  return new Response(method === 'HEAD' ? null : body, {
    status,
    headers: { ...baseHeaders, 'Content-Type': 'text/html; charset=utf-8' }
  });
}

function safeDestination(value:unknown) {
  if (typeof value !== 'string' || value.length > 2048) return null;
  try {
    const u = new URL(value);
    const h = u.hostname.toLowerCase();
    if (
      u.protocol !== 'https:' ||
      u.username ||
      u.password ||
      !h.includes('.') ||
      h.endsWith('.invalid') ||
      h.endsWith('.local') ||
      h.endsWith('.localhost') ||
      h.endsWith('.test') ||
      h.endsWith('.internal') ||
      h.startsWith('[') ||
      /^(localhost|0\.|10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h)
    ) return null;
    return u.href;
  } catch {
    return null;
  }
}

function esc(value:unknown) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function shell(title:string, inner:string) {
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow"><title>${esc(title)}</title><style>
  :root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;min-height:100vh;background:#020617;color:#f8fafc;font-family:Inter,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;display:grid;place-items:center;padding:20px}.card{width:min(100%,460px);background:#0b1427;border:1px solid #1e3a5f;border-radius:24px;padding:28px;box-shadow:0 24px 70px rgba(2,6,23,.55)}.brand{display:inline-flex;align-items:center;gap:8px;padding:8px 12px;border-radius:999px;background:#132341;color:#93c5fd;font-size:12px;font-weight:800;letter-spacing:.08em}.muted{color:#9aa9c2;line-height:1.55}.stars{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:22px 0}.star{display:grid;place-items:center;text-decoration:none;min-height:54px;border:1px solid #334155;border-radius:14px;background:#111c31;color:#fbbf24;font-size:26px;font-weight:800;transition:.15s}.star:hover{transform:translateY(-1px);border-color:#60a5fa}.btn{width:100%;display:inline-flex;justify-content:center;align-items:center;min-height:48px;border:0;border-radius:14px;background:linear-gradient(90deg,#2563eb,#4f46e5);color:white;font-weight:800;text-decoration:none;padding:12px 16px}.secondary{background:#111c31;border:1px solid #334155;color:#cbd5e1}.field{width:100%;min-height:120px;background:#08101f;border:1px solid #334155;border-radius:14px;color:white;padding:14px;font:inherit;resize:vertical}.small{font-size:12px;color:#64748b}.success{color:#6ee7b7}h1{font-size:25px;line-height:1.2;margin:16px 0 8px}p{margin:8px 0}</style></head><body><main class="card">${inner}</main></body></html>`;
}

function pendingPage(cardId:string) {
  return shell('TOCAQUI · Activación', `<div class="brand">TOCAQUI · NFC / QR</div><h1>Tarjeta pendiente de activación</h1><p class="muted">Esta tarjeta está registrada y protegida. Para configurarla, ingresa al panel autorizado y busca el siguiente código:</p><p><strong>${esc(cardId)}</strong></p><div style="height:16px"></div><a class="btn" href="https://go.tocaqui.store/">Activar mi tarjeta en el panel</a><p class="small">El acceso al panel mantiene sus controles de seguridad.</p>`);
}

function ratingPage(name:string) {
  return shell('TOCAQUI · Tu experiencia', `<div class="brand">TOCAQUI · EXPERIENCIA</div><h1>¿Cómo fue tu experiencia en ${esc(name || 'este negocio')}?</h1><p class="muted">Selecciona una calificación para continuar.</p><div class="stars"><a class="star" href="?rating=1" aria-label="1 estrella">★</a><a class="star" href="?rating=2" aria-label="2 estrellas">★</a><a class="star" href="?rating=3" aria-label="3 estrellas">★</a><a class="star" href="?rating=4" aria-label="4 estrellas">★</a><a class="star" href="?rating=5" aria-label="5 estrellas">★</a></div><p class="small">Tu opinión ayuda a mejorar la experiencia.</p>`);
}

function feedbackPage(name:string, stars:number) {
  return shell('TOCAQUI · Comentario privado', `<div class="brand">TOCAQUI · FEEDBACK PRIVADO</div><h1>Gracias por contarnos</h1><p class="muted">Registraste ${stars} estrella${stars === 1 ? '' : 's'} para ${esc(name || 'este negocio')}. Puedes dejar un comentario privado.</p><form method="post"><input type="hidden" name="stars" value="${stars}"><textarea class="field" name="comment" maxlength="1500" placeholder="Escribe aquí tu comentario..." required></textarea><div style="height:12px"></div><button class="btn" type="submit">Enviar comentario</button></form>`);
}

function thanksPage() {
  return shell('TOCAQUI · Gracias', `<div class="brand">TOCAQUI · NFC / QR</div><h1 class="success">Gracias por tu comentario</h1><p class="muted">Tu opinión privada fue registrada correctamente.</p>`);
}

Deno.serve(async (req:Request) => {
  const method = req.method;
  const url = new URL(req.url);

  if (url.pathname.endsWith('/health')) return textReply(200, 'Servicio TOCAQUI activo', method);
  if (!['GET','HEAD','POST'].includes(method)) return textReply(405, 'Método no permitido', method);

  const match = url.pathname.match(/\/tocaqui-admin-qr-test-r\/(TAG-[A-Z0-9]{5,32})\/?$/);
  if (!match) return textReply(404, 'Tarjeta no encontrada', method);

  const cardId = match[1];

  // Legacy QR links are normalized to the single canonical TOCAQUI URL.
  // Rating/feedback requests stay on this endpoint to preserve the review flow.
  if ((method === 'GET' || method === 'HEAD') && !url.searchParams.has('rating') && url.searchParams.get('resolved') !== '1') {
    const canonical = new URL('https://go.tocaqui.store/t/');
    canonical.searchParams.set('tag', cardId);
    if (url.searchParams.get('preview') === '1') canonical.searchParams.set('preview', '1');
    return new Response(null, { status: 302, headers: { ...baseHeaders, Location: canonical.href } });
  }

  const base = Deno.env.get('SUPABASE_URL');
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!base || !key) return textReply(503, 'Servicio no disponible', method);

  const serviceHeaders = {
    apikey: key,
    Authorization: 'Bearer ' + key,
    'Content-Type': 'application/json'
  };

  try {
    const query = new URL('/rest/v1/tocaqui_admin_qr_cards', base);
    query.searchParams.set('id', 'eq.' + cardId);
    query.searchParams.set('select', 'owner_id,data');
    query.searchParams.set('limit', '1');

    const result = await fetch(query, {
      headers: serviceHeaders,
      signal: AbortSignal.timeout(6000)
    });

    if (!result.ok) return textReply(503, 'Servicio no disponible', method);
    const rows = await result.json();
    const row = Array.isArray(rows) && rows.length === 1 ? rows[0] : null;
    const card = row?.data ?? null;

    if (!card) return textReply(404, 'Tarjeta no encontrada', method);
    // Count actual NFC/QR entry requests on the server; HEAD, review follow-ups and operator previews are excluded.
    if (card.status === 'active' && method === 'GET' && url.searchParams.get('resolved') === '1' && !url.searchParams.has('rating') && url.searchParams.get('preview') !== '1') {
      const eventUrl = new URL('/rest/v1/tocaqui_card_events', base);
      const logged = await fetch(eventUrl, {
        method: 'POST',
        headers: { ...serviceHeaders, Prefer: 'return=minimal' },
        body: JSON.stringify({ card_id: cardId, owner_id: row.owner_id, event_type: 'scan' }),
        signal: AbortSignal.timeout(3500)
      }).catch(() => null);
      if (!logged?.ok) console.error('TOCAQUI scan event not saved', logged?.status);
    }
    if (card.status !== 'active') {
      // Only an owner-prepared personal TAG enters customer self-service.
      // Legacy cards and all other pending inventory retain the private activator.
      if (method === 'GET' || method === 'HEAD') {
        const claimCheck = await fetch(new URL('/rest/v1/rpc/tocaqui_personal_card_action',base), {
          method:'POST', headers:serviceHeaders,
          body:JSON.stringify({p_action:'status',p_tag:cardId,p_secret:'',p_payload:{}}),
          signal:AbortSignal.timeout(2500)
        }).catch(()=>null);
        if (claimCheck?.ok) {
          const claim=await claimCheck.json().catch(()=>null);
          if (claim?.ok && ['prepared','claimed','expired'].includes(claim.state)) {
            const customer=new URL('https://go.tocaqui.store/mi-tarjeta/');
            customer.searchParams.set('tag',cardId);
            return new Response(null,{status:302,headers:{...baseHeaders,Location:customer.href}});
          }
        }
      }
      // Register a short-lived activation handoff. It does not authorize activation and does not count as a customer scan.
      const handoffUrl = new URL('/rest/v1/tocaqui_card_events', base);
      const handoffSaved = await fetch(handoffUrl, {
        method: 'POST',
        headers: { ...serviceHeaders, Prefer: 'return=minimal' },
        body: JSON.stringify({ card_id: cardId, owner_id: row.owner_id, event_type: 'activation_handoff' }),
        signal: AbortSignal.timeout(2500)
      }).catch(() => null);
      const handoffOk = !!handoffSaved?.ok;
      if (!handoffOk) console.error('TOCAQUI activation handoff not saved', handoffSaved?.status);
      const activation = new URL('https://go.tocaqui.store/activar/');
      activation.searchParams.set('card', cardId);
      activation.searchParams.set('source', 'tag');
      activation.searchParams.set('handoff', handoffOk ? 'ok' : 'failed');
      activation.searchParams.set('v', '2026.11.26.0515');
      return new Response(null, { status: 302, headers: { ...baseHeaders, Location: activation.href } });
    }

    const dest = safeDestination(card.dynamicUrl);
    if (!dest) return textReply(404, 'Destino no disponible', method);

    if (card.functionType !== 'review_gate') {
      return new Response(null, { status: 302, headers: { ...baseHeaders, Location: dest } });
    }

    if ((method === 'GET' || method === 'HEAD') && ['4','5'].includes(url.searchParams.get('rating') || '')) {
      return new Response(null, { status: 302, headers: { ...baseHeaders, Location: dest } });
    }

    if (method === 'GET' || method === 'HEAD') {
      const reviewPage = new URL('https://go.tocaqui.store/previews/social-template/review/');
      reviewPage.searchParams.set('card', cardId);
      reviewPage.searchParams.set('name', String(card.businessName || '').slice(0,120));
      reviewPage.searchParams.set('target', dest);
      return new Response(null, { status: 302, headers: { ...baseHeaders, Location: reviewPage.href } });
    }

    const businessName = String(card.businessName || 'este negocio');

    if (method === 'POST') {
      const form = await req.formData();
      const stars = Number(form.get('stars'));
      const comment = String(form.get('comment') || '').trim();

      if (!Number.isInteger(stars) || stars < 1 || stars > 3 || comment.length < 1 || comment.length > 1500) {
        return textReply(400, 'Comentario inválido', method);
      }

      const insertUrl = new URL('/rest/v1/tocaqui_admin_qr_feedback', base);
      const saved = await fetch(insertUrl, {
        method: 'POST',
        headers: { ...serviceHeaders, Prefer: 'return=minimal' },
        body: JSON.stringify({
          card_id: cardId,
          owner_id: row.owner_id,
          stars,
          comment
        }),
        signal: AbortSignal.timeout(6000)
      });

      if (!saved.ok) return textReply(503, 'No se pudo guardar el comentario', method);
      return htmlReply(200, thanksPage(), method);
    }

    const ratingRaw = url.searchParams.get('rating');
    const rating = ratingRaw ? Number(ratingRaw) : null;

    if (rating === 4 || rating === 5) {
      return new Response(null, { status: 302, headers: { ...baseHeaders, Location: dest } });
    }

    if (rating === 1 || rating === 2 || rating === 3) {
      return htmlReply(200, feedbackPage(businessName, rating), method);
    }

    return htmlReply(200, ratingPage(businessName), method);
  } catch (err) {
    console.error('TOCAQUI redirect error', err);
    return textReply(503, 'Servicio no disponible', method);
  }
});
