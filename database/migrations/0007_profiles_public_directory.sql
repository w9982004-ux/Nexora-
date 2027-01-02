-- Persist simple profile fields; visibility is private unless the member opts in.
alter table public.profiles
  add column if not exists province text,
  add column if not exists city text,
  add column if not exists institution text,
  add column if not exists study text,
  add column if not exists goal text,
  add column if not exists situation text,
  add column if not exists skills text,
  add column if not exists visibility text not null default 'prive',
  add column if not exists show_city boolean not null default true,
  add column if not exists show_institution boolean not null default true;

alter table public.profiles drop constraint if exists profiles_visibility_check;
alter table public.profiles add constraint profiles_visibility_check
  check (visibility in ('public','membres','prive'));

grant update (username, full_name, avatar_path, bio, location_id, province, city,
  institution, study, goal, situation, skills, visibility, show_city, show_institution)
on public.profiles to authenticated;

drop view if exists public.public_profiles;
drop policy if exists profiles_public_directory_select on public.profiles;
create policy profiles_public_directory_select on public.profiles
for select to anon, authenticated
using (visibility = 'public');

grant select (id, username, full_name, bio, province, city, institution, study, goal,
  situation, skills, show_city, show_institution, created_at)
on public.profiles to anon;

create view public.public_profiles
with (security_invoker = true, security_barrier = true)
as
select id, username, full_name, bio, province, city, institution, study, goal,
  situation, skills, show_city, show_institution, created_at
from public.profiles
where visibility = 'public';

grant select on public.public_profiles to anon, authenticated;
