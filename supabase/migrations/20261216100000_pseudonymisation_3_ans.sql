-- Pseudonymisation automatique des contacts sans échange depuis 3 ans (PRD, RGPD : durée de conservation).
-- Même logique que « Supprimer le contact » sur la fiche (src/hooks/useFicheProspect.ts, supprimerContact) :
--   - contact : prénom, nom, email, téléphone et LinkedIn vidés, pseudonymise_le posé ;
--   - échanges du contact : résumé et texte d'origine effacés (dates, types et durées gardés : mini-historique) ;
--   - notes « À savoir » sur le contact : supprimées ;
--   - cartes dont il est le contact principal : plus de destinataire (contact_id vidé), sauf une carte sans
--     entreprise (porteur de projet), que la base refuserait de laisser sans rattachement : elle garde le lien
--     vers le contact, désormais anonyme.
-- Le poste (fonction, entreprise) est gardé, comme sur la fiche.
--
-- Contact concerné : pas encore pseudonymisé, créé il y a plus de 3 ans, et aucun échange avec lui
-- (passé ou prévu) daté de moins de 3 ans.
-- Tâche pg_cron « pseudonymisation_3_ans », le 1er de chaque mois à 4 h UTC. Chaque passage laisse une ligne
-- dans agent_logs (nombre de contacts seulement, aucun nom), visible dans le journal du Monitoring.

create or replace function public.pseudonymiser_contacts_inactifs()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  debut timestamptz := clock_timestamp();
  limite timestamptz := now() - interval '3 years';
  ids uuid[];
  nb integer;
begin
  select coalesce(array_agg(c.id), '{}')
    into ids
    from public.contacts c
   where c.pseudonymise_le is null
     and c.created_at < limite
     and not exists (
       select 1 from public.echanges e
        where e.contact_id = c.id
          and e.date >= limite
     );
  nb := cardinality(ids);

  if nb > 0 then
    update public.contacts
       set prenom = null, nom = null, email = null, telephone = null, linkedin = null,
           pseudonymise_le = now()
     where id = any (ids);

    update public.echanges
       set resume = null, texte_origine = null
     where contact_id = any (ids)
       and (resume is not null or texte_origine is not null);

    delete from public.notes_a_savoir
     where contact_id = any (ids);

    update public.opportunites
       set contact_id = null
     where contact_id = any (ids)
       and entreprise_id is not null;
  end if;

  insert into public.agent_logs (nom_agent, version, declencheur, user_id, entree, sortie, duree_ms, statut)
  values (
    'pseudonymisation_3_ans',
    'sql-v1',
    'schedule',
    null,
    jsonb_build_object('limite', limite),
    jsonb_build_object('nb_contacts', nb),
    (extract(epoch from clock_timestamp() - debut) * 1000)::integer,
    'succes'
  );

  return nb;
end;
$$;

comment on function public.pseudonymiser_contacts_inactifs() is
  'Pseudonymise les contacts sans échange depuis 3 ans (même logique que « Supprimer le contact »). Lancée chaque mois par pg_cron.';

-- Réservée à la tâche planifiée : aucun utilisateur ne peut la lancer par l'API
revoke all on function public.pseudonymiser_contacts_inactifs() from public, anon, authenticated;

-- Tâche mensuelle (remplacée si elle existe déjà, pour pouvoir rejouer la migration)
select cron.unschedule('pseudonymisation_3_ans')
 where exists (select 1 from cron.job where jobname = 'pseudonymisation_3_ans');

select cron.schedule(
  'pseudonymisation_3_ans',
  '0 4 1 * *',
  $$select public.pseudonymiser_contacts_inactifs()$$
);
