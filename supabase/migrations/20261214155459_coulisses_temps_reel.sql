-- Coulisses (PRD F8) : dashboard réservé aux administrateurs, mis à jour en temps réel.
--
-- 1. est_administrateur() : la base dit si le compte connecté est dans « administrateurs ».
--    La page /monitoring (onglet Suivi en temps réel) s'appuie dessus (sinon « Page introuvable »).
-- 2. Deux statistiques calculées dans la base, qui refusent tout compte non administrateur :
--    même en appelant l'API directement, un autre compte n'obtient rien.
--    Elles restent en « security invoker » : la RLS s'applique, l'administratrice ne voit que ses données.
--    Le journal des agents (agent_logs) est déjà protégé par sa RLS (lecture administrateurs seulement).
-- 3. Supabase Realtime sur opportunites, actions et agent_logs : la page reçoit chaque changement
--    (RLS respectée) et recalcule ses graphiques sans recharger.
-- Fichier rejouable sans erreur.

-- ===== 1. EST-CE UN ADMINISTRATEUR ? =====

create or replace function public.est_administrateur()
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1 from public.administrateurs a
    where a.user_id = (select auth.uid())
  );
$$;

revoke all on function public.est_administrateur() from public, anon;
grant execute on function public.est_administrateur() to authenticated;

-- ===== 2. STATISTIQUES DES COULISSES =====

-- Opportunités en cours (non archivées) par étape : nombre et montant
create or replace function public.coulisses_opportunites_par_etape()
returns table (etape public.etape, nombre integer, montant numeric)
language plpgsql
stable
set search_path = ''
as $$
#variable_conflict use_column
begin
  if not public.est_administrateur() then
    raise exception 'Accès réservé aux administrateurs' using errcode = '42501';
  end if;
  return query
    select e.etape, count(o.id)::integer, coalesce(sum(o.montant), 0)
    from unnest(enum_range(null::public.etape)) as e(etape)
    left join public.opportunites o on o.etape = e.etape and o.archivee_le is null
    group by e.etape
    order by e.etape;
end;
$$;

-- Actions faites par semaine (lundi → dimanche, heure de Paris), semaines vides comprises
create or replace function public.coulisses_actions_par_semaine(nb_semaines integer default 8)
returns table (semaine date, faites integer)
language plpgsql
stable
set search_path = ''
as $$
#variable_conflict use_column
declare
  lundi date := date_trunc('week', (now() at time zone 'Europe/Paris'))::date;
begin
  if not public.est_administrateur() then
    raise exception 'Accès réservé aux administrateurs' using errcode = '42501';
  end if;
  return query
    select s.semaine::date,
           count(a.id)::integer
    from generate_series((lundi - (least(greatest(nb_semaines, 1), 52) - 1) * 7)::timestamp, lundi::timestamp, interval '7 days') as s(semaine)
    left join public.actions a
      on a.statut = 'faite'
     and date_trunc('week', (a.faite_le at time zone 'Europe/Paris'))::date = s.semaine::date
    group by s.semaine
    order by s.semaine;
end;
$$;

revoke all on function public.coulisses_opportunites_par_etape() from public, anon;
revoke all on function public.coulisses_actions_par_semaine(integer) from public, anon;
grant execute on function public.coulisses_opportunites_par_etape() to authenticated;
grant execute on function public.coulisses_actions_par_semaine(integer) to authenticated;

-- ===== 3. TEMPS RÉEL =====

do $$
declare
  t text;
begin
  foreach t in array array['opportunites', 'actions', 'agent_logs'] loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
    ) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;
