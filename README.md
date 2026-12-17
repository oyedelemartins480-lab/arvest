# Arvest

Pitch and waitlist site for Arvest, a platform for land access, farm funding, crop health (Field OS) and cold-hub storage in Nigeria.

- `index.html`: the whole site (static, no build step)
- `api/waitlist.js`: Vercel function that stores signups in Supabase

Environment variables (set in Vercel): `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`.

Table: `waitlist(id, created_at, name, email unique, role)`.
