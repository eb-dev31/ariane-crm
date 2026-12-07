-- Valeur « prioritaire » (étoile) sur chaque valeur cochée d'un critère du client idéal.
-- Valeur cochée = la moitié des points du critère ; valeur cochée + étoile = tous les points.
--
-- Les critères déjà enregistrés passent en prioritaire (default true au moment de l'ajout de la colonne),
-- pour que les scores actuels ne baissent pas ; les nouvelles valeurs cochées ne le sont pas (default false).
-- Rejouable sans erreur : la colonne n'est ajoutée qu'une fois, et changer le défaut ne touche aucune ligne.
alter table public.criteres add column if not exists prioritaire boolean not null default true;
alter table public.criteres alter column prioritaire set default false;

comment on column public.criteres.prioritaire is
  'Valeur prioritaire (étoile) : elle rapporte tous les points du critère ; sinon, la moitié.';
