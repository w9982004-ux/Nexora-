-- NEXORA: empêcher les propriétaires de publier eux-mêmes une annonce.
-- Les nouvelles annonces restent en brouillon jusqu'à une validation de modération.
alter table public.listings alter column status set default 'draft';

drop policy if exists listings_owner_insert on public.listings;
create policy listings_owner_insert on public.listings
for insert to authenticated
with check ((select auth.uid()) = owner_id and status = 'draft');

drop policy if exists listings_owner_update on public.listings;
create policy listings_owner_update on public.listings
for update to authenticated
using ((select auth.uid()) = owner_id and status = 'draft')
with check ((select auth.uid()) = owner_id and status = 'draft');
