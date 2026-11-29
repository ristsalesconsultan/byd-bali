# Supabase setup – BYD Arista Denpasar website

## Architecture
- **No public table access.** All tables have RLS enabled and no `anon` policies. Visitors cannot read or write customer tables directly.
- **Writes** (credit simulation, test drive, WhatsApp click) go through the Edge Function `submit-lead`, which validates/sanitises input, dedupes customers by WhatsApp number (`customers.phone_e164`), applies a simple rate limit and uses the service role key **server-side only**.
- **Reads** (admin/CRM) require a signed-in user listed in `public.admin_users`.
- **Images**: files in Storage buckets `vehicle-images`, `hero-images`, `promotional-images` (public read, admin write). Metadata in `public.site_images`.
- A WhatsApp **click** is recorded, not delivery/reply. Real tracking needs the WhatsApp Business API.

## Steps
1. Create a Supabase project. Copy **Project URL** and **anon/publishable key** (Settings → API).
2. Run the migration: `supabase db push` (or paste `migrations/20261130000000_byd_website.sql` into the SQL editor).
3. Create an admin user (Auth → Users), then run: `insert into public.admin_users(user_id) values ('<that user id>');`
4. Deploy the function: `supabase functions deploy submit-lead` then `supabase secrets set ALLOWED_ORIGINS=https://your-domain.com`.
   (`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are provided to Edge Functions automatically.)
5. Frontend config: set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (see `.env.example`). In the single-file HTML build, edit `window.BYD_CONFIG` near the top.
6. Upload images (Storage → buckets) and add one `site_images` row per file, e.g.:
   `insert into public.site_images(bucket,path,kind,model_id,sort_order,alt) values ('vehicle-images','atto-1/01.jpg','vehicle_gallery','atto-1',1,'BYD Atto 1');`
   kinds: `vehicle_catalog`/`vehicle_gallery` (first row by `sort_order` = card photo), `hero` (Big Hero per `model_id`), `popup` (launch popup, `campaign` free text).
7. Optional: enable bot protection (Turnstile/hCaptcha) in front of the function for production traffic.

## Known limits
- Prices in a submission come from the website catalog; the function validates ranges but cannot verify them. Move the catalog to a table later if you need server-side price checks.
- Image transformation URLs (`/render/image`) need a plan that supports them; keep `imageTransform:false` otherwise.
