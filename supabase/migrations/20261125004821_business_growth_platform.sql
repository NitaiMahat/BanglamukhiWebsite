-- New application tables only. Never drops or rewrites an existing live schema.
begin;
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated, service_role;

create table public.staff_accounts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  name text not null, role text not null check (role in ('owner','staff')),
  active boolean not null default true, created_at timestamptz not null default now()
);
create function private.is_staff() returns boolean language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and exists(select 1 from public.staff_accounts where user_id = auth.uid() and active);
$$;
create function private.is_owner() returns boolean language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and exists(select 1 from public.staff_accounts where user_id = auth.uid() and active and role = 'owner');
$$;
revoke all on function private.is_staff(), private.is_owner() from public;
grant execute on function private.is_staff(), private.is_owner() to authenticated, service_role;

create table public.product_categories (slug text primary key, name text not null, name_ne text, parent_slug text references public.product_categories(slug));
create table public.brands (id uuid primary key default gen_random_uuid(), name text unique not null, relationship_verified boolean not null default false);
create table public.products (
  id text primary key, slug text unique not null, name text not null, name_ne text, category text references public.product_categories(slug),
  brand text not null default '', description text not null default '', specifications jsonb not null default '{}', aliases text[] not null default '{}',
  unit text not null, image text not null, publication_status text not null default 'draft' check (publication_status in ('draft','published','archived')),
  availability text not null default 'contact' check(availability in ('contact','available','unavailable')),
  pricing_mode text not null default 'request' check(pricing_mode in ('verified','request','bulk','unavailable')),
  verified_price numeric(14,2) check(verified_price >= 0), price_verified_at timestamptz, updated_at timestamptz not null default now(),
  check (pricing_mode <> 'verified' or (verified_price is not null and price_verified_at is not null))
);
create table public.product_variants (id uuid primary key default gen_random_uuid(), product_id text not null references public.products(id) on delete cascade, name text not null, sku text unique, unique(product_id,name));
create table public.customers (
  id uuid primary key default gen_random_uuid(), name text not null, phone text unique, customer_type text not null default 'other',
  location text not null default '', notes text not null default '', preferred_contact text not null default 'phone',
  marketing_consent boolean not null default false, consent_at timestamptz, active boolean not null default true,
  last_interaction timestamptz not null default now(), created_at timestamptz not null default now()
);
create table public.campaigns (id uuid primary key default gen_random_uuid(), name text unique not null, source text not null, expenditure numeric(14,2) not null default 0 check(expenditure >= 0), created_at timestamptz not null default now());
create table public.inquiries (
  id uuid primary key default gen_random_uuid(), reference text unique not null, idempotency_key uuid unique not null,
  request_hash text not null, token_hash text unique not null, customer_id uuid not null references public.customers(id),
  kind text not null, requirements text not null default '', project_location text not null default '', purchase_date date,
  delivery text not null default '', notes text not null default '', preferred_contact text not null default 'phone',
  status text not null default 'new' check(status in ('new','contacted','preparing','quoted','follow_up','won','completed','lost','cancelled')),
  source text not null default 'unknown', campaign text not null default '', medium text not null default '',
  lost_reason text not null default '', first_response_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.inquiry_items (id uuid primary key default gen_random_uuid(), inquiry_id uuid not null references public.inquiries(id) on delete cascade, product_id text, name text not null, quantity numeric(14,3) check(quantity > 0 and quantity <= 100000), unit text not null, specification text not null default '');
create table public.inquiry_attachments (id uuid primary key default gen_random_uuid(), inquiry_id uuid not null references public.inquiries(id) on delete cascade, storage_path text unique not null, name text not null, mime_type text not null, bytes integer not null check(bytes > 0 and bytes <= 3145728));
create table public.inquiry_history (id bigint generated always as identity primary key, inquiry_id uuid not null references public.inquiries(id) on delete cascade, status text not null, note text not null default '', actor uuid references public.staff_accounts(user_id), created_at timestamptz not null default now());
create table public.follow_up_tasks (id uuid primary key default gen_random_uuid(), inquiry_id uuid not null references public.inquiries(id) on delete cascade, due_at timestamptz not null, note text not null default '', done boolean not null default false, created_by uuid references public.staff_accounts(user_id), created_at timestamptz not null default now());
create table public.customer_interactions (id uuid primary key default gen_random_uuid(), customer_id uuid not null references public.customers(id), inquiry_id uuid references public.inquiries(id), note text not null, actor uuid references public.staff_accounts(user_id), created_at timestamptz not null default now());
create table public.quotations (
  id uuid primary key default gen_random_uuid(), inquiry_id uuid unique not null references public.inquiries(id), reference text unique not null,
  version integer not null default 1, state text not null default 'draft' check(state in ('draft','issued','accepted','lost')),
  subtotal numeric(14,2) not null, discount numeric(14,2) not null default 0, transport numeric(14,2) not null default 0,
  tax numeric(14,2) not null default 0, tax_label text not null default '', total numeric(14,2) not null check(total >= 0),
  valid_until date not null, terms text not null default '', notes text not null default '',
  share_hash text unique, shared_at timestamptz, issued_at timestamptz, created_by uuid references public.staff_accounts(user_id), updated_at timestamptz not null default now()
);
create table public.quotation_items (id uuid primary key default gen_random_uuid(), quotation_id uuid not null references public.quotations(id) on delete cascade, position integer not null, name text not null, specification text not null default '', quantity numeric(14,3) not null check(quantity > 0), unit text not null, price numeric(14,2) not null check(price >= 0), line_total numeric(14,2) not null, unique(quotation_id,position));
create table public.quotation_revisions (id bigint generated always as identity primary key, quotation_id uuid not null references public.quotations(id) on delete cascade, version integer not null, snapshot jsonb not null, actor uuid references public.staff_accounts(user_id), created_at timestamptz not null default now(), unique(quotation_id,version));
create table public.quotation_costs (quotation_id uuid primary key references public.quotations(id) on delete cascade, purchase numeric(14,2) not null default 0 check(purchase >= 0), transport numeric(14,2) not null default 0 check(transport >= 0), handling numeric(14,2) not null default 0 check(handling >= 0), other numeric(14,2) not null default 0 check(other >= 0), threshold numeric(14,2) not null default 0, estimated_contribution numeric(14,2) not null, payment_status text not null default 'unpaid' check(payment_status in ('unpaid','partial','paid')), updated_at timestamptz not null default now());
create table public.orders (id uuid primary key default gen_random_uuid(), inquiry_id uuid unique not null references public.inquiries(id), quotation_id uuid unique not null references public.quotations(id), customer_id uuid not null references public.customers(id), total numeric(14,2) not null, created_at timestamptz not null default now());
create table public.order_items (id uuid primary key default gen_random_uuid(), order_id uuid not null references public.orders(id) on delete cascade, name text not null, quantity numeric(14,3) not null, unit text not null, price numeric(14,2) not null, specification text not null default '');
create table public.business_settings (id boolean primary key default true check(id), public_settings jsonb not null default '{}', low_contribution_threshold numeric(14,2) not null default 0, updated_at timestamptz not null default now());
insert into public.business_settings(id) values (true);
create table public.activity_logs (id bigint generated always as identity primary key, actor uuid references public.staff_accounts(user_id), action text not null, entity_id uuid, created_at timestamptz not null default now());
create table public.notification_outbox (id uuid primary key default gen_random_uuid(), inquiry_id uuid not null references public.inquiries(id), state text not null default 'pending' check(state in ('pending','sending','sent','failed')), attempts integer not null default 0, next_attempt_at timestamptz not null default now(), last_error text, created_at timestamptz not null default now());
create table public.rate_limits (key text not null, window_start timestamptz not null, hits integer not null default 1, primary key(key,window_start));
create table public.conversion_events (id bigint generated always as identity primary key, event text not null, source text not null, campaign text not null default '', entity_id uuid, created_at timestamptz not null default now());

create index inquiries_created_idx on public.inquiries(created_at desc);
create index inquiries_customer_idx on public.inquiries(customer_id,created_at desc);
create index inquiries_status_idx on public.inquiries(status,created_at desc);
create index inquiries_source_idx on public.inquiries(source,campaign);
create index inquiry_items_inquiry_idx on public.inquiry_items(inquiry_id);
create index attachments_inquiry_idx on public.inquiry_attachments(inquiry_id);
create index history_inquiry_idx on public.inquiry_history(inquiry_id,created_at);
create index follow_up_due_idx on public.follow_up_tasks(due_at) where not done;
create index follow_up_inquiry_idx on public.follow_up_tasks(inquiry_id);
create index interactions_customer_idx on public.customer_interactions(customer_id,created_at desc);
create index interactions_inquiry_idx on public.customer_interactions(inquiry_id);
create index orders_customer_idx on public.orders(customer_id,created_at desc);
create index order_items_order_idx on public.order_items(order_id);
create index outbox_pending_idx on public.notification_outbox(next_attempt_at) where state <> 'sent';
create index outbox_inquiry_idx on public.notification_outbox(inquiry_id);
create index variants_product_idx on public.product_variants(product_id);
create index products_category_idx on public.products(category) where publication_status = 'published';

-- RLS denies all anonymous access to business records. Authenticated customers are
-- not staff: membership comes from a protected table, never user_metadata.
do $$ declare t text; begin
  foreach t in array array['staff_accounts','product_categories','brands','products','product_variants','customers','campaigns','inquiries','inquiry_items','inquiry_attachments','inquiry_history','follow_up_tasks','customer_interactions','quotations','quotation_items','quotation_revisions','orders','order_items','business_settings','activity_logs','notification_outbox','rate_limits','conversion_events','quotation_costs'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on public.%I from anon, authenticated',t);
    execute format('grant all on public.%I to service_role',t);
    if t not in ('rate_limits','quotation_costs') then
      execute format('grant select on public.%I to authenticated',t);
      execute format('create policy staff_read on public.%I for select to authenticated using ((select private.is_staff()))',t);
    end if;
  end loop;
end $$;
grant select on public.quotation_costs to authenticated;
create policy owner_cost_read on public.quotation_costs for select to authenticated using ((select private.is_owner()));
grant usage, select on all sequences in schema public to service_role;
grant select on public.products, public.product_categories, public.brands, public.product_variants to anon;
create policy public_products on public.products for select to anon using(publication_status = 'published');
create policy public_categories on public.product_categories for select to anon using(true);
create policy public_brands on public.brands for select to anon using(true);
create policy public_variants on public.product_variants for select to anon using(exists(select 1 from public.products p where p.id = product_id and p.publication_status = 'published'));

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('material-lists','material-lists',false,3145728,array['image/jpeg','image/png','application/pdf'])
on conflict(id) do nothing;
-- Files are only served by the authorized server; no public storage policy.

create function public.be_rate_limit(p_key text, p_limit integer, p_minutes integer) returns boolean language plpgsql security invoker set search_path = '' as $$
declare n integer; w timestamptz;
begin
 w := to_timestamp(floor(extract(epoch from now()) / (p_minutes * 60)) * (p_minutes * 60));
 insert into public.rate_limits(key,window_start) values(p_key,w) on conflict(key,window_start) do update set hits=public.rate_limits.hits+1 returning hits into n;
 delete from public.rate_limits where window_start < now() - interval '2 days';
 return n <= p_limit;
end $$;

create function public.be_submit_inquiry(p_key uuid,p_hash text,p_token_hash text,p_data jsonb,p_attachments jsonb,p_actor uuid default null) returns jsonb language plpgsql security invoker set search_path = '' as $$
declare existing public.inquiries; cid uuid; iid uuid; ref text; i jsonb; a jsonb;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_key::text,0));
 select * into existing from public.inquiries where idempotency_key=p_key;
 if found then
   if existing.request_hash <> p_hash then raise exception 'idempotency_conflict'; end if;
   return jsonb_build_object('id',existing.id,'reference',existing.reference,'duplicate',true);
 end if;
 if p_actor is not null and not exists(select 1 from public.staff_accounts where user_id=p_actor and active) then raise exception 'staff_required'; end if;
 if length(p_data->>'name') < 2 or jsonb_array_length(p_data->'items') > 100 then raise exception 'invalid_inquiry'; end if;
 insert into public.customers(name,phone,customer_type,location,preferred_contact,marketing_consent,consent_at)
 values(p_data->>'name',nullif(p_data->>'phone',''),p_data->>'customerType',p_data->>'location',p_data->>'preferredContact',(p_data->>'marketingConsent')::boolean,now())
 on conflict(phone) do update set last_interaction=now()
 returning id into cid;
 ref := 'BE-' || to_char(now(),'YYYY') || '-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,12));
 insert into public.inquiries(reference,idempotency_key,request_hash,token_hash,customer_id,kind,requirements,project_location,purchase_date,delivery,notes,preferred_contact,source,campaign,medium)
 values(ref,p_key,p_hash,p_token_hash,cid,p_data->>'kind',p_data->>'requirements',p_data->>'location',nullif(p_data->>'purchaseDate','')::date,p_data->>'delivery',p_data->>'notes',p_data->>'preferredContact',p_data->'attribution'->>'source',p_data->'attribution'->>'campaign',p_data->'attribution'->>'medium') returning id into iid;
 for i in select * from jsonb_array_elements(p_data->'items') loop
  insert into public.inquiry_items(inquiry_id,product_id,name,quantity,unit,specification) values(iid,i->>'productId',i->>'name',(i->>'quantity')::numeric,i->>'unit',i->>'specification');
 end loop;
 for a in select * from jsonb_array_elements(p_attachments) loop
  insert into public.inquiry_attachments(inquiry_id,storage_path,name,mime_type,bytes) values(iid,a->>'path',a->>'name',a->>'type',(a->>'size')::integer);
 end loop;
 insert into public.inquiry_history(inquiry_id,status,actor) values(iid,'new',p_actor);
 insert into public.notification_outbox(inquiry_id) values(iid);
 insert into public.conversion_events(event,source,campaign,entity_id) values('inquiry_submitted',p_data->'attribution'->>'source',p_data->'attribution'->>'campaign',iid);
 insert into public.activity_logs(actor,action,entity_id) values(p_actor,'inquiry_created',iid);
 return jsonb_build_object('id',iid,'reference',ref,'duplicate',false);
end $$;

create function public.be_update_inquiry(p_id uuid,p_status text,p_note text,p_due timestamptz,p_lost_reason text,p_actor uuid) returns void language plpgsql security invoker set search_path = '' as $$
declare old public.inquiries; q public.quotations; oid uuid;
begin
 if not exists(select 1 from public.staff_accounts where user_id=p_actor and active) then raise exception 'staff_required'; end if;
 select * into old from public.inquiries where id=p_id for update;
 if not found then raise exception 'inquiry_not_found'; end if;
 if old.status in ('completed','lost','cancelled') and p_status <> old.status then raise exception 'terminal_inquiry'; end if;
 if old.status='won' and p_status not in ('won','completed') then raise exception 'confirmed_order_requires_owner_review'; end if;
 if p_status='completed' and old.status not in ('won','completed') then raise exception 'confirm_order_first'; end if;
 if p_status='lost' and length(trim(p_lost_reason))=0 then raise exception 'lost_reason_required'; end if;
 if p_status='won' and old.status <> 'won' then
  select * into q from public.quotations where inquiry_id=p_id for update;
  if q.id is null or q.state <> 'issued' or q.valid_until < (now() at time zone 'Asia/Kathmandu')::date then raise exception 'valid_issued_quote_required'; end if;
  insert into public.orders(inquiry_id,quotation_id,customer_id,total) values(p_id,q.id,old.customer_id,q.total) returning id into oid;
  insert into public.order_items(order_id,name,quantity,unit,price,specification) select oid,name,quantity,unit,price,specification from public.quotation_items where quotation_id=q.id;
  update public.quotations set state='accepted' where id=q.id;
 end if;
 if p_status='quoted' and not exists(select 1 from public.quotations where inquiry_id=p_id and state='issued') then raise exception 'issue_quotation_first'; end if;
 update public.inquiries set status=p_status,lost_reason=p_lost_reason,updated_at=now(),first_response_at=case when p_status <> 'new' then coalesce(first_response_at,now()) else first_response_at end where id=p_id;
 if p_status in ('lost','cancelled') then update public.quotations set state='lost',share_hash=null where inquiry_id=p_id; end if;
 insert into public.inquiry_history(inquiry_id,status,note,actor) values(p_id,p_status,p_note,p_actor);
 if length(trim(p_note)) > 0 then insert into public.customer_interactions(customer_id,inquiry_id,note,actor) values(old.customer_id,p_id,p_note,p_actor); end if;
 if p_due is not null then insert into public.follow_up_tasks(inquiry_id,due_at,note,created_by) values(p_id,p_due,p_note,p_actor); end if;
 if p_status in ('won','completed','lost','cancelled') then update public.follow_up_tasks set done=true where inquiry_id=p_id; end if;
 update public.customers set last_interaction=now() where id=old.customer_id;
 insert into public.activity_logs(actor,action,entity_id) values(p_actor,'inquiry_' || p_status,p_id);
 if old.status <> p_status and p_status in ('won','lost') then
  insert into public.conversion_events(event,source,campaign,entity_id) values(case when p_status='won' then 'order_won' else 'order_lost' end,old.source,old.campaign,p_id);
  if p_status='won' and (select count(*) from public.orders where customer_id=old.customer_id)>1 then
   insert into public.conversion_events(event,source,campaign,entity_id) values('repeat_order_recorded',old.source,old.campaign,p_id);
  end if;
 end if;
end $$;

create function public.be_save_quote(p_inquiry uuid,p_data jsonb,p_actor uuid) returns uuid language plpgsql security invoker set search_path = '' as $$
declare q public.quotations; item jsonb; sub numeric=0; total_amount numeric; pos integer=0; n integer;
begin
 if not exists(select 1 from public.staff_accounts where user_id=p_actor and active) then raise exception 'staff_required'; end if;
 perform 1 from public.inquiries where id=p_inquiry and status not in ('won','completed','lost','cancelled') for update;
 if not found then raise exception 'inquiry_closed_or_missing'; end if;
 if jsonb_array_length(p_data->'items') not between 1 and 100 then raise exception 'invalid_items'; end if;
 for item in select * from jsonb_array_elements(p_data->'items') loop
  if (item->>'quantity')::numeric <= 0 or (item->>'price')::numeric < 0 then raise exception 'invalid_amount'; end if;
  sub := sub + round((item->>'quantity')::numeric * (item->>'price')::numeric,2);
 end loop;
 if (p_data->>'discount')::numeric > sub then raise exception 'invalid_discount'; end if;
 total_amount := sub - (p_data->>'discount')::numeric + (p_data->>'transport')::numeric + (p_data->>'tax')::numeric;
 select * into q from public.quotations where inquiry_id=p_inquiry for update;
 if coalesce(q.version,0) <> (p_data->>'expectedVersion')::integer then raise exception 'version_conflict'; end if;
 n := coalesce(q.version,0)+1;
 if q.id is null then
  insert into public.quotations(inquiry_id,reference,subtotal,total,valid_until,created_by) values(p_inquiry,'Q-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,12)),sub,total_amount,(p_data->>'validity')::date,p_actor) returning * into q;
 end if;
 update public.quotations set version=n,state=p_data->>'state',subtotal=sub,discount=(p_data->>'discount')::numeric,transport=(p_data->>'transport')::numeric,tax=(p_data->>'tax')::numeric,tax_label=p_data->>'taxLabel',total=total_amount,valid_until=(p_data->>'validity')::date,terms=p_data->>'terms',notes=p_data->>'notes',updated_at=now(),share_hash=null,shared_at=null,issued_at=case when p_data->>'state'='issued' then now() else issued_at end where id=q.id;
 delete from public.quotation_items where quotation_id=q.id;
 for item in select * from jsonb_array_elements(p_data->'items') loop
  insert into public.quotation_items(quotation_id,position,name,specification,quantity,unit,price,line_total) values(q.id,pos,item->>'name',item->>'specification',(item->>'quantity')::numeric,item->>'unit',(item->>'price')::numeric,round((item->>'quantity')::numeric * (item->>'price')::numeric,2));
  pos := pos+1;
 end loop;
 update public.quotation_costs set estimated_contribution=total_amount-(p_data->>'tax')::numeric-purchase-transport-handling-other,updated_at=now() where quotation_id=q.id;
 insert into public.quotation_revisions(quotation_id,version,snapshot,actor) values(q.id,n,p_data,p_actor);
 if p_data->>'state'='issued' then
  update public.inquiries set status='quoted',first_response_at=coalesce(first_response_at,now()),updated_at=now() where id=p_inquiry;
  insert into public.inquiry_history(inquiry_id,status,note,actor) values(p_inquiry,'quoted','Quotation issued',p_actor);
  insert into public.conversion_events(event,source,campaign,entity_id) select 'quotation_issued',source,campaign,p_inquiry from public.inquiries where id=p_inquiry;
 else
  update public.inquiries set status='preparing',updated_at=now() where id=p_inquiry;
 end if;
 insert into public.activity_logs(actor,action,entity_id) values(p_actor,'quotation_' || (p_data->>'state'),q.id);
 return q.id;
end $$;

-- All writes enter through validated Next.js routes. Service RPCs are not a
-- public ingestion bypass; PUBLIC includes anon/authenticated unless revoked.
revoke all on function public.be_rate_limit(text,integer,integer), public.be_submit_inquiry(uuid,text,text,jsonb,jsonb,uuid), public.be_update_inquiry(uuid,text,text,timestamptz,text,uuid), public.be_save_quote(uuid,jsonb,uuid) from public, anon, authenticated;
grant execute on function public.be_rate_limit(text,integer,integer), public.be_submit_inquiry(uuid,text,text,jsonb,jsonb,uuid), public.be_update_inquiry(uuid,text,text,timestamptz,text,uuid), public.be_save_quote(uuid,jsonb,uuid) to service_role;
commit;
