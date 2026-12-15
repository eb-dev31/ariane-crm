-- Relance programmée (PRD F3, automatisation sans IA présentée en soutenance) :
-- une carte passée en « Pas pour cette fois » avec la case « Programmer une relance » cochée
-- (opportunites.relance_refus = six_mois ou un_an) reçoit toute seule une action de relance
-- à 6 mois ou à 1 an. La base s'en charge (trigger) : l'action est créée quel que soit l'écran
-- qui change l'étape, et même par un appel direct à l'API.
--
-- Retour en arrière (autre étape, case décochée ou délai changé) : la relance programmée
-- encore à faire est retirée, et la nouvelle est créée s'il y a lieu.

-- 1. Avant l'écriture : la date de recontact est calculée par la base (aujourd'hui, heure de Paris, + délai)
create or replace function public.calculer_date_relance_refus()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.etape = 'pas_pour_cette_fois' and new.relance_refus is not null
     and (tg_op = 'INSERT'
          or old.etape is distinct from new.etape
          or old.relance_refus is distinct from new.relance_refus) then
    new.date_recontact := (now() at time zone 'Europe/Paris')::date
      + case new.relance_refus when 'six_mois' then interval '6 months' else interval '1 year' end;
  end if;
  return new;
end;
$$;

create trigger calculer_date_relance_refus
  before insert or update of etape, relance_refus on public.opportunites
  for each row execute function public.calculer_date_relance_refus();

-- 2. Après l'écriture : création (ou retrait) de l'action de relance
create or replace function public.programmer_relance_refus()
returns trigger language plpgsql set search_path = '' as $$
declare
  avait_relance boolean := tg_op = 'UPDATE'
    and old.etape = 'pas_pour_cette_fois' and old.relance_refus is not null;
  a_relance boolean := new.etape = 'pas_pour_cette_fois' and new.relance_refus is not null;
  change boolean := tg_op = 'INSERT'
    or old.etape is distinct from new.etape
    or old.relance_refus is distinct from new.relance_refus;
begin
  if not change then
    return null;
  end if;

  -- L'ancienne relance programmée, si elle n'a pas encore été faite, n'a plus lieu d'être
  if avait_relance then
    delete from public.actions
    where opportunite_id = new.id
      and type = 'relance'
      and origine = 'automatique'
      and statut <> 'faite'
      and date_prevue = old.date_recontact;
  end if;

  if a_relance then
    insert into public.actions (user_id, opportunite_id, contact_id, type, date_prevue, statut, origine, contexte)
    values (
      new.user_id,
      new.id,
      new.contact_id,
      'relance',
      new.date_recontact,
      'a_faire',
      'automatique',
      'Relance programmée ' || case new.relance_refus when 'six_mois' then '6 mois' else '1 an' end
        || ' après « Pas pour cette fois »'
        || coalesce(' · Motif : ' || nullif(btrim(new.motif_perte), ''), '')
    );
  end if;

  return null;
end;
$$;

create trigger programmer_relance_refus
  after insert or update of etape, relance_refus on public.opportunites
  for each row execute function public.programmer_relance_refus();
