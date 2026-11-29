// Edge Function: validated, rate-limited public submissions. Uses the service role key
// (server-side only, auto-provided by Supabase). Never expose that key in the frontend.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const allowed = (Deno.env.get("ALLOWED_ORIGINS") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
const TENORS = [12, 24, 36, 48, 60];

const cors = (origin: string | null) => ({
  "Access-Control-Allow-Origin": origin && (allowed.length === 0 || allowed.includes(origin)) ? origin : (allowed[0] ?? "null"),
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
});
const clean = (v: unknown, max: number) => typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, max) : "";
const keepNL = (v: unknown, max: number) => typeof v === "string" ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f<>]/g, " ").trim().slice(0, max) : "";
const phone = (v: string) => { const d = v.replace(/\D/g, ""); const n = d.startsWith("62") ? d : d.startsWith("0") ? "62" + d.slice(1) : d; return /^628\d{8,11}$/.test(n) ? n : null; };
const mail = (v: string) => (v && v.length <= 254 && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) ? v.toLowerCase() : null;
const num = (v: unknown, min: number, max: number) => { const n = Number(v); return Number.isFinite(n) && n >= min && n <= max ? Math.round(n) : null; };

async function upsertCustomer(name: string, p: string, email: string | null) {
  const row: Record<string, unknown> = { full_name: name, phone_e164: p };
  if (email) row.email = email;
  const { data, error } = await sb.from("customers").upsert(row, { onConflict: "phone_e164" }).select("id").single();
  if (error) throw error;
  return data.id as string;
}
async function tooMany(customerId: string) {
  const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const [a, b] = await Promise.all([
    sb.from("credit_simulations").select("id", { count: "exact", head: true }).eq("customer_id", customerId).gte("created_at", since),
    sb.from("test_drive_bookings").select("id", { count: "exact", head: true }).eq("customer_id", customerId).gte("created_at", since),
  ]);
  return (a.count ?? 0) + (b.count ?? 0) >= 5;
}

Deno.serve(async (req) => {
  const h = { ...cors(req.headers.get("origin")), "Content-Type": "application/json" };
  const out = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: h });
  if (req.method === "OPTIONS") return new Response("ok", { headers: h });
  if (req.method !== "POST") return out({ error: "method_not_allowed" }, 405);
  let b: any;
  try { b = await req.json(); } catch { return out({ error: "invalid_json" }, 400); }
  if (clean(b?.hp, 50)) return out({ ok: true, id: null }); // honeypot: pretend success to bots

  try {
    const c = b?.customer ?? {};
    const name = clean(c.name, 120), p = phone(clean(c.whatsapp, 30) ), email = mail(clean(c.email, 254));
    const page = clean(b?.page, 200);

    if (b?.type === "credit_simulation") {
      if (name.length < 2 || !p || !email) return out({ error: "invalid_customer" }, 422);
      const otr = num(b.otr_price, 1, 5_000_000_000), dpp = Number(b.dp_percent), dpa = num(b.dp_amount, 0, 5_000_000_000),
        fin = num(b.financing_amount, 0, 5_000_000_000), ins = num(b.estimated_installment, 0, 500_000_000), ten = num(b.tenor_months, 12, 60);
      const model = clean(b.vehicle_model, 80), variant = clean(b.vehicle_variant, 80);
      if (!otr || dpa === null || fin === null || ins === null || !ten || !TENORS.includes(ten) || !(dpp >= 0 && dpp <= 90) || !model || !variant) return out({ error: "invalid_simulation" }, 422);
      const cid = await upsertCustomer(name, p, email);
      if (await tooMany(cid)) return out({ error: "rate_limited" }, 429);
      const { data, error } = await sb.from("credit_simulations").insert({
        customer_id: cid, full_name: name, whatsapp: p, email, vehicle_model: model, vehicle_variant: variant, otr_price: otr,
        dp_percent: Math.round(dpp * 100) / 100, dp_amount: dpa, financing_amount: fin, tenor_months: ten, estimated_installment: ins,
        is_indicative: b.is_indicative === true, source_page: page,
      }).select("id").single();
      if (error) throw error;
      return out({ ok: true, id: data.id, customer_id: cid });
    }

    if (b?.type === "test_drive") {
      if (name.length < 2 || !p) return out({ error: "invalid_customer" }, 422);
      const loc = b.location_type === "home" ? "home" : b.location_type === "showroom" ? "showroom" : null;
      const date = /^\d{4}-\d{2}-\d{2}$/.test(b.preferred_date ?? "") ? b.preferred_date : null;
      const time = /^\d{2}:\d{2}$/.test(b.preferred_time ?? "") ? b.preferred_time : null;
      const model = clean(b.vehicle_model, 80), variant = clean(b.vehicle_variant, 80);
      if (!loc || !date || !time || !model || !variant) return out({ error: "invalid_booking" }, 422);
      if (date < new Date().toISOString().slice(0, 10)) return out({ error: "date_in_past" }, 422);
      const cid = await upsertCustomer(name, p, email);
      if (await tooMany(cid)) return out({ error: "rate_limited" }, 429);
      const { data, error } = await sb.from("test_drive_bookings").insert({
        customer_id: cid, full_name: name, whatsapp: p, email, vehicle_model: model, vehicle_variant: variant,
        location_type: loc, preferred_date: date, preferred_time: time, notes: keepNL(b.notes, 500) || null,
      }).select("id").single();
      if (error) throw error;
      return out({ ok: true, id: data.id, customer_id: cid });
    }

    if (b?.type === "whatsapp_click") {
      const types = ["general_inquiry", "credit_simulation", "test_drive", "vehicle_inquiry"];
      const t = types.includes(b.interaction_type) ? b.interaction_type : "general_inquiry";
      let cid: string | null = null;
      if (p && name.length >= 2) cid = await upsertCustomer(name, p, email);
      const uuid = (v: unknown) => typeof v === "string" && /^[0-9a-f-]{36}$/i.test(v) ? v : null;
      const { data, error } = await sb.from("whatsapp_interactions").insert({
        customer_id: cid, full_name: name || null, whatsapp: p, email, page, interaction_type: t, vehicle_model: clean(b.vehicle_model, 80) || null,
        simulation_id: uuid(b.simulation_id), booking_id: uuid(b.booking_id), message_content: keepNL(b.message, 2000) || null,
      }).select("id").single();
      if (error) throw error;
      return out({ ok: true, id: data.id });
    }
    return out({ error: "unknown_type" }, 400);
  } catch (e) {
    console.error(e);
    return out({ error: "server_error" }, 500);
  }
});
