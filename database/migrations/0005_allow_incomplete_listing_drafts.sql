-- Draft announcements may be incomplete; submission requires a complete description.
alter table public.listings drop constraint if exists listings_description_nonempty;
alter table public.listings add constraint listings_description_nonempty
check (
  (status = 'draft' and length(trim(description)) <= 12000)
  or (status <> 'draft' and length(trim(description)) between 10 and 12000)
);
