-- Doublons tolérants aux fautes de frappe (PRD F1, « Doublons », 15 déc.)
-- « Bioiful Pain » doit retrouver « Biotiful Pain ». Les noms (entreprise : nom affiché et raison sociale ;
-- contact : prénom + nom) sont comparés après normalisation (minuscules, sans accents, sans ponctuation
-- ni espaces en trop), avec au plus 2 lettres de différence, 1 pour les noms de moins de 6 caractères.
-- La distance d'édition (Levenshtein) vient de l'extension fuzzystrmatch ; les accents sont retirés par unaccent.
-- Les fonctions sont « security invoker » : la RLS s'applique, chacun ne compare qu'avec ses propres fiches.

create extension if not exists fuzzystrmatch with schema extensions;
create extension if not exists unaccent with schema extensions;

-- ===== 1. NORMALISATION =====

-- Minuscules, sans accents, ponctuation remplacée par un espace, un seul espace entre les mots
create or replace function public.normaliser_nom(texte text)
returns text
language sql
stable
set search_path = ''
as $$
  select nullif(
    trim(regexp_replace(lower(extensions.unaccent(coalesce(texte, ''))), '[^a-z0-9]+', ' ', 'g')),
    ''
  );
$$;

-- Nom d'entreprise : même normalisation, sans la forme juridique (« SARL Biotiful Pain » = « Biotiful Pain »)
create or replace function public.normaliser_nom_entreprise(texte text)
returns text
language sql
stable
set search_path = ''
as $$
  select nullif(
    array_to_string(
      array(
        select m
        from unnest(string_to_array(public.normaliser_nom(texte), ' ')) with ordinality as t(m, i)
        where m <> all (array['sarl', 'sas', 'sasu', 'eurl', 'sa', 'sci', 'snc', 'scop', 'scp', 'selarl', 'ei', 'eirl', 'earl', 'gaec'])
        order by i
      ),
      ' '
    ),
    ''
  );
$$;

-- Deux noms normalisés sont-ils proches ? Au plus 2 lettres de différence, 1 si le plus court fait moins de 6 caractères
-- (aucune sous 3 caractères, comme la comparaison déjà faite dans l'application).
-- levenshtein est limité à 255 caractères : on coupe au-delà (un nom n'est jamais aussi long).
create or replace function public.noms_proches(a text, b text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(
    extensions.levenshtein_less_equal(left(a, 255), left(b, 255), 2)
      <= case
           when least(length(a), length(b)) < 3 then 0 -- « A2 » / « B2 » : trop court pour tolérer une faute
           when least(length(a), length(b)) < 6 then 1
           else 2
         end,
    false
  );
$$;

-- ===== 2. RECHERCHE DE DOUBLONS =====

-- Entreprises (archivées comprises) au même SIRET, ou dont le nom affiché ou la raison sociale est proche
-- de l'un des deux noms saisis. p_exclure : l'entreprise en cours de modification.
create or replace function public.doublons_entreprise(
  p_nom text,
  p_raison_sociale text default null,
  p_siret text default null,
  p_exclure uuid default null
)
returns setof uuid
language sql
stable
set search_path = ''
as $$
  with saisis as (
    select n
    from unnest(array[public.normaliser_nom_entreprise(p_nom), public.normaliser_nom_entreprise(p_raison_sociale)]) as n
    where n is not null
  )
  select e.id
  from public.entreprises e
  where e.user_id = (select auth.uid())
    and e.id is distinct from p_exclure
    and (
      (nullif(trim(p_siret), '') is not null and e.siret = trim(p_siret))
      or exists (
        select 1
        from saisis s
        where public.noms_proches(s.n, public.normaliser_nom_entreprise(e.nom))
           or public.noms_proches(s.n, public.normaliser_nom_entreprise(e.raison_sociale))
      )
    );
$$;

-- Contacts (non pseudonymisés) au même email, ou dont « prénom nom » est proche de celui saisi
create or replace function public.doublons_contact(
  p_prenom text,
  p_nom text,
  p_email text default null
)
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select c.id
  from public.contacts c
  where c.user_id = (select auth.uid())
    and c.pseudonymise_le is null
    and (
      (nullif(trim(p_email), '') is not null and lower(trim(c.email)) = lower(trim(p_email)))
      or (
        nullif(trim(p_prenom), '') is not null
        and nullif(trim(p_nom), '') is not null
        and public.noms_proches(
          public.normaliser_nom(p_prenom || ' ' || p_nom),
          public.normaliser_nom(coalesce(c.prenom, '') || ' ' || coalesce(c.nom, ''))
        )
      )
    );
$$;

revoke all on function public.normaliser_nom(text) from public, anon;
revoke all on function public.normaliser_nom_entreprise(text) from public, anon;
revoke all on function public.noms_proches(text, text) from public, anon;
revoke all on function public.doublons_entreprise(text, text, text, uuid) from public, anon;
revoke all on function public.doublons_contact(text, text, text) from public, anon;
grant execute on function public.normaliser_nom(text) to authenticated;
grant execute on function public.normaliser_nom_entreprise(text) to authenticated;
grant execute on function public.noms_proches(text, text) to authenticated;
grant execute on function public.doublons_entreprise(text, text, text, uuid) to authenticated;
grant execute on function public.doublons_contact(text, text, text) to authenticated;
