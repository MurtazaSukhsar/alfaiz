-- Website visitor statistics for the admin "Website visitors" page.
-- Run once in Supabase (SQL editor) for project gwtpayzrhcgvdppmcixy. Safe to run again.
-- Adds one table (page_views) and two functions:
--   track_view()  - the website calls it for each page opened (anonymous; validates and limits input)
--   site_stats()  - the admin page calls it; only logins listed in public.admins get an answer

create table if not exists public.page_views (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  path text not null check (char_length(path) between 1 and 300),
  visitor uuid not null,
  session uuid not null,
  referrer text check (char_length(referrer) <= 120),
  source text check (char_length(source) <= 40),
  device text check (device in ('mobile', 'tablet', 'desktop')),
  tz text check (char_length(tz) <= 60),
  new_visitor boolean not null default false
);
create index if not exists page_views_at_idx on public.page_views (at);
create index if not exists page_views_visitor_at_idx on public.page_views (visitor, at);

alter table public.page_views enable row level security;
-- No policies: nobody reads or writes the table directly.
revoke all on public.page_views from anon, authenticated;

create or replace function public.track_view(
  p_path text, p_visitor uuid, p_session uuid,
  p_referrer text default null, p_source text default null, p_device text default null,
  p_tz text default null, p_new boolean default false
) returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_path is null or p_visitor is null or p_session is null then return; end if;
  if left(p_path, 1) <> '/' or p_path like '/admin%' then return; end if;
  -- flood guard: one browser can log at most 300 views an hour
  if (select count(*) from public.page_views v where v.visitor = p_visitor and v.at > now() - interval '1 hour') >= 300 then
    return;
  end if;
  insert into public.page_views (path, visitor, session, referrer, source, device, tz, new_visitor)
  values (
    left(p_path, 300), p_visitor, p_session,
    nullif(left(lower(coalesce(p_referrer, '')), 120), ''),
    nullif(left(lower(coalesce(p_source, '')), 40), ''),
    case when p_device in ('mobile', 'tablet', 'desktop') then p_device end,
    nullif(left(coalesce(p_tz, ''), 60), ''),
    coalesce(p_new, false)
  );
end;
$$;
revoke all on function public.track_view(text, uuid, uuid, text, text, text, text, boolean) from public;
grant execute on function public.track_view(text, uuid, uuid, text, text, text, text, boolean) to anon, authenticated;

create or replace function public.site_stats(p_from timestamptz, p_to timestamptz, p_bucket text default 'day', p_tz text default 'Asia/Dubai')
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  r jsonb;
  b text := case when p_bucket = 'hour' then 'hour' else 'day' end;
  z text := coalesce(nullif(p_tz, ''), 'Asia/Dubai');
begin
  if not public.is_admin() then
    raise exception 'Only admins can see website visitors.' using errcode = '42501';
  end if;
  with v as (
    select * from public.page_views where at >= p_from and at < p_to
  )
  select jsonb_build_object(
    'visitors', (select count(distinct visitor) from v),
    'sessions', (select count(distinct session) from v),
    'views', (select count(*) from v),
    'new_visitors', (select count(distinct visitor) from v where new_visitor),
    'series', coalesce((
      select jsonb_agg(jsonb_build_object('t', s.t, 'visitors', s.visitors, 'views', s.views) order by s.t)
      from (select date_trunc(b, at at time zone z) as t, count(distinct visitor) as visitors, count(*) as views from v group by 1) s
    ), '[]'::jsonb),
    'pages', coalesce((
      select jsonb_agg(jsonb_build_object('path', s.path, 'views', s.views, 'visitors', s.visitors) order by s.views desc)
      from (select path, count(*) as views, count(distinct visitor) as visitors from v group by path order by 2 desc limit 20) s
    ), '[]'::jsonb),
    'sources', coalesce((
      select jsonb_agg(jsonb_build_object('source', s.source, 'sessions', s.sessions) order by s.sessions desc)
      from (select coalesce(source, 'direct') as source, count(distinct session) as sessions from v group by 1 order by 2 desc limit 10) s
    ), '[]'::jsonb),
    'devices', coalesce((
      select jsonb_agg(jsonb_build_object('device', s.device, 'visitors', s.visitors) order by s.visitors desc)
      from (select coalesce(device, 'unknown') as device, count(distinct visitor) as visitors from v group by 1) s
    ), '[]'::jsonb),
    'zones', coalesce((
      select jsonb_agg(jsonb_build_object('tz', s.tz, 'visitors', s.visitors) order by s.visitors desc)
      from (select coalesce(tz, 'unknown') as tz, count(distinct visitor) as visitors from v group by 1 order by 2 desc limit 10) s
    ), '[]'::jsonb),
    'first', (select min(at) from public.page_views)
  ) into r;
  return r;
end;
$$;
revoke all on function public.site_stats(timestamptz, timestamptz, text, text) from public;
grant execute on function public.site_stats(timestamptz, timestamptz, text, text) to authenticated;
