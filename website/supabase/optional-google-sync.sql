-- OPTIONAL, only after V8 migration. Setup remains disabled until owner configures a private Google Sheet.
-- Do not share the resulting token in chat, source, spreadsheet cells or public links.
begin;
create table if not exists velnqo_private.google_sync_config (
 id boolean primary key default true check(id),
 token text not null,
 active boolean not null default false
);
alter table velnqo_private.google_sync_config enable row level security;
revoke all on velnqo_private.google_sync_config from public,anon,authenticated;
insert into velnqo_private.google_sync_config(id,token,active)
values(true,replace(gen_random_uuid()::text,'-','')||replace(gen_random_uuid()::text,'-',''),false)
on conflict(id) do nothing;
alter table velnqo_private.requests add column if not exists modified_at timestamptz not null default now();
create or replace function velnqo_private.stamp_request_modified()
returns trigger language plpgsql set search_path='' as $$
begin new.modified_at:=clock_timestamp(); return new; end $$;
revoke all on function velnqo_private.stamp_request_modified() from public,anon,authenticated;
drop trigger if exists velnqo_request_stamp on velnqo_private.requests;
create trigger velnqo_request_stamp before insert or update on velnqo_private.requests
for each row execute function velnqo_private.stamp_request_modified();
create index if not exists velnqo_sync_modified_idx on velnqo_private.requests(modified_at,id) where sync_consent;
create or replace function public.velnqo_google_sync(p_token text,p_after timestamptz,p_after_id uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if p_token is null or length(p_token)<>64 or not exists(select 1 from velnqo_private.google_sync_config where id=true and active and token=p_token)
 then raise sqlstate '42501' using message='Sync unavailable';end if;
 return coalesce((select jsonb_agg(jsonb_build_object(
  'id',r.id,'created_at',r.created_at,'modified_at',r.modified_at,'name',r.customer_name,'email',r.customer_email,
  'status',r.status,'payment_preference',r.payment_preference,'verified',r.customer_user_id is not null,
  'items',(select jsonb_agg(i-'artwork') from jsonb_array_elements(r.items) i)
  ) order by r.modified_at,r.id)
  from (select * from velnqo_private.requests where sync_consent and request_type='enquiry'
   and (modified_at,id)>(coalesce(p_after,'1970-01-01'::timestamptz),coalesce(p_after_id,'00000000-0000-0000-0000-000000000000'::uuid))
   order by modified_at,id limit 200) r),'[]'::jsonb);
end $$;
revoke all on function public.velnqo_google_sync(text,timestamptz,uuid) from public,anon,authenticated;
grant execute on function public.velnqo_google_sync(text,timestamptz,uuid) to anon,authenticated;
commit;
notify pgrst,'reload schema';
-- Owner only: view the token and put it in private Apps Script Script Properties.
select token,active from velnqo_private.google_sync_config where id=true;
-- Enable only after private Sheet & Apps Script configured:
-- update velnqo_private.google_sync_config set active=true where id=true;
-- Pause:
-- update velnqo_private.google_sync_config set active=false where id=true;
