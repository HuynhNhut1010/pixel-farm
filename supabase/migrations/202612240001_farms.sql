create table public.pixel_farms (
  teacher uuid primary key references auth.users(id) on delete cascade,
  revision uuid not null,
  snapshot text not null check (jsonb_typeof(snapshot::jsonb -> 'classes') = 'array' and snapshot::jsonb ? 'classes')
);
alter table public.pixel_farms enable row level security;
revoke all on public.pixel_farms from public, anon, authenticated;
grant select, insert, update(snapshot, revision) on public.pixel_farms to authenticated;
create policy own_farm on public.pixel_farms for all to authenticated
using ((select auth.uid()) = teacher) with check ((select auth.uid()) = teacher);
