-- =====================================================================
-- Ariane — schéma initial (Supabase / PostgreSQL 17, région Paris)
-- 28 nov. 2026 · fusion du refinement données/RGPD (24-25 nov.)
-- et des besoins apparus pendant le développement du front.
-- Noms en français, sans accents. Colonnes Supabase conservées : user_id, created_at, updated_at.
-- =====================================================================


-- =====================================================================
-- 1. LISTES FERMÉES (ENUM)
-- =====================================================================

create type public.rythme as enum ('quotidien', 'hebdo');
create type public.jour_semaine as enum ('lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche');
create type public.persona_demo as enum ('product_designer', 'webdesigner', 'developpeur');
create type public.type_critere as enum ('type_cible', 'secteur', 'zone', 'effectif', 'site');
create type public.type_cible as enum ('tpe_pme', 'porteur_projet', 'agence');
create type public.site_statut as enum ('renseigne', 'pas_de_site', 'a_verifier');
create type public.statut_poste as enum ('actif', 'a_quitte');
create type public.etape as enum ('a_contacter', 'contacte', 'en_discussion', 'proposition_envoyee', 'signe', 'pas_pour_cette_fois');
create type public.delai_relance_refus as enum ('six_mois', 'un_an');
create type public.type_echange as enum ('rencontre', 'rdv_sur_place', 'appel', 'visio', 'email', 'note');
create type public.sens_echange as enum ('envoye', 'recu');
create type public.type_action as enum ('premier_contact', 'relance', 'reponse', 'rdv_a_preparer', 'proposition', 'document_promis', 'autre');
create type public.statut_action as enum ('a_faire', 'faite', 'reportee');
create type public.origine_action as enum ('automatique', 'manuelle');
create type public.statut_message as enum ('brouillon', 'envoye');
create type public.type_document as enum ('fichier', 'lien');
create type public.canal_contact as enum ('telephone', 'email', 'rencontre', 'autre');
create type public.source_suggestion as enum ('sirene', 'google_places', 'autre');
create type public.statut_suggestion as enum ('proposee', 'acceptee', 'ecartee');


-- =====================================================================
-- 2. TABLES
-- Règles de suppression :
--   - user_id -> profils : ON DELETE CASCADE (supprimer son compte supprime tout, remet la démo à zéro)
--   - entreprises / contacts / échanges : NO ACTION (suppression bloquée s'ils sont utilisés :
--     on archive ou on pseudonymise)
--   - carte supprimée -> ses actions, messages et documents sont supprimés
--     (bloqué si elle a des échanges ou si elle est Signé)
--   - action supprimée -> le message est conservé, détaché
-- =====================================================================

-- L'utilisateur (le freelance) et ses réglages. Un compte démo est marqué est_demo.
create table public.profils (
  id uuid primary key references auth.users (id) on delete cascade,
  prenom varchar(100) not null default '',
  nom varchar(100) not null default '',
  offre text,                                   -- obligatoire pour l'IA, saisie au parcours de démarrage
  rythme public.rythme,
  jours public.jour_semaine[] not null default '{}',   -- jours de prospection si rythme hebdo
  delai_relance smallint not null default 7 check (delai_relance > 0),  -- jours sans réponse avant relance
  objectif_mois smallint check (objectif_mois > 0),
  parcours_termine boolean not null default false,
  est_demo boolean not null default false,
  persona_demo public.persona_demo,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profils_persona_si_demo check (persona_demo is null or est_demo)
);

-- Critères du client idéal, base du score.
create table public.criteres (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profils (id) on delete cascade,
  critere public.type_critere not null,
  valeur varchar(255) not null,                 -- ex. « boulangerie », « 31 », « pas_de_site »
  importance smallint not null check (importance between 1 and 3),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Une entreprise prospectée, complétée par l'API Recherche d'entreprises quand elle est retrouvée.
create table public.entreprises (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profils (id) on delete cascade,
  nom varchar(255) not null,
  siret char(14) check (siret ~ '^[0-9]{14}$'),
  adresse varchar(255),
  code_postal varchar(10),
  ville varchar(100),
  departement varchar(3),                       -- « 31 », sert au critère de zone
  secteur_code varchar(6),                      -- code NAF officiel
  secteur_libelle varchar(255),
  effectif varchar(2),                          -- tranche d'effectif INSEE
  type_cible public.type_cible,
  site_web varchar(500),
  site_statut public.site_statut not null default 'a_verifier',
  auto_completee boolean not null default false,
  archivee_le timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, siret)
);

-- Une personne : une seule fiche, même si elle change d'entreprise.
create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profils (id) on delete cascade,
  prenom varchar(100),                          -- vidés à la pseudonymisation
  nom varchar(100),
  email varchar(255),
  telephone varchar(30),
  linkedin varchar(500),
  pseudonymise_le timestamptz,                  -- 3 ans sans échange, ou demande de suppression
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Lien daté entre un contact et une entreprise (parcours « anciennement chez… »).
create table public.postes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profils (id) on delete cascade,
  contact_id uuid not null references public.contacts (id),
  entreprise_id uuid not null references public.entreprises (id),
  fonction varchar(100),                        -- conservée après pseudonymisation
  statut public.statut_poste not null default 'actif',
  debut date,
  fin date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint postes_dates_ordre check (fin is null or debut is null or fin >= debut)
);

-- Personnes ayant refusé d'être contactées (conservé après effacement de la fiche).
create table public.ne_plus_contacter (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profils (id) on delete cascade,
  contact_id uuid references public.contacts (id) on delete set null,
  prenom varchar(100) not null,
  nom varchar(100) not null,
  entreprise_nom varchar(255),
  contexte_refus text,                          -- ex. « contactée pour un site vitrine »
  refuse_le timestamptz not null,
  debloque_le timestamptz,
  canal_deblocage public.canal_contact,
  contexte_deblocage text,                      -- preuve que le nouveau contact vient de la personne
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ne_plus_contacter_deblocage_complet check (
    debloque_le is null or (canal_deblocage is not null and contexte_deblocage is not null)
  )
);

-- Une carte du kanban = un projet (ou un lot de projets) à un instant T.
create table public.opportunites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profils (id) on delete cascade,
  entreprise_id uuid references public.entreprises (id),   -- vide pour un porteur de projet
  contact_id uuid references public.contacts (id),         -- contact principal, destinataire des messages
  titre varchar(255) not null,                  -- ex. « Site vitrine »
  offre_visee varchar(255),
  montant numeric(10,2) check (montant >= 0),
  etape public.etape not null default 'a_contacter',
  score smallint not null default 0 check (score between 0 and 100),
  raison_score varchar(255),                    -- ex. « TPE · secteur visé · site absent »
  date_changement_etape timestamptz not null default now(),
  date_signature date,
  motif_perte text,                             -- motif « Pas pour cette fois »
  relance_refus public.delai_relance_refus,     -- 6 mois / 1 an, seulement pour « Pas pour cette fois »
  date_recontact date,
  celebree boolean not null default false,      -- célébration affichée une seule fois
  archivee_le timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint opportunites_entreprise_ou_contact check (entreprise_id is not null or contact_id is not null),
  constraint opportunites_relance_si_refus check (relance_refus is null or etape = 'pas_pour_cette_fois'),
  constraint opportunites_signature_si_signe check (date_signature is null or etape = 'signe')
);

-- Historique : rencontre, rendez-vous, appel, visio, email ou note.
-- Rattaché au moins à une personne ou à une entreprise ; la carte est facultative.
create table public.echanges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profils (id) on delete cascade,
  contact_id uuid references public.contacts (id),
  entreprise_id uuid references public.entreprises (id),     -- entreprise au moment de l'échange
  opportunite_id uuid references public.opportunites (id),   -- bloque la suppression de la carte
  type public.type_echange not null,
  date timestamptz not null,
  duree_min smallint check (duree_min > 0),
  resume text,                                  -- effacé à la pseudonymisation
  texte_origine text,                           -- phrase dictée, effacée à la pseudonymisation
  sens public.sens_echange,                     -- seulement pour un email
  lien_email varchar(500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint echanges_contact_ou_entreprise check (contact_id is not null or entreprise_id is not null),
  constraint echanges_champs_email check (type = 'email' or (sens is null and lien_email is null))
);

-- Actions à faire, préparées par l'automatisation ou ajoutées par l'utilisateur.
create table public.actions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profils (id) on delete cascade,
  opportunite_id uuid not null references public.opportunites (id) on delete cascade,
  contact_id uuid references public.contacts (id),
  type public.type_action not null,
  date_prevue date not null,
  heure time,
  statut public.statut_action not null default 'a_faire',
  origine public.origine_action not null,
  contexte text,                                -- contexte du dernier échange
  faite_le timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint actions_faite_le_si_faite check (faite_le is null or statut = 'faite')
);

-- Messages préparés par l'IA (dont le brouillon d'une action), jamais envoyés automatiquement.
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profils (id) on delete cascade,
  opportunite_id uuid not null references public.opportunites (id) on delete cascade,
  contact_id uuid references public.contacts (id),
  action_id uuid references public.actions (id) on delete set null,
  angle varchar(500),                           -- pourquoi contacter maintenant, en une phrase
  texte text not null,
  statut public.statut_message not null default 'brouillon',
  envoye_le timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint messages_envoye_le_si_envoye check (envoye_le is null or statut = 'envoye')
);

-- Bloc « À savoir » : notes sur une entreprise ou un contact.
-- privee = false : envoyée à l'IA ; privee = true : jamais envoyée.
create table public.notes_a_savoir (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profils (id) on delete cascade,
  entreprise_id uuid references public.entreprises (id) on delete cascade,
  contact_id uuid references public.contacts (id) on delete cascade,
  texte text not null,
  privee boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint notes_entreprise_ou_contact check (entreprise_id is not null or contact_id is not null)
);

-- Documents d'une opportunité : fichier (bucket privé « documents ») ou lien.
create table public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profils (id) on delete cascade,
  opportunite_id uuid not null references public.opportunites (id) on delete cascade,
  nom varchar(255) not null,
  type public.type_document not null,
  chemin_storage varchar(500),                  -- si fichier : « <user_id>/<fichier> »
  url varchar(1000),                            -- si lien
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint documents_fichier_ou_lien check (
    (type = 'fichier' and chemin_storage is not null) or (type = 'lien' and url is not null)
  )
);

-- Suggestions de nouveaux prospects (nouvelles entreprises via données publiques, Google…).
-- Rien n'entre dans le kanban sans acceptation de l'utilisateur.
create table public.suggestions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profils (id) on delete cascade,
  source public.source_suggestion not null,
  identifiant_externe varchar(255) not null,    -- SIRET, identifiant Google…
  nom varchar(255) not null,
  siret char(14) check (siret ~ '^[0-9]{14}$'),
  ville varchar(100),
  departement varchar(3),
  secteur_code varchar(6),
  secteur_libelle varchar(255),
  date_creation_entreprise date,
  site_statut public.site_statut not null default 'a_verifier',
  score smallint not null default 0 check (score between 0 and 100),
  raison_score varchar(255),
  statut public.statut_suggestion not null default 'proposee',
  entreprise_id uuid references public.entreprises (id) on delete set null,  -- rempli à l'acceptation
  donnees_source jsonb,                         -- réponse brute de l'API, pour vérifier
  traitee_le timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, source, identifiant_externe) -- ne jamais reproposer la même entreprise
);


-- =====================================================================
-- 3. INDEX
-- =====================================================================

-- Un seul poste actif par contact
create unique index postes_un_actif_par_contact on public.postes (contact_id) where statut = 'actif';

-- Recherche de doublons
create index entreprises_nom_idx on public.entreprises (user_id, lower(nom));
create index contacts_email_idx on public.contacts (user_id, lower(email));
create index contacts_nom_idx on public.contacts (user_id, lower(nom), lower(prenom));
create index ne_plus_contacter_nom_idx on public.ne_plus_contacter (user_id, lower(nom), lower(prenom));

-- Écrans principaux
create index opportunites_etape_idx on public.opportunites (user_id, etape) where archivee_le is null;
create index opportunites_entreprise_idx on public.opportunites (entreprise_id);
create index opportunites_contact_idx on public.opportunites (contact_id);
create index postes_entreprise_idx on public.postes (entreprise_id);
create index echanges_contact_idx on public.echanges (contact_id, date desc);
create index echanges_entreprise_idx on public.echanges (entreprise_id, date desc);
create index echanges_opportunite_idx on public.echanges (opportunite_id);
create index actions_date_idx on public.actions (user_id, date_prevue) where statut <> 'faite';
create index actions_opportunite_idx on public.actions (opportunite_id);
create index messages_opportunite_idx on public.messages (opportunite_id);
create index messages_action_idx on public.messages (action_id);
create index notes_entreprise_idx on public.notes_a_savoir (entreprise_id);
create index notes_contact_idx on public.notes_a_savoir (contact_id);
create index documents_opportunite_idx on public.documents (opportunite_id);
create index criteres_user_idx on public.criteres (user_id);
create index suggestions_statut_idx on public.suggestions (user_id, statut, score desc);


-- =====================================================================
-- 4. AUTOMATISMES (triggers)
-- =====================================================================

-- 4.1 updated_at mis à jour automatiquement
create or replace function public.maj_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array[
    'profils', 'criteres', 'entreprises', 'contacts', 'postes', 'ne_plus_contacter',
    'opportunites', 'echanges', 'actions', 'messages', 'notes_a_savoir', 'documents', 'suggestions'
  ] loop
    execute format(
      'create trigger maj_updated_at before update on public.%I
       for each row execute function public.maj_updated_at()', t);
  end loop;
end;
$$;

-- 4.2 date_changement_etape mise à jour quand la carte change d'étape
create or replace function public.maj_date_changement_etape()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.etape is distinct from old.etape then
    new.date_changement_etape = now();
  end if;
  return new;
end;
$$;

create trigger maj_date_changement_etape
  before update of etape on public.opportunites
  for each row execute function public.maj_date_changement_etape();

-- 4.3 Une carte Signé ne peut qu'être archivée (sauf suppression du compte entier)
create or replace function public.bloquer_suppression_carte_signee()
returns trigger language plpgsql set search_path = '' as $$
begin
  if old.etape = 'signe'
     and exists (select 1 from public.profils p where p.id = old.user_id) then
    raise exception 'Une carte Signé ne peut pas être supprimée : archivez-la.';
  end if;
  return old;
end;
$$;

create trigger bloquer_suppression_carte_signee
  before delete on public.opportunites
  for each row execute function public.bloquer_suppression_carte_signee();

-- 4.4 Création automatique du profil à l'inscription
create or replace function public.creer_profil()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profils (id, prenom, nom)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'prenom', ''),
    coalesce(new.raw_user_meta_data ->> 'nom', '')
  );
  return new;
end;
$$;

create trigger creer_profil_a_inscription
  after insert on auth.users
  for each row execute function public.creer_profil();


-- =====================================================================
-- 5. SÉCURITÉ : ROW LEVEL SECURITY
-- Chaque utilisateur ne lit et n'écrit que ses propres données.
-- =====================================================================

alter table public.profils enable row level security;

create policy "profils_lecture" on public.profils
  for select to authenticated using (id = (select auth.uid()));
create policy "profils_modification" on public.profils
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
-- Pas d'insert (fait par le trigger) ni de delete (passe par la suppression du compte).

do $$
declare t text;
begin
  foreach t in array array[
    'criteres', 'entreprises', 'contacts', 'postes', 'ne_plus_contacter', 'opportunites',
    'echanges', 'actions', 'messages', 'notes_a_savoir', 'documents', 'suggestions'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "%1$s_lecture" on public.%1$I for select to authenticated
      using (user_id = (select auth.uid()))', t);
    execute format('create policy "%1$s_ajout" on public.%1$I for insert to authenticated
      with check (user_id = (select auth.uid()))', t);
    execute format('create policy "%1$s_modification" on public.%1$I for update to authenticated
      using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);
    execute format('create policy "%1$s_suppression" on public.%1$I for delete to authenticated
      using (user_id = (select auth.uid()))', t);
  end loop;
end;
$$;


-- =====================================================================
-- 6. STOCKAGE : bucket privé « documents »
-- Chaque fichier est rangé dans un dossier au nom de l'utilisateur : <user_id>/<fichier>
-- =====================================================================

insert into storage.buckets (id, name, public) values ('documents', 'documents', false);

create policy "documents_fichiers_lecture" on storage.objects
  for select to authenticated
  using (bucket_id = 'documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "documents_fichiers_ajout" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "documents_fichiers_modification" on storage.objects
  for update to authenticated
  using (bucket_id = 'documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "documents_fichiers_suppression" on storage.objects
  for delete to authenticated
  using (bucket_id = 'documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
