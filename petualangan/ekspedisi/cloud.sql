-- Pulau Pijar. Set the verifier from the private setup step, never the family code.
begin;
create schema if not exists pijar_private;
revoke all on schema pijar_private from public, anon, authenticated;
create table if not exists pijar_private.saves (
 slot integer primary key check (slot in (1,2)),
 verifier text not null check (verifier ~ '^[a-f0-9]{64}$'),
 rev integer not null default 0,
 body text, updated timestamptz
);
alter table pijar_private.saves enable row level security;
revoke all on pijar_private.saves from public, anon, authenticated;

create or replace function public.pijar_sync(p_slot integer,p_auth text,p_rev integer default null,p_body text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare r pijar_private.saves%rowtype;
begin
 if p_slot not in (1,2) or length(p_auth) is distinct from 64 then
   raise insufficient_privilege;
 end if;
 select * into r from pijar_private.saves where slot=p_slot
   and verifier=encode(sha256(convert_to(p_auth,'UTF8')),'hex') for update;
 if not found then raise insufficient_privilege; end if;
 if p_body is not null then
   if length(p_body) not between 40 and 48000 or p_body !~ '^[a-zA-Z0-9+/=]+$' then
     raise invalid_parameter_value;
   end if;
   if p_rev is distinct from r.rev then
     return jsonb_build_object('conflict',true,'rev',r.rev,'body',r.body,'updated',r.updated);
   end if;
   update pijar_private.saves set rev=rev+1,body=p_body,updated=now() where slot=p_slot returning * into r;
 end if;
 return jsonb_build_object('rev',r.rev,'body',r.body,'updated',r.updated);
end;
$$;
revoke all on function public.pijar_sync(integer,text,integer,text) from public,anon,authenticated;
grant execute on function public.pijar_sync(integer,text,integer,text) to anon;
notify pgrst, 'reload schema';
commit;
