-- Project view counter for the website (run once in Supabase > SQL Editor)
create table if not exists public.portfolio_views(
  item_id uuid primary key references public.portfolio_items(id) on delete cascade,
  views integer not null default 0,
  updated_at timestamptz not null default now());
alter table public.portfolio_views enable row level security;
drop policy if exists "views readable" on public.portfolio_views;
create policy "views readable" on public.portfolio_views for select using (true);
grant select on public.portfolio_views to anon, authenticated;

create or replace function public.view_project(p_id uuid) returns integer
language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  if not exists (select 1 from portfolio_items where id = p_id and published) then return null; end if;
  insert into portfolio_views(item_id, views) values (p_id, 1)
  on conflict (item_id) do update set views = portfolio_views.views + 1, updated_at = now()
  returning views into n;
  return n;
end $$;
revoke all on function public.view_project(uuid) from public;
grant execute on function public.view_project(uuid) to anon, authenticated;
