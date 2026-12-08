-- Nouvelle règle (8 déc.) : une étoile ajoute un bonus de 10 points à l'adéquation.
-- Les étoiles posées par la migration du 7 déc. (pour garder les scores de l'ancienne règle)
-- et pendant les tests n'ont plus de sens : on les retire toutes.
update public.criteres set prioritaire = false where prioritaire;
comment on column public.criteres.prioritaire is
  'Valeur prioritaire (étoile) : un critère rempli par cette valeur ajoute un bonus de 10 points à l''adéquation (au plus 100).';
