-- Journal des agents IA (Edge Functions, Claude Cowork) et liste des administrateurs
-- qui peuvent le lire.
--
-- Ces deux tables ont d'abord été créées dans le SQL Editor de Supabase (2 déc.) ;
-- ce fichier les rattache à l'historique des migrations. Il est écrit pour pouvoir
-- être rejoué sans erreur sur une base où elles existent déjà.

-- ===== LISTES FERMÉES =====

do $$ begin
  create type public.declencheur_agent as enum ('manuel', 'schedule', 'webhook', 'db_trigger');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.statut_agent as enum ('succes', 'echec');
exception when duplicate_object then null; end $$;

-- ===== ADMINISTRATEURS =====

-- Comptes autorisés à lire le journal des agents. Rempli à la main (service_role),
-- jamais depuis l'application.
create table if not exists public.administrateurs (
  utilisateur_id uuid primary key references auth.users (id) on delete cascade,
  created_at     timestamptz not null default now()
);

alter table public.administrateurs enable row level security;

-- Chacun peut seulement vérifier s'il est lui-même administrateur.
drop policy if exists administrateurs_lecture on public.administrateurs;
create policy administrateurs_lecture on public.administrateurs
  for select to authenticated
  using (utilisateur_id = (select auth.uid()));

-- ===== JOURNAL DES AGENTS =====

-- Une ligne par exécution d'un agent : entrée, sortie, durée, coût, statut.
-- Écrit uniquement par les Edge Functions (service_role, qui contourne la RLS).
create table if not exists public.agent_logs (
  id             uuid primary key default gen_random_uuid(),
  nom_agent      text not null,
  version        text not null default 'agent-v1',
  declencheur    public.declencheur_agent not null,
  utilisateur_id uuid,                    -- utilisateur concerné, vide pour un passage planifié global
  entree         jsonb,
  sortie         jsonb,
  duree_ms       integer,
  cout_usd       numeric(10, 6),
  tokens_entree  integer,
  tokens_sortie  integer,
  statut         public.statut_agent not null,
  erreur         text,
  created_at     timestamptz not null default now()
);

create index if not exists agent_logs_agent_date_idx
  on public.agent_logs (nom_agent, created_at desc);

alter table public.agent_logs enable row level security;

-- Lecture réservée aux administrateurs ; aucune policy d'écriture : seul service_role écrit.
drop policy if exists agent_logs_lecture_admin on public.agent_logs;
create policy agent_logs_lecture_admin on public.agent_logs
  for select to authenticated
  using (exists (
    select 1 from public.administrateurs a
    where a.utilisateur_id = (select auth.uid())
  ));
