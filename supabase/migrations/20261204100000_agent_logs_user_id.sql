-- agent_logs et administrateurs alignés sur les autres tables :
-- utilisateur_id → user_id, clé étrangère vers profils (id) avec suppression en cascade.
-- Les journaux contiennent des phrases dictées et des notes privées : ils partent avec le
-- compte (droit à l'oubli). user_id reste facultatif dans agent_logs (passages globaux).
-- La purge à 90 jours est dans 20261202110436_purge_agent_logs_90_jours.sql.
-- Fichier rejouable sans erreur.

-- ===== ADMINISTRATEURS =====

do $$ begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'administrateurs'
               and column_name = 'utilisateur_id') then
    alter table public.administrateurs rename column utilisateur_id to user_id;
  end if;
end $$;

alter table public.administrateurs
  drop constraint if exists administrateurs_utilisateur_id_fkey,
  drop constraint if exists administrateurs_user_id_fkey;
alter table public.administrateurs
  add constraint administrateurs_user_id_fkey
  foreign key (user_id) references public.profils (id) on delete cascade;

drop policy if exists administrateurs_lecture on public.administrateurs;
create policy administrateurs_lecture on public.administrateurs
  for select to authenticated
  using (user_id = (select auth.uid()));

-- ===== JOURNAL DES AGENTS =====

do $$ begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'agent_logs'
               and column_name = 'utilisateur_id') then
    alter table public.agent_logs rename column utilisateur_id to user_id;
  end if;
end $$;

alter table public.agent_logs
  drop constraint if exists agent_logs_user_id_fkey;
alter table public.agent_logs
  add constraint agent_logs_user_id_fkey
  foreign key (user_id) references public.profils (id) on delete cascade;

-- Accélère la suppression en cascade à la suppression d'un compte.
create index if not exists agent_logs_user_idx on public.agent_logs (user_id);

drop policy if exists agent_logs_lecture_admin on public.agent_logs;
create policy agent_logs_lecture_admin on public.agent_logs
  for select to authenticated
  using (exists (
    select 1 from public.administrateurs a
    where a.user_id = (select auth.uid())
  ));
