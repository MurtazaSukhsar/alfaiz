-- Auto-redeploy Vercel when Supabase content changes (debounced: max 1 deploy / 5 min)
-- 1) Replace PASTE_USER / PASTE_REPO / PASTE_GITHUB_TOKEN below, then run this whole file in Supabase SQL Editor.
create extension if not exists pg_net;
create extension if not exists pg_cron;

create table if not exists public.deploy_state (id int primary key default 1, dirty boolean not null default false);
insert into public.deploy_state (id) values (1) on conflict do nothing;
alter table public.deploy_state enable row level security;  -- no policies = private

create or replace function public.mark_dirty() returns trigger language plpgsql security definer set search_path = public as $$
begin update public.deploy_state set dirty = true where id = 1; return null; end $$;

do $$ declare t text; begin
  foreach t in array array['products','collections','posts','site_content'] loop
    execute format('drop trigger if exists trg_mark_dirty on public.%I', t);
    execute format('create trigger trg_mark_dirty after insert or update or delete on public.%I for each statement execute function public.mark_dirty()', t);
  end loop;
end $$;

create or replace function public.fire_deploy() returns void language plpgsql security definer set search_path = public as $$
begin
  if (select dirty from public.deploy_state where id = 1) then
    perform net.http_post(url := 'https://api.github.com/repos/PASTE_USER/PASTE_REPO/dispatches', headers := jsonb_build_object('Authorization','Bearer PASTE_GITHUB_TOKEN','Accept','application/vnd.github+json','User-Agent','supabase'), body := '{"event_type":"supabase-update"}'::jsonb);
    update public.deploy_state set dirty = false where id = 1;
  end if;
end $$;

select cron.schedule('alfaiz-auto-deploy', '*/5 * * * *', 'select public.fire_deploy()');
