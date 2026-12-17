// Vercel serverless function: stores waitlist signups in Supabase.
// Needs env vars SUPABASE_URL and SUPABASE_SERVICE_KEY (set in Vercel by the owner).
// Table: waitlist(id uuid pk default gen_random_uuid(), created_at timestamptz default now(), name text, email text unique, role text)
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  if (b.company) return res.status(200).json({ ok: true }); // honeypot
  const name = String(b.name || '').trim().slice(0, 120);
  const email = String(b.email || '').trim().toLowerCase().slice(0, 200);
  const role = String(b.role || '').slice(0, 40);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return res.status(400).json({ error: 'invalid' });
  const url = String(process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '').replace(/\/rest\/v1$/, ''), key = String(process.env.SUPABASE_SERVICE_KEY || '').trim();
  if (!url || !key) return res.status(503).json({ error: 'not_configured' });
  let r;
  try {
  r = await fetch(url + '/rest/v1/waitlist?on_conflict=email', {
    method: 'POST',
    headers: Object.assign({ apikey: key, 'content-type': 'application/json', prefer: 'resolution=ignore-duplicates,return=minimal' }, key.startsWith('eyJ') ? { authorization: 'Bearer ' + key } : {}),
    body: JSON.stringify({ name, email, role })
  });
  } catch (e) {
    console.error('waitlist fetch failed:', e && e.message);
    return res.status(502).json({ error: 'unreachable' });
  }
  if (!r.ok) {
    const t = await r.text().catch(() => '');
    console.error('waitlist supabase status', r.status, t.slice(0, 300));
    return res.status(502).json({ error: 'store', status: r.status });
  }
  return res.status(200).json({ ok: true });
};
