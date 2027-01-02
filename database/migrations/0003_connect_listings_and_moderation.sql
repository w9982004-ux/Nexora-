-- Supabase-backed announcement fields and moderation gate.
alter table public.listings
  add column if not exists publication_type text,
  add column if not exists direction text not null default 'propose',
  add column if not exists organization text not null default '',
  add column if not exists province text,
  add column if not exists city text,
  add column if not exists institution text,
  add column if not exists conditions text not null default '',
  add column if not exists fields jsonb not null default '{}'::jsonb,
  add column if not exists verification_status text not null default 'pending',
  add column if not exists source_url text,
  add column if not exists verified_by uuid references public.profiles(id),
  add column if not exists verified_at timestamptz;

alter table public.listings
  add constraint listings_publication_type_check check (publication_type is null or publication_type in ('emploi','stage','bourse','formation','universitaire','service','vente','location','partenariat','projet','evenement')),
  add constraint listings_direction_check check (direction in ('propose','search')),
  add constraint listings_verification_status_check check (verification_status in ('pending','verified','rejected')),
  add constraint listings_moderation_metadata_check check (
    (verification_status = 'verified' and verified_by is not null and verified_at is not null and source_url is not null)
    or (verification_status <> 'verified' and verified_by is null and verified_at is null)
  );

drop policy if exists listings_public_read on public.listings;
create policy listings_public_read on public.listings for select to anon, authenticated
using (
  (status = 'published' and verification_status = 'verified' and verified_by is not null and verified_at is not null and source_url is not null)
  or (select auth.uid()) = owner_id
);

drop policy if exists listings_owner_insert on public.listings;
create policy listings_owner_insert on public.listings for insert to authenticated
with check ((select auth.uid()) = owner_id and status = 'draft' and verification_status = 'pending' and verified_by is null and verified_at is null);

drop policy if exists listings_owner_update on public.listings;
create policy listings_owner_update on public.listings for update to authenticated
using ((select auth.uid()) = owner_id and status = 'draft')
with check ((select auth.uid()) = owner_id and status = 'draft' and verification_status = 'pending' and verified_by is null and verified_at is null);

comment on column public.listings.source_url is 'Public evidence URL required for moderation before a listing can be visible.';
