-- Add a server-side pending state; users can submit but cannot publish listings.
alter table public.listings drop constraint if exists listings_status_check;
alter table public.listings add constraint listings_status_check check (status in ('draft','pending','published','closed','archived'));

drop policy if exists listings_owner_submit on public.listings;
create policy listings_owner_submit on public.listings for update to authenticated
using ((select auth.uid()) = owner_id and status = 'draft')
with check ((select auth.uid()) = owner_id and status = 'pending' and verification_status = 'pending' and verified_by is null and verified_at is null);
