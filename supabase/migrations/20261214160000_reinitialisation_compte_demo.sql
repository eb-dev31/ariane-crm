-- Compte démo (PRD F6, organisation validée le 14 déc.) : un seul compte, en accès classique, rempli de données
-- fictives. Pas de remise à zéro automatique : reinitialiser_compte_demo() efface ses données à la demande, avant
-- la soutenance (bouton du compte démo dans les Paramètres, en développement), puis l'application recharge le jeu fictif.
-- Fichier rejouable sans erreur.

-- 1. La règle « une carte Signé ne se supprime pas » laisse passer la seule remise à zéro du compte démo
create or replace function public.bloquer_suppression_carte_signee()
returns trigger language plpgsql set search_path = '' as $$
begin
  if old.etape = 'signe'
     and exists (select 1 from public.profils p where p.id = old.user_id)
     and coalesce(current_setting('ariane.reinitialisation_demo', true), '') <> old.user_id::text then
    raise exception 'Une carte Signé ne peut pas être supprimée : archivez-la.';
  end if;
  return old;
end;
$$;

-- 2. Efface toutes les données du compte connecté, à condition qu'il soit marqué « démo »
create or replace function public.reinitialiser_compte_demo()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
begin
  if uid is null or not exists (select 1 from public.profils p where p.id = uid and p.est_demo) then
    raise exception 'Réservé au compte démo' using errcode = '42501';
  end if;

  -- Autorise la suppression des cartes Signé de ce compte, le temps de cette transaction seulement
  perform set_config('ariane.reinitialisation_demo', uid::text, true);

  -- Dans l'ordre des liens entre tables (chaque table avant celles qu'elle référence)
  delete from public.messages where user_id = uid;
  delete from public.actions where user_id = uid;
  delete from public.documents where user_id = uid;
  delete from public.echanges where user_id = uid;
  delete from public.notes_a_savoir where user_id = uid;
  delete from public.suggestions where user_id = uid;
  delete from public.opportunites where user_id = uid;
  delete from public.ne_plus_contacter where user_id = uid;
  delete from public.postes where user_id = uid;
  delete from public.contacts where user_id = uid;
  delete from public.entreprises where user_id = uid;
  delete from public.criteres where user_id = uid;
  delete from public.offres where user_id = uid;

  -- Profil de la persona démo : parcours terminé, rythme du jeu fictif
  update public.profils
     set prenom = 'Camille', nom = 'Martin', rythme = 'hebdo', jours = array['lundi', 'jeudi']::public.jour_semaine[],
         delai_relance = 7, parcours_termine = true
   where id = uid;
end;
$$;

revoke all on function public.reinitialiser_compte_demo() from public, anon;
grant execute on function public.reinitialiser_compte_demo() to authenticated;
