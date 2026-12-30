create table if not exists public.portfolio_messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (length(name) between 1 and 80),
  email text not null check (length(email) between 3 and 254),
  message text not null check (length(message) between 1 and 2000)
);
alter table public.portfolio_messages enable row level security;
revoke all on public.portfolio_messages from public, anon, authenticated;
grant insert on public.portfolio_messages to service_role;
