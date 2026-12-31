-- VELNQO request-only checkout. Run in your OWN Supabase SQL Editor.
-- Create owner and partner separately in Authentication > Users first,
-- then add their UUIDs to velnqo_private.admins as described at the end.
begin;
create schema if not exists velnqo_private;
revoke all on schema velnqo_private from public, anon, authenticated;
create table if not exists velnqo_private.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create table if not exists velnqo_private.requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  city text not null,
  pin text not null,
  notes text not null default '',
  items jsonb not null,
  status text not null default 'New' check (status in ('New','Reviewing','Quoted','Confirmed','Cancelled','Fulfilled')),
  request_key uuid not null unique
);
alter table velnqo_private.admins enable row level security;
alter table velnqo_private.requests enable row level security;
revoke all on all tables in schema velnqo_private from public, anon, authenticated;

-- Public caller can only submit a constrained request; no read access, no trusted client price.
create or replace function public.velnqo_submit_request(p jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  item jsonb;
  email text := lower(btrim(coalesce(p->>'email','')));
  req uuid;
  existing_id uuid;
  new_id uuid;
begin
  if p is null or jsonb_typeof(p) <> 'object' or octet_length(p::text) > 700000 then raise exception 'Invalid request size'; end if;
  if length(btrim(coalesce(p->>'name',''))) not between 2 and 80
    or length(email) not between 3 and 150 or email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    or coalesce(p->>'phone','') !~ '^[0-9]{10}$'
    or length(btrim(coalesce(p->>'city',''))) not between 2 and 80
    or coalesce(p->>'pin','') !~ '^[1-9][0-9]{5}$'
    or length(coalesce(p->>'notes','')) > 500
    or coalesce(p->>'consent','') <> 'true'
    or coalesce(p->>'request_key','') !~ '^[0-9a-fA-F-]{36}$'
  then raise exception 'Invalid contact or request details'; end if;
  req := (p->>'request_key')::uuid;
  if jsonb_typeof(coalesce(p->'items','null'::jsonb)) <> 'array' then raise exception 'Invalid items'; end if;
  if jsonb_array_length(p->'items') not between 1 and 10 then raise exception 'Choose 1 to 10 items'; end if;
  for item in select value from jsonb_array_elements(p->'items') loop
    if jsonb_typeof(item) <> 'object'
       or coalesce(item->>'code','') !~ '^(p[0-9]+|box)$'
       or length(btrim(coalesce(item->>'name',''))) not between 1 and 120
       or coalesce(item->>'qty','') !~ '^([1-9]|[1-4][0-9]|50)$'
       or length(coalesce(item->>'variant','')) > 500
       or length(coalesce(item->>'colour','')) > 80
       or length(coalesce(item->>'message','')) > 500
       or length(coalesce(item->>'artwork','')) > 100000
       or (coalesce(item->>'artwork','') <> '' and item->>'artwork' !~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$')
    then raise exception 'Invalid product details'; end if;
  end loop;
  -- Serialize creation to enforce global caps and retry idempotency even under concurrency.
  perform pg_advisory_xact_lock(17711011);
  select id into existing_id from velnqo_private.requests where request_key=req and customer_email=email;
  if existing_id is not null then return jsonb_build_object('id',existing_id); end if;
  if (select count(*) from velnqo_private.requests where created_at>now()-interval '1 day') >= 50 then raise exception 'Daily request limit reached'; end if;
  if (select count(*) from velnqo_private.requests where customer_email=email and created_at>now()-interval '1 hour') >= 5 then raise exception 'Please wait before sending another request'; end if;
  insert into velnqo_private.requests(customer_name,customer_email,customer_phone,city,pin,notes,items,request_key)
  values(btrim(p->>'name'),email,p->>'phone',btrim(p->>'city'),p->>'pin',coalesce(p->>'notes',''),p->'items',req)
  returning id into new_id;
  return jsonb_build_object('id',new_id);
end $$;
revoke all on function public.velnqo_submit_request(jsonb) from public, anon, authenticated;
grant execute on function public.velnqo_submit_request(jsonb) to anon, authenticated;

-- Authenticated accounts must ALSO be explicitly allowlisted by the owner.
create or replace function public.velnqo_admin_list()
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or not exists(select 1 from velnqo_private.admins where user_id=auth.uid()) then
    raise sqlstate '42501' using message='Admin access denied';
  end if;
  return coalesce((select jsonb_agg(to_jsonb(r)-'request_key' order by r.created_at desc) from
    (select * from velnqo_private.requests order by created_at desc limit 100) r), '[]'::jsonb);
end $$;
revoke all on function public.velnqo_admin_list() from public, anon, authenticated;
grant execute on function public.velnqo_admin_list() to authenticated;

create or replace function public.velnqo_admin_status(p_id uuid,p_status text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or not exists(select 1 from velnqo_private.admins where user_id=auth.uid()) then
    raise sqlstate '42501' using message='Admin access denied';
  end if;
  if p_status not in ('New','Reviewing','Quoted','Confirmed','Cancelled','Fulfilled') then raise exception 'Invalid status'; end if;
  update velnqo_private.requests set status=p_status where id=p_id;
  return found;
end $$;
revoke all on function public.velnqo_admin_status(uuid,text) from public, anon, authenticated;
grant execute on function public.velnqo_admin_status(uuid,text) to authenticated;
commit;

-- AFTER creating admin users in Supabase Authentication > Users:
-- Run a separate statement, replacing placeholders with the actual Auth user UUIDs.
-- insert into velnqo_private.admins(user_id) values ('YOUR_AUTH_USER_UUID'), ('PARTNER_AUTH_USER_UUID') on conflict do nothing;
-- Disable public signups in Authentication settings (only invite/create your admins).
-- Before accepting real requests: verify anon cannot list, non-admin cannot list,
-- admins can list/status-update, test submission works, configure CAPTCHA or
-- another robust abuse-prevention mechanism, privacy/retention and backups.
