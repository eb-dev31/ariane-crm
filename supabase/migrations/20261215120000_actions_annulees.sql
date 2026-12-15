-- Actions annulées (15 déc.) : une action n'est plus supprimée, elle passe en « annulée ».
-- Elle quitte les prochaines actions et le tableau de bord, et reste dans l'historique de la fiche
-- (« Relance du 21 déc. annulée : passage en Pas pour cette fois »).
--
-- 1. Au passage en « Pas pour cette fois », le déclencheur de la relance programmée annule toutes
--    les actions encore à faire ou reportées de la carte, puis crée la relance programmée s'il y a lieu.
-- 2. Relance programmée retirée, modifiée, ou carte sortie de « Pas pour cette fois » :
--    l'ancienne relance est annulée (et non plus supprimée).
-- 3. L'utilisateur peut annuler une action lui-même (« Annuler cette action »), et revenir en arrière.
-- Rien ne change pour « Signé ».

alter type public.statut_action add value if not exists 'annulee';

-- Trace de l'annulation, affichée dans l'historique
alter table public.actions
  add column annulee_le timestamptz,
  add column motif_annulation text;   -- vide : annulée par l'utilisateur

comment on column public.actions.motif_annulation is
  'Pourquoi l''action a été annulée (ex. « passage en Pas pour cette fois ») ; vide si l''utilisateur l''a annulée lui-même.';

-- La date d'annulation est tenue par la base : posée à l'annulation, effacée au retour en arrière.
-- (Comparaison en texte : la valeur « annulee » vient d'être ajoutée à l'enum dans cette même migration.)
create or replace function public.maj_annulation_action()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.statut::text = 'annulee' then
    if old.statut::text is distinct from 'annulee' then
      new.annulee_le := now();
    end if;
  else
    new.annulee_le := null;
    new.motif_annulation := null;
  end if;
  return new;
end;
$$;

create trigger maj_annulation_action
  before update of statut on public.actions
  for each row execute function public.maj_annulation_action();

-- La relance programmée suit aussi un changement de date (« Modifier » : même délai, compté depuis aujourd'hui)
create or replace function public.calculer_date_relance_refus()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.etape = 'pas_pour_cette_fois' and new.relance_refus is not null
     and (tg_op = 'INSERT'
          or old.etape is distinct from new.etape
          or old.relance_refus is distinct from new.relance_refus
          or old.date_recontact is distinct from new.date_recontact) then
    new.date_recontact := (now() at time zone 'Europe/Paris')::date
      + case new.relance_refus when 'six_mois' then interval '6 months' else interval '1 year' end;
  end if;
  return new;
end;
$$;

create or replace function public.programmer_relance_refus()
returns trigger language plpgsql set search_path = '' as $$
declare
  entree boolean := new.etape = 'pas_pour_cette_fois'
    and (tg_op = 'INSERT' or old.etape is distinct from new.etape);
  avait_relance boolean := tg_op = 'UPDATE'
    and old.etape = 'pas_pour_cette_fois' and old.date_recontact is not null;
  a_relance boolean := new.etape = 'pas_pour_cette_fois' and new.relance_refus is not null;
  change boolean := tg_op = 'INSERT'
    or old.etape is distinct from new.etape
    or old.relance_refus is distinct from new.relance_refus
    or old.date_recontact is distinct from new.date_recontact;
begin
  if not change then
    return null;
  end if;

  -- Passage en « Pas pour cette fois » : plus rien à faire pour cette carte (la relance programmée est créée juste après)
  if entree then
    update public.actions
    set statut = 'annulee', motif_annulation = 'passage en Pas pour cette fois'
    where opportunite_id = new.id
      and statut in ('a_faire', 'reportee');
  end if;

  -- L'ancienne relance programmée, si elle n'a pas encore été faite, est annulée
  if avait_relance then
    update public.actions
    set statut = 'annulee',
        motif_annulation = case
          when new.etape <> 'pas_pour_cette_fois' then 'carte sortie de Pas pour cette fois'
          when new.date_recontact is null then 'relance programmée retirée'
          else 'relance reprogrammée'
        end
    where opportunite_id = new.id
      and type = 'relance'
      and origine = 'automatique'
      and statut in ('a_faire', 'reportee')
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

-- Les deux déclencheurs regardent aussi date_recontact
drop trigger calculer_date_relance_refus on public.opportunites;
create trigger calculer_date_relance_refus
  before insert or update of etape, relance_refus, date_recontact on public.opportunites
  for each row execute function public.calculer_date_relance_refus();

drop trigger programmer_relance_refus on public.opportunites;
create trigger programmer_relance_refus
  after insert or update of etape, relance_refus, date_recontact on public.opportunites
  for each row execute function public.programmer_relance_refus();
