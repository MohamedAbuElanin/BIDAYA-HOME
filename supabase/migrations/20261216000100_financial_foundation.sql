begin;

-- Financial data is append-first. Product and order snapshots preserve history when live prices/costs change.
create table if not exists public.financial_settings (
  id uuid primary key default gen_random_uuid(),
  currency_code text not null default 'EGP' check (currency_code = 'EGP'),
  default_target_margin numeric(5,2) not null default 25 check (default_target_margin between 0 and 95),
  minimum_margin numeric(5,2) not null default 10 check (minimum_margin between 0 and 95),
  default_payment_fee_percent numeric(5,2) not null default 0 check (default_payment_fee_percent between 0 and 99),
  default_payment_fee_fixed numeric(12,2) not null default 0 check (default_payment_fee_fixed >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);
create unique index if not exists financial_settings_single_row on public.financial_settings ((true));

create table if not exists public.expense_categories (
  id uuid primary key default gen_random_uuid(), name_ar text not null, name_en text,
  is_active boolean not null default true, created_at timestamptz not null default timezone('utc', now()), unique(name_ar)
);
create table if not exists public.income_categories (
  id uuid primary key default gen_random_uuid(), name_ar text not null, name_en text,
  is_active boolean not null default true, created_at timestamptz not null default timezone('utc', now()), unique(name_ar)
);

create table if not exists public.product_cost_snapshots (
  id uuid primary key default gen_random_uuid(), product_id text not null references public.products(id) on delete restrict,
  purchase_cost numeric(12,2) not null default 0 check (purchase_cost >= 0), supplier_shipping numeric(12,2) not null default 0 check (supplier_shipping >= 0),
  packaging_cost numeric(12,2) not null default 0 check (packaging_cost >= 0), preparation_cost numeric(12,2) not null default 0 check (preparation_cost >= 0),
  advertising_cost numeric(12,2) not null default 0 check (advertising_cost >= 0), additional_cost numeric(12,2) not null default 0 check (additional_cost >= 0),
  effective_from timestamptz not null default timezone('utc', now()), effective_to timestamptz,
  note text, created_by text references public.admin_users(id) on delete set null, created_at timestamptz not null default timezone('utc', now()),
  check (effective_to is null or effective_to > effective_from)
);

create table if not exists public.financial_transactions (
  id uuid primary key default gen_random_uuid(), transaction_type text not null check (transaction_type in ('income','expense')),
  status text not null default 'paid' check (status in ('draft','unpaid','partial','paid','void')),
  title text not null, amount numeric(12,2) not null check (amount >= 0), paid_amount numeric(12,2) not null default 0 check (paid_amount >= 0 and paid_amount <= amount),
  occurred_at date not null default current_date, payment_method text, expense_category_id uuid references public.expense_categories(id) on delete restrict,
  income_category_id uuid references public.income_categories(id) on delete restrict, related_order_id text references public.orders(id) on delete restrict,
  notes text, attachment_url text, created_by text references public.admin_users(id) on delete restrict,
  created_at timestamptz not null default timezone('utc', now()), updated_at timestamptz not null default timezone('utc', now()),
  check ((transaction_type = 'income' and income_category_id is not null and expense_category_id is null) or (transaction_type = 'expense' and expense_category_id is not null and income_category_id is null))
);

create table if not exists public.order_financial_snapshots (
  id uuid primary key default gen_random_uuid(), order_id text not null unique references public.orders(id) on delete restrict,
  snapshot_status text not null default 'estimated' check (snapshot_status in ('estimated','confirmed','void')),
  currency_code text not null default 'EGP', gross_sales numeric(12,2) not null default 0, discounts numeric(12,2) not null default 0,
  net_sales numeric(12,2) not null default 0, product_cost numeric(12,2) not null default 0, supplier_shipping numeric(12,2) not null default 0,
  packaging_cost numeric(12,2) not null default 0, delivery_cost numeric(12,2) not null default 0, payment_fees numeric(12,2) not null default 0,
  marketing_cost numeric(12,2) not null default 0, commission_cost numeric(12,2) not null default 0, additional_expenses numeric(12,2) not null default 0,
  net_profit numeric(12,2) not null default 0, net_margin numeric(7,4) not null default 0, inputs jsonb not null default '{}'::jsonb,
  finalized_at timestamptz, created_at timestamptz not null default timezone('utc', now()), updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.commission_rules (
  id uuid primary key default gen_random_uuid(), name text not null, basis text not null check (basis in ('gross_sales','net_sales','gross_profit','net_profit','fixed_order','fixed_product')),
  rate_percent numeric(5,2) check (rate_percent between 0 and 100), fixed_amount numeric(12,2) check (fixed_amount >= 0),
  employee_name text not null, admin_user_id text references public.admin_users(id) on delete set null, product_id text references public.products(id) on delete restrict,
  category_id text references public.categories(id) on delete restrict, effective_from date not null default current_date, effective_to date,
  is_active boolean not null default true, created_at timestamptz not null default timezone('utc', now()), check (effective_to is null or effective_to >= effective_from)
);
create table if not exists public.commission_records (
  id uuid primary key default gen_random_uuid(), rule_id uuid references public.commission_rules(id) on delete restrict, order_id text not null references public.orders(id) on delete restrict,
  amount numeric(12,2) not null check (amount >= 0), status text not null default 'pending' check (status in ('pending','approved','paid','void')),
  basis_amount numeric(12,2) not null default 0, created_at timestamptz not null default timezone('utc', now()), unique(rule_id, order_id)
);

create index if not exists idx_product_cost_snapshots_product_effective on public.product_cost_snapshots(product_id, effective_from desc);
create index if not exists idx_financial_transactions_date_type on public.financial_transactions(occurred_at desc, transaction_type);
create index if not exists idx_order_financial_snapshots_status on public.order_financial_snapshots(snapshot_status);
create index if not exists idx_commission_records_status on public.commission_records(status);

alter table public.financial_settings enable row level security;
alter table public.expense_categories enable row level security;
alter table public.income_categories enable row level security;
alter table public.product_cost_snapshots enable row level security;
alter table public.financial_transactions enable row level security;
alter table public.order_financial_snapshots enable row level security;
alter table public.commission_rules enable row level security;
alter table public.commission_records enable row level security;

do $$ declare financial_table text;
begin
  foreach financial_table in array array['financial_settings','expense_categories','income_categories','product_cost_snapshots','financial_transactions','order_financial_snapshots','commission_rules','commission_records'] loop
    execute format('revoke all on table public.%I from anon', financial_table);
    execute format('drop policy if exists financial_admin_access on public.%I', financial_table);
    execute format('create policy financial_admin_access on public.%I for all to authenticated using (public.has_admin_role(array[''super_admin'',''admin'']::public.admin_role[])) with check (public.has_admin_role(array[''super_admin'',''admin'']::public.admin_role[]))', financial_table);
  end loop;
end $$;

insert into public.financial_settings (currency_code) values ('EGP') on conflict do nothing;
insert into public.expense_categories (name_ar, name_en) values
  ('شراء منتجات','Product purchases'),('شحن المورد','Supplier shipping'),('تغليف وتجهيز','Packaging'),('توصيل','Delivery'),('إعلانات وتسويق','Advertising & marketing'),('عمولات','Commissions'),('مصروفات إدارية','Administrative'),('مصروفات أخرى','Other expenses') on conflict (name_ar) do nothing;
insert into public.income_categories (name_ar, name_en) values
  ('مبيعات منتجات','Product sales'),('رسوم توصيل محصلة','Delivery fees collected'),('إيرادات أخرى','Other income') on conflict (name_ar) do nothing;

commit;
