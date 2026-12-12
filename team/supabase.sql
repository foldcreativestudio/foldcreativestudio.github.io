-- =====================================================================
--  FOLD Studio — Team app database (Supabase / Postgres)
--  Paste ALL of this file into: Supabase > SQL Editor > New query > Run
--  Safe to run once on a fresh project.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------- Types ----------
do $$ begin
  create type public.user_role as enum ('admin','finance','member');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.task_status as enum ('new','todo','in_progress','review','revisions','delivered','cancelled');
exception when duplicate_object then null; end $$;

-- ---------- Tables ----------
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text not null default '',
  email       text,
  job_title   text not null default '',          -- e.g. Creative Designer
  department  text not null default 'design',    -- design | motion | video | marketing | sales | print | management
  role        public.user_role not null default 'member',
  color       text not null default '#5B00FF',
  active      boolean not null default false,
  created_at  timestamptz not null default now()
);

-- Admin adds a member here first, then the app creates the login.
create table if not exists public.invites (
  email       text primary key,
  full_name   text not null,
  job_title   text not null default '',
  department  text not null default 'design',
  role        public.user_role not null default 'member',
  color       text not null default '#5B00FF',
  created_at  timestamptz not null default now()
);

create table if not exists public.clients (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  company     text,
  phone       text,
  country     text default 'مصر',
  industry    text,
  notes       text,
  source      text not null default 'manual',    -- manual | brief
  created_by  uuid references public.profiles(id) on delete set null,
  created_at  timestamptz not null default now()
);

create table if not exists public.tasks (
  id            uuid primary key default gen_random_uuid(),
  client_id     uuid references public.clients(id) on delete set null,
  title         text not null,
  service       text not null default 'other',   -- packaging | identity | social | motion | aiad | mockup | print | other
  description   text,
  assignee_id   uuid references public.profiles(id) on delete set null,
  status        public.task_status not null default 'todo',
  priority      smallint not null default 2,     -- 1 urgent, 2 normal, 3 low
  duration_min  integer,                         -- countdown length, starts when the task starts
  deadline      timestamptz,                     -- fixed delivery time (or computed at start)
  started_at    timestamptz,
  delivered_at  timestamptz,
  drive_url     text,
  brief         jsonb,
  source        text not null default 'manual',  -- manual | brief
  warned_24h    boolean not null default false,
  warned_late   boolean not null default false,
  created_by    uuid references public.profiles(id) on delete set null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists tasks_assignee_idx on public.tasks(assignee_id);
create index if not exists tasks_status_idx on public.tasks(status);
create index if not exists tasks_client_idx on public.tasks(client_id);

-- Money is in its own table so only admin + finance can ever read it.
create table if not exists public.task_finance (
  task_id     uuid primary key references public.tasks(id) on delete cascade,
  price       numeric not null default 0,
  paid        numeric not null default 0,
  currency    text not null default 'EGP',
  notes       text,
  updated_at  timestamptz not null default now()
);

create table if not exists public.task_files (
  id          uuid primary key default gen_random_uuid(),
  task_id     uuid not null references public.tasks(id) on delete cascade,
  path        text not null,
  name        text not null,
  size        bigint,
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at  timestamptz not null default now()
);

create table if not exists public.task_comments (
  id          uuid primary key default gen_random_uuid(),
  task_id     uuid not null references public.tasks(id) on delete cascade,
  author_id   uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  body        text not null check (length(body) between 1 and 4000),
  created_at  timestamptz not null default now()
);

create table if not exists public.notifications (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  task_id     uuid references public.tasks(id) on delete cascade,
  kind        text not null,
  title       text not null,
  body        text,
  read        boolean not null default false,
  created_at  timestamptz not null default now()
);
create index if not exists notif_user_idx on public.notifications(user_id, read);

create table if not exists public.activity (
  id          uuid primary key default gen_random_uuid(),
  task_id     uuid references public.tasks(id) on delete cascade,
  actor_id    uuid references public.profiles(id) on delete set null,
  action      text not null,
  detail      text,
  created_at  timestamptz not null default now()
);

-- ---------- Helper functions ----------
create or replace function public.my_role() returns public.user_role
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid() and active
$$;

create or replace function public.is_active() returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.profiles where id = auth.uid() and active)
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.my_role() = 'admin', false)
$$;

create or replace function public.is_manager() returns boolean   -- admin or finance (Ahmed)
language sql stable security definer set search_path = public as $$
  select coalesce(public.my_role() in ('admin','finance'), false)
$$;

create or replace function public.notify(p_user uuid, p_task uuid, p_kind text, p_title text, p_body text)
returns void language sql security definer set search_path = public as $$
  insert into public.notifications(user_id, task_id, kind, title, body)
  select p_user, p_task, p_kind, p_title, p_body where p_user is not null
$$;

create or replace function public.notify_managers(p_task uuid, p_kind text, p_title text, p_body text, p_except uuid)
returns void language sql security definer set search_path = public as $$
  insert into public.notifications(user_id, task_id, kind, title, body)
  select id, p_task, p_kind, p_title, p_body from public.profiles
  where active and role in ('admin','finance') and id is distinct from p_except
$$;

-- ---------- New login -> profile ----------
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare inv public.invites%rowtype; first_user boolean;
begin
  select not exists(select 1 from public.profiles) into first_user;
  select * into inv from public.invites where lower(email) = lower(new.email);
  if first_user then
    insert into public.profiles(id, full_name, email, job_title, department, role, active)
    values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)),
            new.email, coalesce(new.raw_user_meta_data->>'job_title','Creative Director'),
            'management', 'admin', true);
  elsif inv.email is not null then
    insert into public.profiles(id, full_name, email, job_title, department, role, color, active)
    values (new.id, inv.full_name, new.email, inv.job_title, inv.department, inv.role, inv.color, true);
    delete from public.invites where email = inv.email;
  else
    -- Not invited: account exists but sees nothing until the admin activates it.
    insert into public.profiles(id, full_name, email, active)
    values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)), new.email, false);
  end if;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- Members may only change their own name/colour.
create or replace function public.guard_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or public.is_admin() then return new; end if;
  if new.role is distinct from old.role or new.active is distinct from old.active
     or new.job_title is distinct from old.job_title or new.department is distinct from old.department
     or new.email is distinct from old.email then
    raise exception 'only the admin can change role, job or status';
  end if;
  return new;
end $$;
drop trigger if exists guard_profile on public.profiles;
create trigger guard_profile before update on public.profiles
for each row execute function public.guard_profile();

-- ---------- Task rules ----------
create or replace function public.tasks_before() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.updated_at := now();
  if tg_op = 'INSERT' then
    new.created_by := coalesce(new.created_by, auth.uid());
  end if;

  if tg_op = 'UPDATE' and auth.uid() is not null and not public.is_manager()
     and coalesce(current_setting('fold.system', true), '') <> '1' then
    -- Members: only the person the task is with can move it, and only status / start / drive link.
    if old.assignee_id is distinct from auth.uid() then
      raise exception 'this task is not assigned to you';
    end if;
    if new.title is distinct from old.title or new.client_id is distinct from old.client_id
       or new.assignee_id is distinct from old.assignee_id or new.deadline is distinct from old.deadline and old.started_at is not null
       or new.duration_min is distinct from old.duration_min or new.priority is distinct from old.priority
       or new.service is distinct from old.service or new.brief is distinct from old.brief
       or new.description is distinct from old.description then
      raise exception 'only the admin can edit task details';
    end if;
    if new.status = 'delivered' then
      raise exception 'only the admin marks a task delivered';
    end if;
  end if;

  -- Start the countdown.
  if new.status = 'in_progress' and new.started_at is null then
    new.started_at := now();
  end if;
  if new.started_at is not null and new.deadline is null and new.duration_min is not null then
    new.deadline := new.started_at + make_interval(mins => new.duration_min);
  end if;

  if new.status = 'delivered' and (tg_op = 'INSERT' or old.status <> 'delivered') then
    new.delivered_at := now();
  elsif new.status <> 'delivered' then
    new.delivered_at := null;
  end if;

  if tg_op = 'UPDATE' and new.deadline is distinct from old.deadline then
    new.warned_24h := false; new.warned_late := false;
  end if;
  return new;
end $$;
drop trigger if exists tasks_before on public.tasks;
create trigger tasks_before before insert or update on public.tasks
for each row execute function public.tasks_before();

create or replace function public.status_label(s public.task_status) returns text
language sql immutable as $$
  select case s when 'new' then 'جديدة' when 'todo' then 'لسه مبدأتش' when 'in_progress' then 'شغالة'
    when 'review' then 'مراجعة' when 'revisions' then 'تعديلات' when 'delivered' then 'اتسلمت'
    else 'ملغية' end
$$;

create or replace function public.tasks_after() returns trigger
language plpgsql security definer set search_path = public as $$
declare actor uuid := auth.uid(); aname text;
begin
  select full_name into aname from public.profiles where id = actor;
  if tg_op = 'INSERT' then
    insert into public.activity(task_id, actor_id, action, detail) values (new.id, actor, 'created', new.title);
    if new.assignee_id is not null and new.assignee_id is distinct from actor then
      perform public.notify(new.assignee_id, new.id, 'assigned', 'مهمة جديدة معاك', new.title);
    end if;
    if new.source = 'brief' then
      perform public.notify_managers(new.id, 'brief', 'بريف جديد وصل', new.title, null);
    end if;
    return new;
  end if;

  if new.assignee_id is distinct from old.assignee_id then
    insert into public.activity(task_id, actor_id, action, detail)
    values (new.id, actor, 'assigned', (select full_name from public.profiles where id = new.assignee_id));
    if new.assignee_id is not null and new.assignee_id is distinct from actor then
      perform public.notify(new.assignee_id, new.id, 'assigned', 'مهمة جديدة معاك', new.title);
    end if;
  end if;

  if new.status is distinct from old.status then
    insert into public.activity(task_id, actor_id, action, detail)
    values (new.id, actor, 'status', public.status_label(new.status));
    if new.status in ('review','in_progress') then
      perform public.notify_managers(new.id, 'status',
        coalesce(aname,'') || ': ' || public.status_label(new.status), new.title, actor);
    elsif new.status in ('revisions','delivered') and new.assignee_id is distinct from actor then
      perform public.notify(new.assignee_id, new.id, 'status',
        case when new.status = 'revisions' then 'المهمة رجعت بتعديلات' else 'المهمة اتسلمت للعميل' end, new.title);
    end if;
  end if;

  if new.deadline is distinct from old.deadline and new.deadline is not null and old.started_at is not null then
    perform public.notify(new.assignee_id, new.id, 'deadline', 'ميعاد التسليم اتغير', new.title);
  end if;
  return new;
end $$;
drop trigger if exists tasks_after on public.tasks;
create trigger tasks_after after insert or update on public.tasks
for each row execute function public.tasks_after();

create or replace function public.comments_after() returns trigger
language plpgsql security definer set search_path = public as $$
declare t public.tasks%rowtype; aname text;
begin
  select * into t from public.tasks where id = new.task_id;
  select full_name into aname from public.profiles where id = new.author_id;
  if t.assignee_id is distinct from new.author_id then
    perform public.notify(t.assignee_id, t.id, 'comment', 'تعليق من ' || coalesce(aname,''), left(new.body, 140));
  end if;
  perform public.notify_managers(t.id, 'comment', 'تعليق من ' || coalesce(aname,''), left(new.body, 140), new.author_id);
  return new;
end $$;
drop trigger if exists comments_after on public.task_comments;
create trigger comments_after after insert on public.task_comments
for each row execute function public.comments_after();

-- Deadline warnings: 24h before and when late. Runs every 15 min (pg_cron) and on app open.
create or replace function public.check_deadlines() returns integer
language plpgsql security definer set search_path = public as $$
declare r record; n integer := 0;
begin
  perform set_config('fold.system', '1', true);
  for r in select * from public.tasks
           where status not in ('delivered','cancelled') and deadline is not null
             and not warned_24h and deadline < now() + interval '24 hours' and deadline > now()
  loop
    perform public.notify(r.assignee_id, r.id, 'deadline', 'باقي أقل من 24 ساعة على التسليم', r.title);
    perform public.notify_managers(r.id, 'deadline', 'تسليم خلال 24 ساعة', r.title, r.assignee_id);
    update public.tasks set warned_24h = true where id = r.id;
    n := n + 1;
  end loop;
  for r in select * from public.tasks
           where status not in ('delivered','cancelled') and deadline is not null
             and not warned_late and deadline < now()
  loop
    perform public.notify(r.assignee_id, r.id, 'late', 'المهمة اتأخرت عن ميعادها', r.title);
    perform public.notify_managers(r.id, 'late', 'مهمة متأخرة', r.title, r.assignee_id);
    update public.tasks set warned_late = true, warned_24h = true where id = r.id;
    n := n + 1;
  end loop;
  perform set_config('fold.system', '', true);
  return n;
end $$;

-- ---------- Brief from the website -> new task (works without login) ----------
create or replace function public.submit_brief(p jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare cid uuid; tid uuid; v_name text; v_phone text; v_title text;
begin
  if p is null or length(p::text) > 60000 then raise exception 'brief too large'; end if;
  v_name  := left(coalesce(nullif(trim(p->>'name'),''), 'عميل'), 120);
  v_phone := left(regexp_replace(coalesce(p->>'phone',''), '[^0-9+]', '', 'g'), 20);
  -- simple flood guard: max 5 briefs per phone per day
  if (select count(*) from public.tasks t join public.clients c on c.id = t.client_id
      where c.phone = v_phone and t.source = 'brief' and t.created_at > now() - interval '1 day') >= 5 then
    raise exception 'too many briefs';
  end if;
  select id into cid from public.clients where v_phone <> '' and phone = v_phone limit 1;
  if cid is null then
    insert into public.clients(name, company, phone, country, industry, source)
    values (v_name, left(p->>'company',120), v_phone, left(p->>'country',60), left(p->>'industry',80), 'brief')
    returning id into cid;
  end if;
  v_title := left(coalesce(nullif(p->>'title',''), 'بريف: ' || coalesce(nullif(p->>'company',''), v_name)), 160);
  insert into public.tasks(client_id, title, service, status, brief, source, description)
  values (cid, v_title, left(coalesce(p->>'service','other'),40), 'new', p, 'brief', left(p->>'summary', 8000))
  returning id into tid;
  return tid;
end $$;

-- ---------- Row level security ----------
alter table public.profiles      enable row level security;
alter table public.invites       enable row level security;
alter table public.clients       enable row level security;
alter table public.tasks         enable row level security;
alter table public.task_finance  enable row level security;
alter table public.task_files    enable row level security;
alter table public.task_comments enable row level security;
alter table public.notifications enable row level security;
alter table public.activity      enable row level security;

-- profiles
drop policy if exists p_sel on public.profiles;
create policy p_sel on public.profiles for select to authenticated using (public.is_active() or id = auth.uid());
drop policy if exists p_upd on public.profiles;
create policy p_upd on public.profiles for update to authenticated using (id = auth.uid() or public.is_admin());
drop policy if exists p_del on public.profiles;
create policy p_del on public.profiles for delete to authenticated using (public.is_admin() and id <> auth.uid());

-- invites
drop policy if exists i_all on public.invites;
create policy i_all on public.invites for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- clients: everyone active reads, admin + finance write
drop policy if exists c_sel on public.clients;
create policy c_sel on public.clients for select to authenticated using (public.is_active());
drop policy if exists c_ins on public.clients;
create policy c_ins on public.clients for insert to authenticated with check (public.is_manager());
drop policy if exists c_upd on public.clients;
create policy c_upd on public.clients for update to authenticated using (public.is_manager());
drop policy if exists c_del on public.clients;
create policy c_del on public.clients for delete to authenticated using (public.is_admin());

-- tasks: everyone active sees all tasks and who has them
drop policy if exists t_sel on public.tasks;
create policy t_sel on public.tasks for select to authenticated using (public.is_active());
drop policy if exists t_ins on public.tasks;
create policy t_ins on public.tasks for insert to authenticated with check (public.is_manager());
drop policy if exists t_upd on public.tasks;
create policy t_upd on public.tasks for update to authenticated
  using (public.is_manager() or (public.is_active() and assignee_id = auth.uid()));
drop policy if exists t_del on public.tasks;
create policy t_del on public.tasks for delete to authenticated using (public.is_admin());

-- money: admin + finance only
drop policy if exists f_all on public.task_finance;
create policy f_all on public.task_finance for all to authenticated using (public.is_manager()) with check (public.is_manager());

-- files
drop policy if exists fl_sel on public.task_files;
create policy fl_sel on public.task_files for select to authenticated using (public.is_active());
drop policy if exists fl_ins on public.task_files;
create policy fl_ins on public.task_files for insert to authenticated with check (public.is_active() and uploaded_by = auth.uid());
drop policy if exists fl_del on public.task_files;
create policy fl_del on public.task_files for delete to authenticated using (uploaded_by = auth.uid() or public.is_admin());

-- comments
drop policy if exists cm_sel on public.task_comments;
create policy cm_sel on public.task_comments for select to authenticated using (public.is_active());
drop policy if exists cm_ins on public.task_comments;
create policy cm_ins on public.task_comments for insert to authenticated with check (public.is_active() and author_id = auth.uid());
drop policy if exists cm_del on public.task_comments;
create policy cm_del on public.task_comments for delete to authenticated using (author_id = auth.uid() or public.is_admin());

-- notifications: only your own
drop policy if exists n_sel on public.notifications;
create policy n_sel on public.notifications for select to authenticated using (user_id = auth.uid());
drop policy if exists n_upd on public.notifications;
create policy n_upd on public.notifications for update to authenticated using (user_id = auth.uid());
drop policy if exists n_del on public.notifications;
create policy n_del on public.notifications for delete to authenticated using (user_id = auth.uid());

-- activity
drop policy if exists a_sel on public.activity;
create policy a_sel on public.activity for select to authenticated using (public.is_active());

-- grants (Supabase gives these by default; repeated here to be explicit)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
revoke all on public.invites from anon;
grant execute on function public.submit_brief(jsonb) to anon, authenticated;
grant execute on function public.check_deadlines() to authenticated;

-- ---------- Realtime (live updates + notifications) ----------
do $$ begin
  alter publication supabase_realtime add table public.notifications, public.tasks;
exception when others then null; end $$;

-- ---------- File storage bucket ----------
do $$ begin
  insert into storage.buckets(id, name, public) values ('task-files','task-files', false)
  on conflict (id) do nothing;
exception when others then null; end $$;

drop policy if exists "fold files read" on storage.objects;
create policy "fold files read" on storage.objects for select to authenticated
  using (bucket_id = 'task-files' and public.is_active());
drop policy if exists "fold files write" on storage.objects;
create policy "fold files write" on storage.objects for insert to authenticated
  with check (bucket_id = 'task-files' and public.is_active());
drop policy if exists "fold files delete" on storage.objects;
create policy "fold files delete" on storage.objects for delete to authenticated
  using (bucket_id = 'task-files' and (owner = auth.uid() or public.is_admin()));

-- ---------- Deadline checker every 15 minutes ----------
do $$ begin
  create extension if not exists pg_cron;
  perform cron.schedule('fold-deadlines', '*/15 * * * *', 'select public.check_deadlines()');
exception when others then raise notice 'pg_cron not available; deadlines are checked when the app opens'; end $$;

-- =====================================================================
--  Team chat: "general" room for everyone + private rooms "dm:<idA>:<idB>"
-- =====================================================================
create table if not exists public.messages (
  id          uuid primary key default gen_random_uuid(),
  room        text not null check (room = 'general' or room ~ '^dm:[0-9a-f-]{36}:[0-9a-f-]{36}$'),
  sender_id   uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  body        text not null default '' check (length(body) <= 4000),
  file_path   text,
  file_name   text,
  file_type   text,
  created_at  timestamptz not null default now(),
  check (length(body) > 0 or file_path is not null)
);
create index if not exists messages_room_idx on public.messages(room, created_at desc);

create table if not exists public.chat_reads (
  user_id     uuid not null references public.profiles(id) on delete cascade,
  room        text not null,
  last_read   timestamptz not null default now(),
  primary key (user_id, room)
);

create or replace function public.can_room(p_room text) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_active() and (p_room = 'general'
    or (p_room like 'dm:%' and position(auth.uid()::text in p_room) > 0))
$$;

create or replace function public.chat_unread() returns table(room text, n bigint)
language sql stable security definer set search_path = public as $$
  select m.room, count(*) from public.messages m
  left join public.chat_reads r on r.user_id = auth.uid() and r.room = m.room
  where public.can_room(m.room) and m.sender_id <> auth.uid()
    and m.created_at > coalesce(r.last_read, (select created_at from public.profiles where id = auth.uid()))
  group by m.room
$$;

alter table public.messages   enable row level security;
alter table public.chat_reads enable row level security;
drop policy if exists m_sel on public.messages;
create policy m_sel on public.messages for select to authenticated using (public.can_room(room));
drop policy if exists m_ins on public.messages;
create policy m_ins on public.messages for insert to authenticated with check (sender_id = auth.uid() and public.can_room(room));
drop policy if exists m_del on public.messages;
create policy m_del on public.messages for delete to authenticated using (sender_id = auth.uid() or public.is_admin());
drop policy if exists r_all on public.chat_reads;
create policy r_all on public.chat_reads for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update, delete on public.messages, public.chat_reads to authenticated;
grant execute on function public.chat_unread() to authenticated;

do $$ begin
  alter publication supabase_realtime add table public.messages;
exception when others then null; end $$;

-- ---------- Lock internal helpers away from the public API ----------
revoke execute on function public.notify(uuid, uuid, text, text, text) from public, anon, authenticated;
revoke execute on function public.notify_managers(uuid, text, text, text, uuid) from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.check_deadlines() from public, anon;
grant execute on function public.check_deadlines() to authenticated;
