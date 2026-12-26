-- NEXORA — brouillon de schéma PostgreSQL pour Neon Data API
-- À examiner et tester dans une base NEXORA isolée AVANT toute exécution.
-- Ce fichier n'a pas été exécuté sur un serveur.
-- Auth: Managed Better Auth + Neon Data API; auth.user_id() lit le claim JWT "sub".

begin;

create table if not exists public.profiles (
  user_id text primary key default auth.user_id(),
  display_name text not null check (char_length(display_name) between 1 and 40),
  province text not null,
  city text not null,
  institution text,
  study text not null,
  goal text not null,
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.institutions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  province text not null,
  city text not null,
  description text,
  is_verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  created_by text not null default auth.user_id(),
  title text not null check (char_length(title) between 5 and 120),
  organization text not null,
  kind text not null check (kind in ('emploi','stage','bourse','formation','universite','autre')),
  province text not null,
  city text not null,
  description text not null check (char_length(description) between 30 and 5000),
  status text not null default 'pending' check (status in ('pending','published','rejected','closed')),
  source_url text,
  verification_status text not null default 'unverified'
    check (verification_status in ('unverified','verified','rejected')),
  verified_by text,
  verified_at timestamptz,
  deadline date,
  constraint opportunities_verified_evidence_check check (
    verification_status <> 'verified'
    or (source_url is not null and verified_by is not null and verified_at is not null)
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Liste privée des modérateurs : aucune écriture/lecture accordée aux rôles applicatifs.
-- Les comptes sont provisionnés uniquement par l'administrateur de la base.
create table if not exists public.moderator_accounts (
  user_id text primary key,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Journal append-only des décisions de modération ; réservé au propriétaire DB.
create table if not exists public.moderation_audit_log (
  id bigint generated always as identity primary key,
  opportunity_id uuid not null references public.opportunities(id) on delete restrict,
  moderator_id text not null,
  decision text not null check (decision in ('publish','reject')),
  reason text not null check (char_length(reason) between 5 and 1000),
  previous_status text not null,
  new_status text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.favorites (
  user_id text not null default auth.user_id(),
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, opportunity_id)
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  created_by text not null default auth.user_id(),
  created_at timestamptz not null default now()
);

create table if not exists public.conversation_members (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id text not null default auth.user_id(),
  joined_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id text not null default auth.user_id(),
  content text not null check (char_length(content) between 1 and 2000),
  created_at timestamptz not null default now()
);

-- Compteur privé de limitation d'envoi : aucune lecture/écriture par les rôles applicatifs.
create table if not exists public.message_rate_limits (
  user_id text primary key,
  window_started_at timestamptz not null,
  message_count integer not null check (message_count between 1 and 10)
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id text not null default auth.user_id(),
  opportunity_id uuid references public.opportunities(id) on delete restrict,  -- conserver la cible tant qu'un signalement existe
  message_id uuid references public.messages(id) on delete restrict,  -- conserver la cible tant qu'un signalement existe
  reason text not null check (char_length(reason) between 5 and 1000),
  created_at timestamptz not null default now(),
  constraint reports_exactly_one_target check ((opportunity_id is not null) <> (message_id is not null))
);

-- Horodatage et index : à valider sur la version PostgreSQL cible.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = pg_catalog
as 'BEGIN
  NEW.updated_at := pg_catalog.now();
  RETURN NEW;
END;';

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists opportunities_set_updated_at on public.opportunities;
create trigger opportunities_set_updated_at
before update on public.opportunities
for each row execute function public.set_updated_at();

create index if not exists opportunities_public_search_idx
  on public.opportunities (status, province, city, kind);
create index if not exists opportunities_deadline_idx
  on public.opportunities (deadline);
create index if not exists opportunities_owner_idx
  on public.opportunities (created_by);
create index if not exists messages_conversation_created_idx
  on public.messages (conversation_id, created_at desc);
create index if not exists conversation_members_user_idx
  on public.conversation_members (user_id);
create index if not exists reports_reporter_idx
  on public.reports (reporter_id);

-- Limite côté base : maximum 10 messages par compte et par minute.
-- Le verrouillage de la ligne rend le compteur atomique en cas d'envois simultanés.
create or replace function public.enforce_message_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as 'DECLARE
  v_actor text;
  v_count integer;
BEGIN
  v_actor := auth.user_id();
  IF v_actor IS NULL OR NEW.sender_id <> v_actor THEN
    RAISE EXCEPTION ''authenticated sender required'';
  END IF;

  INSERT INTO public.message_rate_limits (user_id, window_started_at, message_count)
  VALUES (v_actor, pg_catalog.now(), 1)
  ON CONFLICT (user_id) DO UPDATE
  SET window_started_at = CASE
        WHEN public.message_rate_limits.window_started_at <= pg_catalog.now() - interval ''1 minute''
        THEN pg_catalog.now()
        ELSE public.message_rate_limits.window_started_at
      END,
      message_count = CASE
        WHEN public.message_rate_limits.window_started_at <= pg_catalog.now() - interval ''1 minute''
        THEN 1
        ELSE public.message_rate_limits.message_count + 1
      END
  RETURNING message_count INTO v_count;

  IF v_count > 10 THEN
    RAISE EXCEPTION ''message rate limit exceeded'';
  END IF;
  RETURN NEW;
END;';
revoke all on function public.enforce_message_rate_limit() from public;
revoke all on function public.enforce_message_rate_limit() from anonymous;
revoke all on function public.enforce_message_rate_limit() from authenticated;

drop trigger if exists messages_rate_limit_before_insert on public.messages;
create trigger messages_rate_limit_before_insert
before insert on public.messages
for each row execute function public.enforce_message_rate_limit();

-- Décision de modération : seul un compte explicitement provisionné peut traiter une annonce.
-- La vérification de la source doit être effectuée humainement avant l'appel.
create or replace function public.moderate_opportunity(
  p_opportunity_id uuid,
  p_decision text,
  p_reason text
)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public
as 'DECLARE
  v_actor text;
  v_source text;
  v_previous_status text;
BEGIN
  v_actor := auth.user_id();
  IF v_actor IS NULL THEN
    RAISE EXCEPTION ''authentication required'';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.moderator_accounts ma
    WHERE ma.user_id = v_actor AND ma.is_active = true
  ) THEN
    RAISE EXCEPTION ''moderator access required'';
  END IF;

  IF p_decision IS NULL OR p_decision NOT IN (''publish'', ''reject'') THEN
    RAISE EXCEPTION ''unsupported moderation decision'';
  END IF;

  IF p_reason IS NULL OR pg_catalog.char_length(pg_catalog.btrim(p_reason)) NOT BETWEEN 5 AND 1000 THEN
    RAISE EXCEPTION ''moderation reason must contain 5 to 1000 characters'';
  END IF;

  SELECT o.source_url, o.status INTO v_source, v_previous_status
  FROM public.opportunities o
  WHERE o.id = p_opportunity_id AND o.status = ''pending''
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION ''pending opportunity not found'';
  END IF;

  IF p_decision = ''publish'' THEN
    IF v_source IS NULL OR v_source !~* ''^https://'' THEN
      RAISE EXCEPTION ''a secure source URL is required'';
    END IF;

    UPDATE public.opportunities
    SET status = ''published'',
        verification_status = ''verified'',
        verified_by = v_actor,
        verified_at = pg_catalog.now()
    WHERE id = p_opportunity_id AND status = ''pending'';
  ELSE
    UPDATE public.opportunities
    SET status = ''rejected'',
        verification_status = ''rejected'',
        verified_by = v_actor,
        verified_at = pg_catalog.now()
    WHERE id = p_opportunity_id AND status = ''pending'';
  END IF;

  INSERT INTO public.moderation_audit_log
    (opportunity_id, moderator_id, decision, reason, previous_status, new_status)
  VALUES (
    p_opportunity_id, v_actor, p_decision, pg_catalog.btrim(p_reason),
    v_previous_status, CASE WHEN p_decision = ''publish'' THEN ''published'' ELSE ''rejected'' END
  );
END;';
revoke all on function public.moderate_opportunity(uuid, text, text) from public;
revoke all on function public.moderate_opportunity(uuid, text, text) from anonymous;
grant execute on function public.moderate_opportunity(uuid, text, text) to authenticated;

-- Toutes les tables exposées sont protégées par RLS.
alter table public.profiles enable row level security;
alter table public.institutions enable row level security;
alter table public.opportunities enable row level security;
alter table public.favorites enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;
alter table public.message_rate_limits enable row level security;
alter table public.reports enable row level security;
alter table public.moderator_accounts enable row level security;
alter table public.moderation_audit_log enable row level security;

-- Accès minimal par rôle. Les politiques ci-dessous filtrent ensuite chaque ligne.
grant usage on schema public to anonymous, authenticated;
grant select on public.institutions, public.opportunities to anonymous;
grant select, insert, update on public.profiles to authenticated;
grant select on public.institutions to authenticated;
-- Les utilisateurs ordinaires ne peuvent ni écrire le statut, ni la preuve de vérification.
-- Les privilèges au niveau colonne remplacent les anciens privilèges globaux INSERT/UPDATE.
revoke insert, update on public.opportunities from authenticated;
grant select on public.opportunities to authenticated;
grant insert (title, organization, kind, province, city, description, source_url, deadline)
  on public.opportunities to authenticated;
grant update (title, organization, kind, province, city, description, source_url, deadline)
  on public.opportunities to authenticated;
grant select, insert, delete on public.favorites to authenticated;
grant select on public.conversations to authenticated;
grant select on public.conversation_members to authenticated;
grant select on public.messages to authenticated;
revoke all on public.message_rate_limits from public, anonymous, authenticated;
revoke all on public.moderation_audit_log from public, anonymous, authenticated;
revoke insert on public.messages from authenticated;
grant insert (conversation_id, content) on public.messages to authenticated;
grant select on public.reports to authenticated;
revoke insert on public.reports from authenticated;
grant insert (opportunity_id, message_id, reason) on public.reports to authenticated;

-- Profils : annuaire public uniquement sur opt-in ; compte privé visible par son propriétaire.
create policy profiles_public_read on public.profiles
  for select to anonymous, authenticated using (is_public = true);
create policy profiles_owner_read on public.profiles
  for select to authenticated using (user_id = (select auth.user_id()));
create policy profiles_owner_insert on public.profiles
  for insert to authenticated with check (user_id = (select auth.user_id()));
create policy profiles_owner_update on public.profiles
  for update to authenticated
  using (user_id = (select auth.user_id()))
  with check (user_id = (select auth.user_id()));

-- Établissements : lecture publique limitée aux fiches vérifiées.
create policy institutions_verified_read on public.institutions
  for select to anonymous, authenticated using (is_verified = true);

-- Opportunités : lecture publique des annonces publiées ; propriétaire voit ses brouillons.
create policy opportunities_published_read on public.opportunities
  for select to anonymous, authenticated
  using (
    status = 'published'
    and verification_status = 'verified'
    and source_url is not null
    and verified_by is not null
    and verified_at is not null
    and (deadline is null or deadline >= current_date)
  );
create policy opportunities_owner_read on public.opportunities
  for select to authenticated using (created_by = (select auth.user_id()));
-- Un utilisateur peut créer et corriger ses annonces en attente, mais pas les publier lui-même.
create policy opportunities_owner_insert_pending on public.opportunities
  for insert to authenticated
  with check (created_by = (select auth.user_id()) and status = 'pending');
create policy opportunities_owner_update_pending on public.opportunities
  for update to authenticated
  using (created_by = (select auth.user_id()) and status = 'pending')
  with check (created_by = (select auth.user_id()) and status = 'pending');

-- Favoris : strictement privés.
create policy favorites_owner_all on public.favorites
  for all to authenticated
  using (user_id = (select auth.user_id()))
  with check (user_id = (select auth.user_id()));

-- Création transactionnelle : aucun INSERT direct dans conversations ou conversation_members.
-- Le destinataire doit déjà posséder un profil ; la fonction ajoute exactement les deux membres.
create or replace function public.start_conversation(p_recipient_id text)
returns uuid
language plpgsql
security definer
set search_path = pg_catalog, public
as 'DECLARE
  v_actor text;
  v_conversation_id uuid;
BEGIN
  v_actor := auth.user_id();
  IF v_actor IS NULL THEN
    RAISE EXCEPTION ''authentication required'';
  END IF;
  IF p_recipient_id IS NULL OR pg_catalog.btrim(p_recipient_id) = '''' OR p_recipient_id = v_actor THEN
    RAISE EXCEPTION ''invalid recipient'';
  END IF;

  -- Sérialise les créations pour cette paire, afin d'éviter les doublons concurrents.
  PERFORM pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtext(pg_catalog.least(v_actor, p_recipient_id) || ':' ||
                        pg_catalog.greatest(v_actor, p_recipient_id))::bigint
  );

  -- Réutilise la conversation privée existante entre ces deux membres.
  SELECT c.id INTO v_conversation_id
  FROM public.conversations c
  WHERE EXISTS (
    SELECT 1 FROM public.conversation_members cm
    WHERE cm.conversation_id = c.id AND cm.user_id = v_actor
  )
  AND EXISTS (
    SELECT 1 FROM public.conversation_members cm
    WHERE cm.conversation_id = c.id AND cm.user_id = p_recipient_id
  )
  AND (SELECT pg_catalog.count(*) FROM public.conversation_members cm
       WHERE cm.conversation_id = c.id) = 2
  ORDER BY c.created_at
  LIMIT 1;

  IF v_conversation_id IS NOT NULL THEN
    RETURN v_conversation_id;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id = v_actor) THEN
    RAISE EXCEPTION ''sender profile required'';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id = p_recipient_id) THEN
    RAISE EXCEPTION ''recipient profile not found'';
  END IF;

  INSERT INTO public.conversations (created_by)
  VALUES (v_actor)
  RETURNING id INTO v_conversation_id;

  INSERT INTO public.conversation_members (conversation_id, user_id)
  VALUES (v_conversation_id, v_actor), (v_conversation_id, p_recipient_id);

  RETURN v_conversation_id;
END;';
revoke all on function public.start_conversation(text) from public;
revoke all on function public.start_conversation(text) from anonymous;
grant execute on function public.start_conversation(text) to authenticated;

-- Conversations : seul un membre lit ; la création passe exclusivement par la fonction ci-dessus.
create policy conversations_member_read on public.conversations
  for select to authenticated
  using (exists (
    select 1 from public.conversation_members cm
    where cm.conversation_id = id and cm.user_id = (select auth.user_id())
  ));
create policy conversations_creator_insert on public.conversations
  for insert to authenticated
  with check (created_by = (select auth.user_id()));

create policy conversation_members_self_read on public.conversation_members
  for select to authenticated
  using (user_id = (select auth.user_id()));
-- Aucun INSERT direct sur les membres : l'ajout d'un correspondant devra passer
-- par une procédure serveur d'invitation vérifiant le créateur et le destinataire.

-- Messages : lecture et envoi uniquement pour les membres de la conversation.
create policy messages_member_read on public.messages
  for select to authenticated
  using (exists (
    select 1 from public.conversation_members cm
    where cm.conversation_id = messages.conversation_id and cm.user_id = (select auth.user_id())
  ));
create policy messages_member_insert on public.messages
  for insert to authenticated
  with check (
    sender_id = (select auth.user_id())
    and exists (
      select 1 from public.conversation_members cm
      where cm.conversation_id = messages.conversation_id and cm.user_id = (select auth.user_id())
    )
  );

-- Signalements : un utilisateur peut envoyer et relire ses propres signalements.
create policy reports_owner_read on public.reports
  for select to authenticated using (reporter_id = (select auth.user_id()));
create policy reports_owner_insert on public.reports
  for insert to authenticated
  with check (
    reporter_id = (select auth.user_id())
    and (
      (
        opportunity_id is not null
        and exists (
          select 1 from public.opportunities o
          where o.id = reports.opportunity_id
            and o.status = 'published'
            and o.verification_status = 'verified'
            and o.source_url is not null
            and o.verified_by is not null
            and o.verified_at is not null
            and (o.deadline is null or o.deadline >= current_date)
        )
      )
      or
      (
        message_id is not null
        and exists (
          select 1
          from public.messages m
          join public.conversation_members cm
            on cm.conversation_id = m.conversation_id
          where m.id = reports.message_id
            and cm.user_id = (select auth.user_id())
        )
      )
    )
  );

commit;

-- À compléter avant production :
-- 1) Flux sécurisé d'invitation/ajout du second membre à une conversation.
-- 2) Rôle de modération séparé et contrôlé côté serveur pour publier les annonces.
-- 3) Validation des textes et masquage des numéros dans l'interface, sans remplacer RLS.
-- 4) Tests d'accès anonyme, utilisateur A/utilisateur B et accès modérateur.
-- 5) Vérifier les GRANT et policies dans Neon Advisors avant d'exposer la Data API.
