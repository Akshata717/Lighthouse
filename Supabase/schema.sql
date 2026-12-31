create table public.journals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  name text not null check (char_length(name) <= 30),
  color text not null,
  created_at timestamptz not null default now()
);

create table public.entries (
  journal_id uuid not null references public.journals (id) on delete cascade,
  entry_date date not null,
  content text not null default '',
  reflection text,
  primary key (journal_id, entry_date)
);

alter table public.journals enable row level security;
alter table public.entries enable row level security;

create policy "own journals" on public.journals
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "own entries" on public.entries
  for all to authenticated
  using (exists (select 1 from public.journals j
                 where j.id = journal_id and j.user_id = auth.uid()))
  with check (exists (select 1 from public.journals j
                      where j.id = journal_id and j.user_id = auth.uid()));

grant select, insert, update, delete
  on public.journals, public.entries to authenticated;

create table public.reflection_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  uses int not null,
  primary key (user_id, day)
);

alter table public.reflection_usage enable row level security;

create function public.use_reflection()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.reflection_usage as u (user_id, day, uses)
  values (auth.uid(), (now() at time zone 'America/Toronto')::date, 1)
  on conflict (user_id, day)
  do update set uses = u.uses + 1 where u.uses < 10;
  return found;
end;
$$;

revoke execute on function public.use_reflection() from public, anon;
grant execute on function public.use_reflection() to authenticated;