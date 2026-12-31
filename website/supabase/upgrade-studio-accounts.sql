-- VELNQO V8: customer profile + private design enquiry. No real sale/COD/payment.
-- Run ONLY after V7 setup and enable-enquiries.sql. No privileged key in browser.
begin;
alter table velnqo_private.requests add column if not exists customer_user_id uuid references auth.users(id) on delete set null;
alter table velnqo_private.requests add column if not exists sync_consent boolean not null default false;
alter table velnqo_private.requests add column if not exists payment_preference text not null default 'Not specified';
create table if not exists velnqo_private.customer_profiles(
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check(length(full_name) between 2 and 80),
  updated_at timestamptz not null default now()
);
alter table velnqo_private.customer_profiles enable row level security;
revoke all on velnqo_private.customer_profiles from public,anon,authenticated;
create index if not exists velnqo_requests_customer_idx on velnqo_private.requests(customer_user_id,created_at desc);
create or replace function public.velnqo_studio_available()
returns boolean language sql stable security definer set search_path='' as $$
 select public.velnqo_enquiry_available()
$$;
revoke all on function public.velnqo_studio_available() from public,anon,authenticated;
grant execute on function public.velnqo_studio_available() to anon,authenticated;

create or replace function velnqo_private.verified_customer_email()
returns text language sql stable security definer set search_path='' as $$
 select lower(email) from auth.users where id=auth.uid() and email_confirmed_at is not null
$$;
revoke all on function velnqo_private.verified_customer_email() from public,anon,authenticated;

create or replace function public.velnqo_customer_profile()
returns jsonb language plpgsql security definer set search_path='' as $$
declare em text:=velnqo_private.verified_customer_email();
begin
 if em is null then raise exception 'Sign in with a verified email'; end if;
 return jsonb_build_object('email',em,'name',coalesce((select full_name from velnqo_private.customer_profiles where user_id=auth.uid()),''));
end $$;
create or replace function public.velnqo_customer_save_profile(p_name text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare em text:=velnqo_private.verified_customer_email(); nm text:=btrim(coalesce(p_name,''));
begin
 if em is null or length(nm) not between 2 and 80 then raise exception 'Invalid profile'; end if;
 insert into velnqo_private.customer_profiles(user_id,full_name) values(auth.uid(),nm)
 on conflict(user_id) do update set full_name=excluded.full_name,updated_at=now();
 return jsonb_build_object('email',em,'name',nm);
end $$;
create or replace function public.velnqo_customer_requests()
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if velnqo_private.verified_customer_email() is null then raise exception 'Sign in with a verified email'; end if;
 return coalesce((select jsonb_agg(jsonb_build_object('id',r.id,'created_at',r.created_at,'status',r.status,'items',r.items,'payment_preference',r.payment_preference) order by r.created_at desc)
 from (select * from velnqo_private.requests where customer_user_id=auth.uid() order by created_at desc limit 50) r),'[]'::jsonb);
end $$;
revoke all on function public.velnqo_customer_profile(),public.velnqo_customer_save_profile(text),public.velnqo_customer_requests() from public,anon,authenticated;
grant execute on function public.velnqo_customer_profile(),public.velnqo_customer_save_profile(text),public.velnqo_customer_requests() to authenticated;

create or replace function public.velnqo_submit_studio_enquiry(p jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare nm text:=btrim(coalesce(p->>'name','')); em text:=lower(btrim(coalesce(p->>'email','')));
  details text:=btrim(coalesce(p->>'notes','')); pref text:=coalesce(p->>'payment_preference','Not specified');
  req uuid; rid uuid; item jsonb; items jsonb:='[]'::jsonb; uid uuid:=auth.uid(); verified text;
begin
 if not public.velnqo_studio_available() then raise exception 'Enquiries paused'; end if;
 if uid is not null then
  verified:=velnqo_private.verified_customer_email(); if verified is null or verified<>em then raise exception 'Verified account email required'; end if;
 end if;
 if p is null or jsonb_typeof(p)<>'object' or octet_length(p::text)>650000
 or length(nm) not between 2 and 80 or length(em) not between 5 and 150 or em !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
 or length(details)>500 or pref not in ('Not specified','COD requested','Online requested')
 or (p->'consent') is distinct from 'true'::jsonb or coalesce(p->>'website','')<>''
 or coalesce(p->>'request_key','') !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
 or jsonb_typeof(p->'items') is distinct from 'array'
 then raise exception 'Invalid request'; end if;
 if jsonb_array_length(p->'items') not between 1 and 5 then raise exception 'Choose 1 to 5 items'; end if;
 req:=(p->>'request_key')::uuid;
 for item in select value from jsonb_array_elements(p->'items') loop
   if jsonb_typeof(item)<>'object' or coalesce(item->>'code','') !~ '^(p([0-9]|1[01])|box)$'
     or length(btrim(coalesce(item->>'name',''))) not between 1 and 120
     or coalesce(item->>'qty','') !~ '^([1-9]|[1-9][0-9]|100)$'
     or length(coalesce(item->>'variant',''))>160 or length(coalesce(item->>'colour',''))>80
     or length(coalesce(item->>'message',''))>160
     or length(coalesce(item->>'artwork',''))>100000
     or (coalesce(item->>'artwork','')<>'' and item->>'artwork' !~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$')
     then raise exception 'Invalid item details'; end if;
   items:=items||jsonb_build_array(jsonb_build_object('code',item->>'code','name',item->>'name','qty',(item->>'qty')::integer,'variant',coalesce(item->>'variant',''),'colour',coalesce(item->>'colour',''),'message',coalesce(item->>'message',''),'artwork',coalesce(item->>'artwork','')));
 end loop;
 -- Same lock/rate caps as V7 enquiry endpoint.
 perform pg_advisory_xact_lock(17711012);
 select id into rid from velnqo_private.requests where request_key=req and customer_email=em
 and request_type='enquiry' and customer_user_id is not distinct from uid;
 if rid is not null then return jsonb_build_object('id',rid);end if;
 if (select count(*) from velnqo_private.requests where request_type='enquiry' and created_at>now()-interval '24 hours')>=50
 then raise exception 'Daily request limit reached';end if;
 if (select count(*) from velnqo_private.requests where request_type='enquiry' and customer_email=em and created_at>now()-interval '1 hour')>=3
 then raise exception 'Please wait before submitting again';end if;
 insert into velnqo_private.requests(customer_name,customer_email,customer_phone,city,pin,notes,items,request_key,request_type,customer_user_id,payment_preference,sync_consent)
 values(nm,em,'','','',details,items,req,'enquiry',uid,pref,true) returning id into rid;
 return jsonb_build_object('id',rid);
end $$;
revoke all on function public.velnqo_submit_studio_enquiry(jsonb) from public,anon,authenticated;
grant execute on function public.velnqo_submit_studio_enquiry(jsonb) to anon,authenticated;
-- Only enquiries are live. Full checkout stays disabled.
update velnqo_private.launch_settings set allow_real_requests=false where id=true;
commit;
notify pgrst,'reload schema';
select public.velnqo_studio_available() as studio_enquiries_enabled,
 (select allow_real_requests from velnqo_private.launch_settings where id=true) as full_orders_enabled;
