# Supabase setup – BYD Arista Denpasar

Project: `https://ydverzcofnydgozmtcaf.supabase.co` (migrations below are already applied to it).

## Architecture
- **Tables:** `customer_leads`, `test_drive_bookings`, `credit_simulations`, `whatsapp_clicks` (+ optional `site_images`, `admin_users`).
- **RLS is ON for every table.** `anon` has **no** table privileges (no select/insert/update/delete). Only signed-in users listed in `admin_users` can read/write customer data.
- **Writes** go through 4 validated `SECURITY DEFINER` functions, called by the website at `/rest/v1/rpc/<name>` with the *public* key:
  `submit_credit_lead`, `submit_credit_simulation`, `submit_test_drive`, `track_whatsapp_click`.
  No Edge Function, no service_role key, nothing secret in the frontend.
- **Deduplication:** one `customer_leads` row per normalised phone (`0812…`, `+62 812…`, `62812…` all → `62812…`). Every booking / simulation / click is a separate row linked by `customer_id`, so history is preserved. A later submission never overwrites the stored name.
- **Anonymous WhatsApp clicks:** `customer_id` is null and `anonymous_id` holds a random browser id. A click is linked to a customer only if their phone matches an existing lead; clicks never create leads.
- **CRM-ready:** `customer_leads.crm_status` / `crm_external_id`; every table has `created_at`/`updated_at` and a `status` column.

## Steps (new project / re-install)
1. SQL Editor (or `supabase db push`) → run the files in `migrations/` **in order**:
   `20261129120000_byd_core_schema.sql` → `20261129120100_byd_public_rpc.sql` → `20261129120200_byd_revoke_is_admin_anon.sql`.
2. Supabase → **Project Settings → API Keys**: copy the **Publishable key** (`sb_publishable_…`) or legacy **anon** key. Do **not** use the secret / service_role key.
3. Vercel → Project → **Settings → Environment Variables** (Production, Preview, Development):
   | Name | Value |
   |---|---|
   | `SUPABASE_URL` | `https://ydverzcofnydgozmtcaf.supabase.co` |
   | `SUPABASE_ANON_KEY` | the publishable/anon key from step 2 |
4. Vercel → Deployments → latest → ⋯ → **Redeploy** (env vars are baked in at build time by `scripts/build.js`).
5. Create staff access: Auth → Users → Add user, then SQL: `insert into public.admin_users(user_id) values ('<that user id>');`
6. Read your data: Table Editor, or in SQL: 
   ```sql
   select b.created_at, b.full_name, b.whatsapp, b.vehicle_model, b.preferred_date, b.preferred_time, b.status
   from test_drive_bookings b order by b.created_at desc;
   ```

## Notes / limits
- A WhatsApp **click** is recorded, not delivery or reply (that needs the WhatsApp Business API).
- Prices in a submission come from the website catalogue; the database validates ranges but cannot verify them.
- Rate limits (per phone / per anonymous id / global) are in the functions; add Cloudflare Turnstile later for stronger bot protection.
- The credit estimate is a dealer rate-table estimate (no explicit interest %). The exact table values used are stored in `credit_simulations.interest_assumption`.
