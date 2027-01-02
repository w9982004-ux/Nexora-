-- Owners may withdraw their own pending announcement back to draft.
drop policy if exists listings_owner_withdraw on public.listings;
create policy listings_owner_withdraw on public.listings
for update to authenticated
using ((select auth.uid()) = owner_id and status = 'pending')
with check ((select auth.uid()) = owner_id and status = 'draft' and verification_status = 'pending' and verified_by is null and verified_at is null);
