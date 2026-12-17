-- New-account offer: ONE free design, requested from the account within 5 days of signup.
create table if not exists public.free_designs (
  customer_id uuid primary key references public.customers(id) on delete cascade,
  task_id uuid references public.tasks(id) on delete set null,
  kind text, field text, details text,
  created_at timestamptz not null default now()
);
alter table public.free_designs enable row level security;
drop policy if exists free_designs_read on public.free_designs;
create policy free_designs_read on public.free_designs for select using (customer_id = auth.uid() or public.is_active());

alter table public.messages drop constraint if exists messages_room_check;
alter table public.messages add constraint messages_room_check check (room = any (array['general','consults','plans','free']) or room ~ '^dm:[0-9a-f-]{36}:[0-9a-f-]{36}$');
create or replace function public.can_room(p_room text) returns boolean language sql stable security definer set search_path to 'public' as $$
  select public.is_active() and (p_room in ('general', 'consults', 'plans', 'free')
    or (p_room like 'dm:%' and position(auth.uid()::text in p_room) > 0))
$$;

create or replace function public.my_free_design() returns jsonb language sql stable security definer set search_path to 'public' as $$
  select jsonb_build_object('signup', c.created_at, 'ends', c.created_at + interval '5 days', 'now', now(),
    'used', f.created_at, 'kind', f.kind, 'status', coalesce(t.status::text, case when f.customer_id is null then null else 'new' end))
  from public.customers c left join public.free_designs f on f.customer_id = c.id left join public.tasks t on t.id = f.task_id
  where c.id = auth.uid()
$$;

create or replace function public.request_free_design(p jsonb) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare c public.customers; tid uuid; body text; v_phone text; v_kind text; v_field text; v_det text; v_links text; v_how text; summ text;
begin
  if p is null or length(p::text) > 20000 then raise exception 'request too large'; end if;
  select * into c from public.customers where id = auth.uid();
  if c.id is null then raise exception 'not_customer'; end if;
  if now() > c.created_at + interval '5 days' then raise exception 'expired'; end if;
  if exists (select 1 from public.free_designs where customer_id = c.id) then raise exception 'used'; end if;
  v_kind := left(coalesce(nullif(trim(p->>'kind'),''), 'تصميم'), 80);
  v_field := left(coalesce(trim(p->>'field'),''), 120);
  v_det := left(coalesce(trim(p->>'details'),''), 2000);
  v_links := left(coalesce(trim(p->>'links'),''), 600);
  v_how := left(coalesce(trim(p->>'how'),''), 60);
  if length(v_det) < 5 then raise exception 'details required'; end if;
  v_phone := coalesce(nullif(regexp_replace(coalesce(p->>'phone',''), '[^0-9+]', '', 'g'), ''), c.phone, '');
  summ := '▪️ تصميم مجاني (عرض الحساب الجديد)' || E'\n' || 'نوع التصميم: ' || v_kind || E'\n' ||
          coalesce('المجال: ' || nullif(v_field,'') || E'\n', '') || 'التفاصيل: ' || v_det || E'\n' ||
          coalesce('لينكات/مراجع: ' || nullif(v_links,'') || E'\n', '') || coalesce('التواصل: ' || nullif(v_how,'') || E'\n', '');
  perform set_config('request.jwt.claim.sub', '', true);
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  tid := public.submit_brief(jsonb_build_object('name', c.full_name, 'company', c.company, 'phone', v_phone, 'email', c.email,
           'country', c.country, 'industry', v_field, 'service', 'other', 'summary', summ, 'free_design', true, 'kind', v_kind,
           'title', left('🎁 تصميم مجاني: ' || v_kind || ' · ' || coalesce(nullif(c.company,''), c.full_name, 'عميل'), 160)));
  insert into public.free_designs(customer_id, task_id, kind, field, details) values (c.id, tid, v_kind, v_field, v_det);
  body := '🎨 طلب تصميم مجاني (عرض الحساب الجديد)' || E'\n' ||
          'العميل: ' || left(coalesce(c.full_name,''),120) || coalesce(' · ' || nullif(left(c.company,120),''), '') || E'\n' ||
          'الموبايل: ' || coalesce(nullif(v_phone,''), '—') || coalesce(' · ' || nullif(left(c.country,40),''), '') || E'\n' ||
          coalesce('الإيميل: ' || nullif(left(c.email,120),'') || E'\n', '') ||
          'نوع التصميم: ' || v_kind || E'\n' || coalesce('المجال: ' || nullif(v_field,'') || E'\n', '') ||
          'التفاصيل: ' || left(v_det, 1500) || E'\n' || coalesce('لينكات: ' || nullif(v_links,'') || E'\n', '') ||
          coalesce('التواصل: ' || nullif(v_how,'') || E'\n', '') ||
          'سجّل حسابه ' || to_char(c.created_at at time zone 'Africa/Cairo', 'YYYY-MM-DD') || '. المهمة في "مستنية" باسم: 🎁 تصميم مجاني';
  insert into public.messages(room, sender_id, body) values ('free', null, body);
  return jsonb_build_object('task', tid);
end $$;
revoke all on function public.request_free_design(jsonb) from public, anon;
grant execute on function public.request_free_design(jsonb) to authenticated;
revoke all on function public.my_free_design() from public, anon;
grant execute on function public.my_free_design() to authenticated;
