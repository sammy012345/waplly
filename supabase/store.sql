-- Apply once from the Waplly project's SQL editor.
begin;
create table public.waplly_stores (
  owner_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) between 2 and 60),
  name text not null check (length(trim(name)) between 1 and 100),
  description text not null default '',
  phone text not null default '' check (phone='' or phone ~ '^[1-9][0-9]{7,14}$'),
  email text not null default '',
  address text not null default '',
  hours text not null default '',
  social text not null default '',
  theme text not null default 'emerald' check(theme in ('emerald','sand','ivory')),
  logo text not null default '' check (length(logo)<=400000),
  cover text not null default '' check (length(cover)<=1200000),
  published boolean not null default false check(not published or phone<>'')
);
alter table public.waplly_stores enable row level security;
revoke all on public.waplly_stores from anon, authenticated;
grant select on public.waplly_stores to anon, authenticated;
grant insert, update on public.waplly_stores to authenticated;
create policy "published profiles" on public.waplly_stores for select to anon, authenticated using (published);
create policy "own drafts" on public.waplly_stores for select to authenticated using (owner_id=(select auth.uid()));
create policy "create own" on public.waplly_stores for insert to authenticated with check (owner_id=(select auth.uid()));
create policy "edit own" on public.waplly_stores for update to authenticated using (owner_id=(select auth.uid())) with check (owner_id=(select auth.uid()));
commit;
