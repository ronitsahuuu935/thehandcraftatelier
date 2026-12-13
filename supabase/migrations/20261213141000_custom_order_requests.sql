create table if not exists public.custom_order_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 100),
  email text not null check (char_length(btrim(email)) between 3 and 254),
  enquiry_type text not null check (enquiry_type in ('Custom Embroidery', 'Personalized Order')),
  message text not null check (char_length(btrim(message)) between 1 and 3000),
  status text not null default 'Pending'
    check (status in ('Pending', 'In Progress', 'Pending Approval', 'Completed', 'Declined')),
  estimated_amount numeric(12, 2) check (estimated_amount is null or estimated_amount >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists custom_order_requests_created_at_idx
  on public.custom_order_requests (created_at desc);
create index if not exists custom_order_requests_status_idx
  on public.custom_order_requests (status);

create or replace function public.set_custom_order_request_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_custom_order_request_updated_at on public.custom_order_requests;
create trigger set_custom_order_request_updated_at
  before update on public.custom_order_requests
  for each row execute function public.set_custom_order_request_updated_at();

alter table public.custom_order_requests enable row level security;
revoke all on public.custom_order_requests from anon, authenticated;
grant insert (name, email, enquiry_type, message) on public.custom_order_requests to anon, authenticated;
grant select, update on public.custom_order_requests to authenticated;

drop policy if exists "Customers can submit custom order requests" on public.custom_order_requests;
create policy "Customers can submit custom order requests"
  on public.custom_order_requests for insert to anon, authenticated
  with check (
    status = 'Pending'
    and estimated_amount is null
    and updated_at = created_at
  );

drop policy if exists "Admins can create custom order requests" on public.custom_order_requests;
create policy "Admins can create custom order requests"
  on public.custom_order_requests for insert to authenticated
  with check (exists (select 1 from public.admin_users where user_id = auth.uid()));

drop policy if exists "Admins can read custom order requests" on public.custom_order_requests;
create policy "Admins can read custom order requests"
  on public.custom_order_requests for select to authenticated
  using (exists (select 1 from public.admin_users where user_id = auth.uid()));

drop policy if exists "Admins can update custom order requests" on public.custom_order_requests;
create policy "Admins can update custom order requests"
  on public.custom_order_requests for update to authenticated
  using (exists (select 1 from public.admin_users where user_id = auth.uid()))
  with check (
    exists (select 1 from public.admin_users where user_id = auth.uid())
    and (estimated_amount is null or estimated_amount >= 0)
  );
