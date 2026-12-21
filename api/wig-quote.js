// /api/wig-quote
//
// The Build Your Own Quote page (/wig-quote).
//   GET   the retail price book
//   POST  a guest's choices and contact details
//
// Both are passed to the admin portal, which holds the costs, works out the
// price, saves the quote to the person and emails it. Only retail ever comes
// back. The portal accepts these calls only with INTERNAL_FORM_SECRET, so the
// browser cannot reach it directly.

const PORTAL = 'https://admin.studioonefresno.com/api/quotes/public';

export default async function handler(req, res) {
  const secret = process.env.INTERNAL_FORM_SECRET || '';
  if (!secret) {
    console.error('wig-quote: INTERNAL_FORM_SECRET missing');
    return res.status(503).json({ ok: false });
  }
  const headers = { 'Content-Type': 'application/json', 'x-internal-secret': secret };

  if (req.method === 'GET') {
    try {
      const r = await fetch(PORTAL, { headers, signal: AbortSignal.timeout(8000) });
      const j = await r.json();
      if (!r.ok || !j.ok) throw new Error('status ' + r.status);
      res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=86400');
      return res.status(200).json({ ok: true, book: j.book });
    } catch (e) {
      console.error('wig-quote: price book failed', e?.message || e);
      return res.status(502).json({ ok: false });
    }
  }
  if (req.method !== 'POST') return res.status(405).json({ ok: false });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = null; } }
  if (!body || typeof body !== 'object') return res.status(400).json({ ok: false });

  // Honeypot, and nobody designs a wig and types their details in 5 seconds.
  if (body.company || Number(body.elapsed_ms) < 5000) return res.status(200).json({ ok: true, emailed: true });

  const ip = String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  try {
    const r = await fetch(PORTAL, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        selections: body.selections,
        contact: body.contact,
        attribution: body.attribution,
        user_agent: req.headers['user-agent'] || '',
        ip,
      }),
      signal: AbortSignal.timeout(28000),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.ok) {
      console.error('wig-quote: portal refused', r.status, j.error || '');
      return res.status(r.status === 429 || r.status === 400 ? r.status : 502).json({ ok: false, error: r.status < 500 && r.status !== 401 ? j.error : undefined });
    }
    return res.status(200).json({ ok: true, emailed: !!j.emailed });
  } catch (e) {
    console.error('wig-quote: portal unreachable', e?.message || e);
    return res.status(502).json({ ok: false });
  }
}
