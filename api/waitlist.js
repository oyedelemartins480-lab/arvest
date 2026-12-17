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
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_KEY;
  if (!url || !key) return res.status(503).json({ error: 'not_configured' });
  const r = await fetch(url + '/rest/v1/waitlist?on_conflict=email', {
    method: 'POST',
    headers: Object.assign({ apikey: key, 'content-type': 'application/json', prefer: 'resolution=ignore-duplicates,return=minimal' }, key.startsWith('eyJ') ? { authorization: 'Bearer ' + key } : {}),
    body: JSON.stringify({ name, email, role })
  });
  if (!r.ok) return res.status(502).json({ error: 'store' });
  return res.status(200).json({ ok: true });
};
