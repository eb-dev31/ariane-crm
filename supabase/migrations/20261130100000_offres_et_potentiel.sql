-- =====================================================================
-- Offres multiples, critères par offre, score d'adéquation + score de potentiel
-- 30 nov. 2026
-- =====================================================================

-- 1. Les offres de l'utilisateur (1 à 5), qui remplacent la phrase unique profils.offre
create table public.offres (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profils (id) on delete cascade,
  nom varchar(100) not null,                    -- ex. « Sites web », « Outils métier », « Sous-traitance agences »
  description text,                             -- une phrase, envoyée à l'IA pour rédiger les messages
  ordre smallint not null default 0,
  archivee_le timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index offres_user_idx on public.offres (user_id, ordre);

create trigger maj_updated_at before update on public.offres
  for each row execute function public.maj_updated_at();

alter table public.offres enable row level security;
create policy "offres_lecture" on public.offres for select to authenticated using (user_id = (select auth.uid()));
create policy "offres_ajout" on public.offres for insert to authenticated with check (user_id = (select auth.uid()));
create policy "offres_modification" on public.offres for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "offres_suppression" on public.offres for delete to authenticated using (user_id = (select auth.uid()));

alter table public.profils drop column offre;

-- 2. Critères rattachés à une offre (offre_id vide = critère commun à toutes, ex. la zone).
--    Plusieurs lignes du même critère = choix multiple (ex. type_cible tpe_pme + agence).
--    Nouveaux critères utiles aux outils métier : nombre d'établissements, ancienneté.
alter type public.type_critere add value 'etablissements';
alter type public.type_critere add value 'anciennete';
alter table public.criteres add column offre_id uuid references public.offres (id) on delete cascade;
create index criteres_offre_idx on public.criteres (offre_id);

-- 3. Données publiques utiles au score (API Recherche d'entreprises / Sirene)
alter table public.entreprises add column date_creation date;
alter table public.entreprises add column nb_etablissements smallint check (nb_etablissements >= 0);

-- 4. Carte rattachée à une offre ; deux scores
alter table public.opportunites drop column offre_visee;
alter table public.opportunites add column offre_id uuid references public.offres (id) on delete set null;
create index opportunites_offre_idx on public.opportunites (offre_id);

create type public.signal_potentiel as enum (
  'besoin_exprime',        -- a exprimé un besoin
  'outils_bricoles',       -- gère sur papier, Excel, outils bricolés
  'budget_evoque',         -- budget évoqué
  'decideur_joignable'     -- décideur joignable
);
alter table public.opportunites rename column score to score_adequation;     -- automatique, données publiques
alter table public.opportunites rename column raison_score to raison_adequation;
alter table public.opportunites add column signaux public.signal_potentiel[] not null default '{}';  -- cochés par l'utilisateur
alter table public.opportunites add column score smallint not null default 0 check (score between 0 and 100); -- score affiché (combiné)

-- 5. Suggestions : offre qui correspond le mieux
alter table public.suggestions add column offre_id uuid references public.offres (id) on delete set null;
alter table public.suggestions add column nb_etablissements smallint check (nb_etablissements >= 0);
