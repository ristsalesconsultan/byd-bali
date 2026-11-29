-- Public submission API. The website calls these via PostgREST (/rest/v1/rpc/<name>) with the anon key.
-- Each function validates and sanitises input, dedupes customers by normalised phone and returns jsonb:
--   {"ok": true, "id": "...", "customer_id": "..."}  or  {"ok": false, "error": "<code>"}
-- No service_role key is needed anywhere in the frontend.

create or replace function public._clean(t text, max_len int) returns text
language sql immutable set search_path = public, pg_temp as $$
  select left(btrim(regexp_replace(regexp_replace(coalesce(t,''), '[[:cntrl:]<>]', ' ', 'g'), '\s+', ' ', 'g')), max_len)
$$;

create or replace function public._normalize_phone(t text) returns text
language plpgsql immutable set search_path = public, pg_temp as $$
declare d text := regexp_replace(coalesce(t,''), '\D', '', 'g'); n text;
begin
  if d like '62%' then n := d;
  elsif d like '0%' then n := '62' || substr(d, 2);
  elsif d like '8%' then n := '62' || d;
  else return null; end if;
  return case when n ~ '^628[0-9]{8,11}$' then n else null end;
end $$;

create or replace function public._valid_email(t text) returns text
language sql immutable set search_path = public, pg_temp as $$
  select case when t is not null and char_length(t) <= 254 and t ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then lower(t) end
$$;

-- Internal: create or reuse a lead by phone. Existing name is kept (no overwrite by later submissions);
-- email is filled only when missing. Not callable from the browser.
create or replace function public._upsert_lead(p_name text, p_phone text, p_email text, p_source text) returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_id uuid;
begin
  insert into public.customer_leads (full_name, phone_e164, email, first_source)
  values (p_name, p_phone, p_email, nullif(p_source,''))
  on conflict (phone_e164) do update
    set email = coalesce(public.customer_leads.email, excluded.email), last_seen_at = now()
  returning id into v_id;
  return v_id;
end $$;

-- Step: customer registration before the credit simulation
create or replace function public.submit_credit_lead(
  p_name text, p_phone text, p_email text, p_source text default null, p_hp text default null
) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_name text := public._clean(p_name,120); v_phone text := public._normalize_phone(p_phone);
        v_email text := public._valid_email(public._clean(p_email,254)); v_id uuid;
begin
  if public._clean(p_hp,50) <> '' then return jsonb_build_object('ok',true,'id',null,'customer_id',null); end if;  -- honeypot
  if char_length(v_name) < 2 or v_phone is null or v_email is null then return jsonb_build_object('ok',false,'error','invalid_customer'); end if;
  if (select count(*) from public.customer_leads where created_at > now() - interval '10 minutes') >= 100 then
    return jsonb_build_object('ok',false,'error','rate_limited'); end if;
  v_id := public._upsert_lead(v_name, v_phone, v_email, public._clean(p_source,200));
  return jsonb_build_object('ok',true,'id',v_id,'customer_id',v_id);
exception when others then
  raise warning 'submit_credit_lead failed: %', sqlerrm;
  return jsonb_build_object('ok',false,'error','server_error');
end $$;

-- Step: calculated credit simulation (also re-upserts the customer, so no data is lost if the first step failed)
create or replace function public.submit_credit_simulation(
  p_name text, p_phone text, p_email text,
  p_vehicle_model text, p_vehicle_variant text,
  p_otr_price numeric, p_dp_percent numeric, p_dp_amount numeric, p_financing_amount numeric,
  p_tenor_months int, p_estimated_installment numeric,
  p_interest_assumption jsonb default '{}'::jsonb, p_is_indicative boolean default false,
  p_source text default null, p_hp text default null
) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_name text := public._clean(p_name,120); v_phone text := public._normalize_phone(p_phone);
        v_email text := public._valid_email(public._clean(p_email,254));
        v_model text := public._clean(p_vehicle_model,80); v_variant text := public._clean(p_vehicle_variant,80);
        v_cid uuid; v_id uuid;
begin
  if public._clean(p_hp,50) <> '' then return jsonb_build_object('ok',true,'id',null,'customer_id',null); end if;
  if char_length(v_name) < 2 or v_phone is null or v_email is null then return jsonb_build_object('ok',false,'error','invalid_customer'); end if;
  if v_model = '' or v_variant = '' or p_otr_price is null or p_otr_price <= 0 or p_otr_price > 5000000000
     or p_dp_percent is null or p_dp_percent < 0 or p_dp_percent > 90
     or p_dp_amount is null or p_dp_amount < 0 or p_dp_amount > 5000000000
     or p_financing_amount is null or p_financing_amount < 0 or p_financing_amount > 5000000000
     or p_estimated_installment is null or p_estimated_installment < 0 or p_estimated_installment > 500000000
     or p_tenor_months is null or p_tenor_months not in (12,24,36,48,60)
  then return jsonb_build_object('ok',false,'error','invalid_simulation'); end if;
  v_cid := public._upsert_lead(v_name, v_phone, v_email, public._clean(p_source,200));
  if (select count(*) from public.credit_simulations where customer_id = v_cid and created_at > now() - interval '10 minutes') >= 10 then
    return jsonb_build_object('ok',false,'error','rate_limited'); end if;
  insert into public.credit_simulations (customer_id, full_name, whatsapp, email, vehicle_model, vehicle_variant, otr_price, dp_percent,
      dp_amount, financing_amount, tenor_months, estimated_installment, interest_assumption, is_indicative, source_page)
  values (v_cid, v_name, v_phone, v_email, v_model, v_variant, round(p_otr_price), round(p_dp_percent,2), round(p_dp_amount),
      round(p_financing_amount), p_tenor_months, round(p_estimated_installment),
      case when jsonb_typeof(p_interest_assumption) = 'object' and pg_column_size(p_interest_assumption) < 4000 then p_interest_assumption else '{}'::jsonb end,
      coalesce(p_is_indicative,false), public._clean(p_source,200))
  returning id into v_id;
  return jsonb_build_object('ok',true,'id',v_id,'customer_id',v_cid);
exception when others then
  raise warning 'submit_credit_simulation failed: %', sqlerrm;
  return jsonb_build_object('ok',false,'error','server_error');
end $$;

create or replace function public.submit_test_drive(
  p_name text, p_phone text, p_email text,
  p_vehicle_model text, p_vehicle_variant text, p_location_type text,
  p_preferred_date date, p_preferred_time time, p_notes text default null,
  p_source text default null, p_hp text default null
) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_name text := public._clean(p_name,120); v_phone text := public._normalize_phone(p_phone);
        v_email text := public._valid_email(public._clean(p_email,254));
        v_model text := public._clean(p_vehicle_model,80); v_variant text := public._clean(p_vehicle_variant,80);
        v_cid uuid; v_id uuid;
begin
  if public._clean(p_hp,50) <> '' then return jsonb_build_object('ok',true,'id',null,'customer_id',null); end if;
  if char_length(v_name) < 2 or v_phone is null then return jsonb_build_object('ok',false,'error','invalid_customer'); end if;
  if p_location_type not in ('showroom','home') or p_preferred_date is null or p_preferred_time is null or v_model = '' or v_variant = ''
  then return jsonb_build_object('ok',false,'error','invalid_booking'); end if;
  if p_preferred_date < (now() at time zone 'Asia/Makassar')::date then return jsonb_build_object('ok',false,'error','date_in_past'); end if;
  v_cid := public._upsert_lead(v_name, v_phone, v_email, public._clean(p_source,200));
  if (select count(*) from public.test_drive_bookings where customer_id = v_cid and created_at > now() - interval '10 minutes') >= 5 then
    return jsonb_build_object('ok',false,'error','rate_limited'); end if;
  insert into public.test_drive_bookings (customer_id, full_name, whatsapp, email, vehicle_model, vehicle_variant, location_type,
      preferred_date, preferred_time, notes, source_page)
  values (v_cid, v_name, v_phone, v_email, v_model, v_variant, p_location_type, p_preferred_date, p_preferred_time,
      nullif(left(btrim(regexp_replace(coalesce(p_notes,''), '[\x01-\x08\x0b\x0c\x0e-\x1f\x7f<>]', ' ', 'g')), 500),''), public._clean(p_source,200))
  returning id into v_id;
  return jsonb_build_object('ok',true,'id',v_id,'customer_id',v_cid);
exception when others then
  raise warning 'submit_test_drive failed: %', sqlerrm;
  return jsonb_build_object('ok',false,'error','server_error');
end $$;

-- WhatsApp click: links to an existing lead when the phone matches; otherwise stays anonymous. Never creates a lead.
create or replace function public.track_whatsapp_click(
  p_anonymous_id text default null, p_phone text default null, p_page text default null,
  p_interaction_type text default 'general_inquiry', p_vehicle_model text default null,
  p_simulation_id uuid default null, p_booking_id uuid default null, p_message text default null
) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_phone text := public._normalize_phone(p_phone); v_anon text := nullif(public._clean(p_anonymous_id,64),'');
        v_cid uuid; v_sim uuid; v_bk uuid; v_id uuid;
        v_type text := case when p_interaction_type in ('general_inquiry','credit_simulation','test_drive','vehicle_inquiry') then p_interaction_type else 'general_inquiry' end;
begin
  if (select count(*) from public.whatsapp_clicks where created_at > now() - interval '10 minutes') >= 2000
     or (v_anon is not null and (select count(*) from public.whatsapp_clicks where anonymous_id = v_anon and created_at > now() - interval '10 minutes') >= 40)
  then return jsonb_build_object('ok',false,'error','rate_limited'); end if;
  if v_phone is not null then select id into v_cid from public.customer_leads where phone_e164 = v_phone; end if;
  if p_simulation_id is not null then select id into v_sim from public.credit_simulations where id = p_simulation_id and (v_cid is null or customer_id = v_cid); end if;
  if p_booking_id is not null then select id into v_bk from public.test_drive_bookings where id = p_booking_id and (v_cid is null or customer_id = v_cid); end if;
  insert into public.whatsapp_clicks (customer_id, anonymous_id, source_page, interaction_type, vehicle_model, simulation_id, booking_id, message_content)
  values (v_cid, v_anon, nullif(public._clean(p_page,200),''), v_type, nullif(public._clean(p_vehicle_model,80),''), v_sim, v_bk,
          nullif(left(btrim(regexp_replace(coalesce(p_message,''), '[\x01-\x08\x0b\x0c\x0e-\x1f\x7f<>]', ' ', 'g')), 2000),''))
  returning id into v_id;
  return jsonb_build_object('ok',true,'id',v_id,'customer_id',v_cid);
exception when others then
  raise warning 'track_whatsapp_click failed: %', sqlerrm;
  return jsonb_build_object('ok',false,'error','server_error');
end $$;

-- Execution rights: only the four public entry points are callable by the browser.
revoke all on function public._clean(text,int), public._normalize_phone(text), public._valid_email(text),
  public._upsert_lead(text,text,text,text) from public, anon, authenticated;
revoke all on function public.submit_credit_lead(text,text,text,text,text),
  public.submit_credit_simulation(text,text,text,text,text,numeric,numeric,numeric,numeric,int,numeric,jsonb,boolean,text,text),
  public.submit_test_drive(text,text,text,text,text,text,date,time,text,text,text),
  public.track_whatsapp_click(text,text,text,text,text,uuid,uuid,text) from public;
grant execute on function public.submit_credit_lead(text,text,text,text,text),
  public.submit_credit_simulation(text,text,text,text,text,numeric,numeric,numeric,numeric,int,numeric,jsonb,boolean,text,text),
  public.submit_test_drive(text,text,text,text,text,text,date,time,text,text,text),
  public.track_whatsapp_click(text,text,text,text,text,uuid,uuid,text) to anon, authenticated;
