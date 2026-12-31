-- VELNQO: enable genuine QUOTE ENQUIRIES, not orders or payments.
-- Run after setup.sql and finalize-prelaunch.sql in your own Supabase SQL Editor.
begin;
alter table velnqo_private.requests add column if not exists request_type text not null default 'sample';
create table if not exists velnqo_private.enquiry_settings (
  id boolean primary key default true check(id),
  active boolean not null default false
);
alter table velnqo_private.enquiry_settings enable row level security;
revoke all on velnqo_private.enquiry_settings from public, anon, authenticated;
insert into velnqo_private.enquiry_settings(id,active) values(true,true)
on conflict(id) do update set active=true;
-- Keep full orders test-only.
update velnqo_private.launch_settings set allow_real_requests=false where id=true;
create or replace function public.velnqo_enquiry_available()
returns boolean language sql stable security definer set search_path='' as $$
  select coalesce((select active from velnqo_private.enquiry_settings where id=true),false)
$$;
revoke all on function public.velnqo_enquiry_available() from public, anon, authenticated;
grant execute on function public.velnqo_enquiry_available() to anon, authenticated;

create or replace function public.velnqo_submit_enquiry(p jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  nm text := btrim(coalesce(p->>'name',''));
  em text := lower(btrim(coalesce(p->>'email','')));
  cat text := coalesce(p->>'category','');
  details text := btrim(coalesce(p->>'notes',''));
  qty integer;
  req uuid;
  rid uuid;
begin
  if not public.velnqo_enquiry_available() then raise exception 'Enquiries are paused'; end if;
  if p is null or jsonb_typeof(p) <> 'object' or octet_length(p::text)>10000
    or length(nm) not between 2 and 80
    or length(em) not between 5 and 150
    or em !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    or cat not in ('Printed Kurti','Customized Kurti','Printed T-shirt','Customized T-shirt','Printed Mobile Cover','Customized Mobile Cover','Customized Gift','Customized Keychain','Printed Lower','Customized Lower','Customized Mug','Customized Bottle','Customized Sipper','Customized Cap','Customized Gift Hamper','Other')
    or length(details)>500
    or coalesce(p->>'quantity','') !~ '^([1-9]|[1-9][0-9]|100)$'
    or (p->'consent') is distinct from 'true'::jsonb
    or coalesce(p->>'website','') <> ''
    or coalesce(p->>'request_key','') !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
  then raise exception 'Invalid enquiry details'; end if;
  req := (p->>'request_key')::uuid;
  qty := (p->>'quantity')::integer;
  perform pg_advisory_xact_lock(17711012);
  select id into rid from velnqo_private.requests
    where request_key=req and customer_email=em and request_type='enquiry';
  if rid is not null then return jsonb_build_object('id',rid); end if;
  if (select count(*) from velnqo_private.requests where request_type='enquiry' and created_at>now()-interval '24 hours') >= 50
    then raise exception 'Daily enquiry limit reached'; end if;
  if (select count(*) from velnqo_private.requests where request_type='enquiry' and customer_email=em and created_at>now()-interval '1 hour') >= 3
    then raise exception 'Please wait before submitting again'; end if;
  insert into velnqo_private.requests(customer_name,customer_email,customer_phone,city,pin,notes,items,request_key,request_type)
  values(nm,em,'','','',details,jsonb_build_array(jsonb_build_object(
    'code','enquiry','name',cat,'qty',qty,'variant','','colour','','message','','artwork','')),req,'enquiry')
  returning id into rid;
  return jsonb_build_object('id',rid);
end $$;
revoke all on function public.velnqo_submit_enquiry(jsonb) from public, anon, authenticated;
grant execute on function public.velnqo_submit_enquiry(jsonb) to anon, authenticated;
create index if not exists velnqo_enquiry_created_idx on velnqo_private.requests(request_type,created_at);
create index if not exists velnqo_enquiry_email_idx on velnqo_private.requests(request_type,customer_email,created_at);
commit;
notify pgrst, 'reload schema';
select public.velnqo_enquiry_available() as enquiries_enabled,
  (select allow_real_requests from velnqo_private.launch_settings where id=true) as full_orders_enabled;
-- Expected: true, false.
-- To pause enquiries later:
-- update velnqo_private.enquiry_settings set active=false where id=true;
