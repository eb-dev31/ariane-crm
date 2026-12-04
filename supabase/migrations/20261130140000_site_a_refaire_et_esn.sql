-- « Site à refaire » : jugé par l'utilisateur (aucune donnée publique ne dit qu'un site est ancien).
alter type public.site_statut add value 'a_refaire';

-- ESN : client de l'offre « Renfort en mission ».
alter type public.type_cible add value 'esn';
