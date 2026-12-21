-- =====================================================================
-- FOLD Creative Studio — تفعيل داشبورد العميل القوي
-- شغّل الملف كله مرة واحدة في Supabase > SQL Editor > New query > Run
-- آمن للتشغيل أكثر من مرة (idempotent). لا يمسح أي بيانات.
-- بيفعّل: تتبع الطلبات/البريف/الاستشارة، اعتماد التصميم وطلب التعديل،
-- ورابط الملفات النهائية اللي التيم ينشره للعميل.
-- =====================================================================

begin;

-- أعمدة ربط الطلب بالعميل وحالة الاعتماد والتسليم (على جدول المهام)
alter table public.tasks add column if not exists customer_id uuid references public.customers(id) on delete set null;
alter table public.tasks add column if not exists client_visible boolean not null default false;
alter table public.tasks add column if not exists client_deliverable_url text;
alter table public.tasks add column if not exists client_deliverable_label text;
alter table public.tasks add column if not exists client_approval_status text;
alter table public.tasks add column if not exists client_approval_at timestamptz;
alter table public.tasks add column if not exists client_approval_note text;

do $$ begin
  alter table public.tasks add constraint tasks_client_approval_status_check
    check (client_approval_status is null or client_approval_status in ('pending','approved','revision_requested'));
exception when duplicate_object then null; end $$;

do $$ begin
  alter table public.tasks add constraint tasks_client_deliverable_url_check
    check (client_deliverable_url is null or client_deliverable_url ~ '^https://[^[:space:]]+$');
exception when duplicate_object then null; end $$;

create index if not exists tasks_customer_idx on public.tasks(customer_id) where customer_id is not null;

-- ربط طلبات الخطط والتصميم المجاني الحالية بحساب العميل (من غير ما تظهر روابط داخلية)
update public.tasks t set customer_id = o.customer_id, client_visible = true
from public.package_orders o
where o.task_id = t.id and o.customer_id is not null and t.customer_id is null;

update public.tasks t set customer_id = f.customer_id, client_visible = true
from public.free_designs f
where f.task_id = t.id and t.customer_id is null;

-- العميل يربط طلب بريف/استشارة لسه باعته وهو مسجل دخول (المعرّف UUID لا يُخمّن)
create or replace function public.claim_my_request(p_task_id uuid)
returns boolean language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if auth.uid() is null or not exists (select 1 from public.customers where id = auth.uid()) then
    raise exception 'not_customer';
  end if;
  update public.tasks
     set customer_id = auth.uid(), client_visible = true
   where id = p_task_id and source = 'brief' and created_at > now() - interval '7 days'
     and (customer_id is null or customer_id = auth.uid());
  get diagnostics n = row_count;
  return n > 0;
end $$;
revoke all on function public.claim_my_request(uuid) from public, anon;
grant execute on function public.claim_my_request(uuid) to authenticated;

-- بيانات داشبورد العميل: خططه + طلباته المرتبطة + التصميم المجاني
-- لا تُرجع ملاحظات التيم ولا رابط Drive الداخلي ولا أي بيانات عميل آخر.
create or replace function public.my_dashboard_v2()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare result jsonb;
begin
  if auth.uid() is null or not exists (select 1 from public.customers where id = auth.uid()) then
    raise exception 'not_customer';
  end if;
  select jsonb_build_object(
    'orders', coalesce((
      select jsonb_agg(jsonb_build_object(
        'no', o.no, 'package', o.package, 'price', o.price,
        'currency', coalesce(nullif(o.currency,''), 'USD'),
        'offer', case when o.offer_state = 'applied' then o.offer else null end,
        'created_at', o.created_at, 'task_id', o.task_id,
        'status', coalesce(t.status::text, 'new'),
        'updated_at', t.updated_at, 'delivered_at', t.delivered_at,
        'deliverable_url', case when t.client_visible then t.client_deliverable_url else null end,
        'deliverable_label', case when t.client_visible then t.client_deliverable_label else null end,
        'approval_status', t.client_approval_status,
        'approval_at', t.client_approval_at
      ) order by o.created_at desc)
      from public.package_orders o left join public.tasks t on t.id = o.task_id
      where o.customer_id = auth.uid()
    ), '[]'::jsonb),
    'requests', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', t.id, 'title', t.title, 'service', t.service,
        'status', t.status::text, 'created_at', t.created_at,
        'updated_at', t.updated_at, 'delivered_at', t.delivered_at,
        'deliverable_url', t.client_deliverable_url,
        'deliverable_label', t.client_deliverable_label,
        'approval_status', t.client_approval_status,
        'approval_at', t.client_approval_at
      ) order by t.created_at desc)
      from public.tasks t
      where t.customer_id = auth.uid() and t.client_visible
        and not exists (select 1 from public.package_orders o where o.task_id = t.id and o.customer_id = auth.uid())
        and not exists (select 1 from public.free_designs f where f.task_id = t.id and f.customer_id = auth.uid())
    ), '[]'::jsonb),
    'free', (
      select jsonb_build_object(
        'signup', c.created_at, 'ends', c.created_at + interval '5 days', 'now', now(),
        'used', f.created_at, 'kind', f.kind, 'task_id', f.task_id,
        'status', coalesce(t.status::text, case when f.customer_id is null then null else 'new' end),
        'updated_at', t.updated_at, 'delivered_at', t.delivered_at,
        'deliverable_url', case when t.client_visible then t.client_deliverable_url else null end,
        'deliverable_label', case when t.client_visible then t.client_deliverable_label else null end,
        'approval_status', t.client_approval_status,
        'approval_at', t.client_approval_at
      )
      from public.customers c
      left join public.free_designs f on f.customer_id = c.id
      left join public.tasks t on t.id = f.task_id
      where c.id = auth.uid()
    )
  ) into result;
  return result;
end $$;
revoke all on function public.my_dashboard_v2() from public, anon;
grant execute on function public.my_dashboard_v2() to authenticated;

-- اعتماد التصميم / طلب تعديل من العميل صاحب الطلب فقط
create or replace function public.client_review_request(p_task_id uuid, p_action text, p_note text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare t public.tasks; who text;
begin
  if p_action not in ('approve','revision') then raise exception 'bad_action'; end if;
  if p_action = 'revision' and length(trim(coalesce(p_note,''))) < 3 then raise exception 'note_required'; end if;
  select * into t from public.tasks where id = p_task_id;
  if t.id is null then raise exception 'not_found'; end if;
  if not (
    t.customer_id = auth.uid()
    or exists (select 1 from public.package_orders o where o.task_id = t.id and o.customer_id = auth.uid())
    or exists (select 1 from public.free_designs f where f.task_id = t.id and f.customer_id = auth.uid())
  ) then raise exception 'not_owner'; end if;
  if p_action = 'approve' and t.status not in ('review','delivered') then raise exception 'not_in_review'; end if;
  if p_action = 'revision' and t.status not in ('in_progress','review','revisions','delivered') then raise exception 'not_ready'; end if;

  update public.tasks set
    client_approval_status = case when p_action = 'approve' then 'approved' else 'revision_requested' end,
    client_approval_at = now(),
    client_approval_note = nullif(left(trim(coalesce(p_note,'')), 2000), ''),
    status = case when p_action = 'revision' then 'revisions'::public.task_status else status end,
    delivered_at = case when p_action = 'revision' then null else delivered_at end,
    updated_at = now()
  where id = t.id;

  select full_name into who from public.customers where id = auth.uid();
  insert into public.messages(room, sender_id, body) values ('general', null,
    (case when p_action = 'approve' then '✅ العميل اعتمد التصميم: ' else '✏️ العميل طلب تعديل: ' end)
    || t.title || ' · ' || coalesce(nullif(who,''), 'عميل')
    || coalesce(E'\n' || nullif(left(trim(coalesce(p_note,'')), 1500), ''), ''));
  return jsonb_build_object('ok', true, 'action', p_action);
end $$;
revoke all on function public.client_review_request(uuid, text, text) from public, anon;
grant execute on function public.client_review_request(uuid, text, text) to authenticated;

-- التيم ينشر رابط الملفات النهائية ويتحكم في ظهور الطلب للعميل
create or replace function public.team_set_client_delivery(p_task_id uuid, p_url text default null, p_label text default null, p_visible boolean default false)
returns jsonb language plpgsql security definer set search_path = public as $$
declare t public.tasks; v_url text := nullif(trim(coalesce(p_url,'')), '');
begin
  if not public.is_active() then raise exception 'not_team'; end if;
  select * into t from public.tasks where id = p_task_id;
  if t.id is null then raise exception 'not_found'; end if;
  if not (public.is_manager() or t.assignee_id = auth.uid()) then raise exception 'not_allowed'; end if;
  if v_url is not null and v_url !~ '^https://[^[:space:]]+$' then raise exception 'bad_url'; end if;
  update public.tasks set
    client_deliverable_url = v_url,
    client_deliverable_label = nullif(left(trim(coalesce(p_label,'')), 80), ''),
    client_visible = coalesce(p_visible, false),
    client_approval_status = case
      when coalesce(p_visible,false) and v_url is not null and status = 'review'
           and (client_approval_status is null or client_approval_status = 'revision_requested')
      then 'pending' else client_approval_status end,
    updated_at = now()
  where id = t.id;
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.team_set_client_delivery(uuid, text, text, boolean) from public, anon;
grant execute on function public.team_set_client_delivery(uuid, text, text, boolean) to authenticated;

commit;

-- تحقق: لازم يرجع 7 أعمدة و4 دوال
select
  (select count(*) from information_schema.columns
    where table_schema='public' and table_name='tasks'
      and column_name in ('customer_id','client_visible','client_deliverable_url','client_deliverable_label',
                          'client_approval_status','client_approval_at','client_approval_note')) as dashboard_columns,
  (select count(*) from pg_proc p join pg_namespace n on n.oid=p.pronamespace
    where n.nspname='public'
      and p.proname in ('my_dashboard_v2','claim_my_request','client_review_request','team_set_client_delivery')) as dashboard_functions;
