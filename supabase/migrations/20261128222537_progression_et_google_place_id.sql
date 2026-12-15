-- « Ma progression » : l'objectif du mois est remplacé par « Cette semaine » et « Meilleure semaine », calculés depuis les actions.
alter table public.profils drop column objectif_mois;

-- Vérification de présence en ligne (Google Places, à la demande) : seul l'identifiant Google est conservé,
-- le statut du site reste celui confirmé par l'utilisateur.
alter table public.suggestions add column google_place_id varchar(255);
alter table public.entreprises add column google_place_id varchar(255);
