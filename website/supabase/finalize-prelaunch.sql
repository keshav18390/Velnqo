-- VELNQO final pre-launch database gate + owner permission.
-- Run in the project's SQL Editor AFTER setup.sql.
-- Create your own confirmed email/password user in Authentication > Users first.
-- No actual orders enabled by this script.
begin;
create table if not exists velnqo_private.launch_settings (
  id boolean primary key default true check (id),
  allow_real_requests boolean not null default false
);
alter table velnqo_private.launch_settings enable row level security;
revoke all on velnqo_private.launch_settings from public, anon, authenticated;
insert into velnqo_private.launch_settings(id,allow_real_requests) values(true,false)
  on conflict (id) do update set allow_real_requests=false;

-- Retain the validated, rate-limited original implementation in a private schema.
-- Safe to rerun after the move: the wrapper remains public.
do $$
begin
  if to_regprocedure('velnqo_private.velnqo_submit_request(jsonb)') is null then
    alter function public.velnqo_submit_request(jsonb) set schema velnqo_private;
  end if;
end $$;
revoke all on function velnqo_private.velnqo_submit_request(jsonb) from public, anon, authenticated;

create or replace function public.velnqo_submit_request(p jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare item jsonb;
begin
  if not coalesce((select allow_real_requests from velnqo_private.launch_settings where id=true),false) then
    if p is null or jsonb_typeof(p) <> 'object' or
       coalesce(p->>'name','') <> 'VELNQO SYSTEM TEST - DO NOT FULFIL' or
       coalesce(p->>'email','') <> 'velnqo-checkout-test@example.invalid' or
       coalesce(p->>'phone','') <> '0000000000' or
       coalesce(p->>'city','') <> 'TEST ONLY' or
       coalesce(p->>'pin','') <> '123456' or
       coalesce(p->>'notes','') <> 'Website checkout test only - no customer data.' or
       jsonb_typeof(coalesce(p->'items','null'::jsonb)) <> 'array'
    then raise exception 'Pre-launch: real customer requests are disabled'; end if;
    for item in select value from jsonb_array_elements(p->'items') loop
      if coalesce(item->>'name','') not like 'TEST %'
         or coalesce(item->>'artwork','') <> ''
         or coalesce(item->>'message','') <> 'Dummy request'
         or coalesce(item->>'variant','') not in ('Sample','M')
         or coalesce(item->>'colour','') not in ('Sample','Original')
      then raise exception 'Only dummy item data is accepted during pre-launch';end if;
    end loop;
  end if;
  return velnqo_private.velnqo_submit_request(p);
end $$;
revoke all on function public.velnqo_submit_request(jsonb) from public, anon, authenticated;
grant execute on function public.velnqo_submit_request(jsonb) to anon, authenticated;

-- Authorize the verified owner account if it has already been created.
insert into velnqo_private.admins(user_id)
select id from auth.users
where lower(email)='velnqo.11@gmail.com' and email_confirmed_at is not null
on conflict do nothing;
commit;

-- Verify status and owner authorization (no customer data returned).
select
  (select allow_real_requests from velnqo_private.launch_settings where id=true) as real_requests_enabled,
  exists(select 1 from velnqo_private.admins a join auth.users u on u.id=a.user_id where lower(u.email)='velnqo.11@gmail.com') as owner_authorized;

-- Expected: real_requests_enabled=false, owner_authorized=true.
-- If owner_authorized=false, create/confirm the owner Auth user and rerun this script.
-- Never set allow_real_requests=true until production abuse protection, terms,
-- actual products, private admin/non-admin access, backups, and checkout tests pass.
-- Do not share admin password or grant partner access without verifying their account.
