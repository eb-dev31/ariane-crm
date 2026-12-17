# Ariane — CRM de prospection pour freelances

_Le projet s'appelait « Aria » : les maquettes portent encore cet ancien nom. Dans l'interface et le code, utilise toujours « Ariane »._

Projet fil rouge de ma formation (product builder / vibe coding, MVP en 6 semaines). Objectif : un CRM que j'utilise vraiment pour ma prospection freelance, montrable en portfolio et au jury de certification. Pas de projet de commercialisation pour l'instant.

Cibles de prospection : TPE/PME, porteurs de projet, agences web (sous-traitance).

**Documents de référence** (à lire avant de coder une fonctionnalité) :
- `docs/prd.md` : le PRD complet (fonctionnalités, règles, parcours, critères d'acceptation, hors périmètre), copie du PRD Notion relevée le 4 déc. (Notion reste la référence : ne pas modifier Notion, aligner la copie).
- `docs/tests-ia.md` : les 5 cas de test de l'agent « saisie en une phrase » (F1) et la règle de passage Sonnet → Haiku, à jouer avant de valider l'étape IA (copie de la page Notion du cours, qui reste la référence).
- `docs/decisions-techniques.md` : les choix techniques et leur justification, pour la soutenance. À compléter à chaque décision importante.
- `supabase/migrations/` : le schéma de la base, **source de vérité pour les données** (voir « Données »).
- `maquettes/` : wireframes en gris des 3 écrans principaux.
- `globals.css` : le thème (design system), à copier dans `src/index.css`.

## Le problème et la promesse

Les freelances du web et du design prospectent par à-coups : quand le planning se vide, puis plus du tout dès qu'une mission arrive. Infos éparpillées (Gmail, tableur, carnet), saisie fastidieuse, page blanche, relances oubliées. Les CRM existants (HubSpot, Folk, Pipedrive) sont pensés pour des équipes commerciales et sont abandonnés.

Ariane est un CRM léger qui se tient à jour presque tout seul et dit, au rythme choisi, **qui contacter, quoi écrire et quand relancer**, en quelques minutes par séance. L'utilisateur garde toujours la main : rien n'est enregistré sans validation, rien n'est envoyé à sa place.

Personas : **Laure** (principale — product designer, prospecte en panique, oublie ses relances), **Nathalie** (rencontre ses clients sur le terrain, n'a pas le temps de tout recopier), **Sofiane** (débutant sans réseau, ne sait ni qui contacter ni quoi écrire). Anti-persona : Thomas, à l'aise en vente. On conçoit d'abord pour Laure.

**Objectif SMART** : retrouver ses actions du jour (premier contact, relance, réponse, envoi promis) avec le contexte du dernier échange et un brouillon prêt, et en traiter 3 en moins de 20 minutes, sans en oublier aucune.

## Stack

| Brique | Outil |
| --- | --- |
| Front | Vite + React + TypeScript, React Router |
| UI | Tailwind CSS v4 + shadcn/ui (composants installés avec la CLI shadcn, jamais réécrits à la main), icônes **Phosphor** (`@phosphor-icons/react`, voir « Icônes ») |
| Base de données, connexion, back-end | Supabase, **région Paris (eu-west-3)** : Postgres, Auth (email + mot de passe), RLS, Storage (documents), Edge Functions (appels à l'IA) |
| Schéma de base | Fichiers SQL versionnés dans `supabase/migrations/` (Supabase CLI), jamais de modification « à la main » non tracée |
| Données entreprises | API Recherche d'entreprises de l'État (recherche par nom + ville ou SIRET, sans clé) |
| IA | **API Claude (Anthropic)**, appelée **uniquement depuis une Edge Function**. Modèle : **Sonnet (`claude-sonnet-5-5`), retenu le 9 déc.** après les tests de `docs/tests-ia.md` (Haiku `claude-haiku-5-5` : 4 cas sur 5, voir « Tranchés (9 déc.) »). Conditions : pas d'entraînement sur les données envoyées, suppression sous 30 jours |
| Automatisation | Claude Cowork, qui écrit dans la table `actions` (hors de l'app : l'app affiche seulement ce qui s'y trouve) |
| Code source | GitHub |
| Mise en ligne | Vercel, déploiement automatique depuis GitHub, HTTPS |

### Organisation du code

```
src/
  components/ui/               composants shadcn (générés par la CLI, ne pas déplacer)
  components/layout/           barre latérale, barre du haut, menu profil, navigation mobile
  components/commun/           composants partagés entre écrans (Logo, EnTetePage, BadgeCible…)
  components/opportunites/     composants du kanban (CarteOpportunite…)
  components/fiche-prospect/   composants de la fiche prospect
  components/tableau-de-bord/  composants du tableau de bord (LigneAction…)
  components/parametres/       composants des Paramètres (BlocOffres, LigneCritere…)
  components/monitoring/       Monitoring (F8) : suivi en temps réel, Design System
  pages/              un fichier par écran
  layouts/            AppLayout (barre latérale + en-tête)
  lib/supabase.ts     client Supabase
  lib/                fonctions utilitaires (formatage €, dates en français, calcul du score)
  hooks/              accès aux données (useOpportunites, useActions…)
  data/               données fictives (phase 1 uniquement)
  types/              types TypeScript des tables
supabase/
  migrations/         schéma SQL + RLS
  functions/          Edge Functions (IA)
docs/prd.md
maquettes/
```

Règles d'organisation :
- `src/components/` est rangé **par groupe, un dossier par groupe** (layout, commun, opportunites, fiche-prospect, tableau-de-bord, parametres). Un composant utilisé par un seul écran va dans le dossier de cet écran ; dès qu'il sert à deux écrans, il passe dans `commun/`.
- **Pas de SCSS** (incompatible avec Tailwind v4). Le style passe par les classes Tailwind et les variables du thème. Si un groupe a besoin de CSS sur mesure, crée un fichier `.css` dans son dossier (ex. `components/opportunites/opportunites.css`), importé dans `src/index.css`.

Routes (en français) : `/connexion`, `/bienvenue` (parcours de démarrage), `/tableau-de-bord`, `/opportunites`, `/prospects`, `/prospects/:id` (entreprise), `/prospects/contact/:id` (porteur de projet sans entreprise), `/rendez-vous`, `/parametres`, `/monitoring` (administrateurs, F8 ; `?onglet=design-system`), `/aide`.

### Variables d'environnement

- Dans `.env.local` (jamais commité, vérifier `.gitignore`) : `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (clé publique, protégée par la RLS), `VITE_SECTION_EXAMEN` (true / false : section « Examen », F8 ; pas un secret, à ajouter aussi dans Vercel).
- La clé `service_role` et la clé de l'API Claude (`ANTHROPIC_API_KEY`) ne vont **jamais** dans le front, dans une variable `VITE_` ni dans le code commité : uniquement dans les secrets des Edge Functions.

## Design system (charte « refonte », validée le 28 nov.)

- Le thème est dans `src/index.css` (copié depuis `globals.css`, à garder identiques). C'est la seule source des couleurs : n'utilise jamais de couleur en dur dans les composants, uniquement les variables du thème (`bg-primary`, `text-muted-foreground`, `bg-orange-pastel`, `text-bleu-texte`…). Toute nouvelle couleur est vérifiée au contraste AA avant d'être ajoutée.
- Polices (Google Fonts) : **Poppins** pour les titres (`font-heading`), **DM Sans** pour le texte (`font-sans`). Texte courant à 13 px (`text-sm`), échelle réduite définie dans `@theme`.
- Style : chaleureux mais pas « carnaval ». Fond de page très clair (`background`, #f8f7fd), blocs blancs **sans bordure** avec ombre teintée violet, angles très arrondis (`rounded-lg` = 1,5 rem pour les blocs et les tuiles de chiffres clés, `rounded-carte` = 0,625 rem pour les petites cartes à l'intérieur d'un bloc : tâches, rendez-vous, cartes du kanban).
- Petites cartes à l'intérieur d'un bloc : fond gris pâle `bg-background`, sans ombre.
- Encarts d'un formulaire dans une fenêtre (message de l'IA, fiche rattachée, doublon, recherche d'entreprise, notes) : gris neutre `bg-surface-neutre` (#f3f3f3, sans teinte violette), plus lisible.
- Barre latérale **flottante** (marge de 16 px, `rounded-[40px]` ouverte), fond violet nuit `sidebar` (#1f0b4b). Éléments ronds plutôt que carrés (entrées de menu, pastilles, champ de recherche, avatar).
- Bandeau d'accueil du tableau de bord : dégradé violet → violet foncé → violet nuit, texte blanc.
- Mode sombre : les variables `.dark` existent ; pas prioritaire, mais ne rien coder qui l'empêche.

### Règles de couleur (importantes)

- **Violet vif (`primary`, #6d3fe0)** : réservé aux boutons et aux liens d'action, texte blanc dessus.
- **Violet nuit (`sidebar`, #1f0b4b)** : le violet « décoratif » (étape Contacté, icônes des chiffres clés…). Ne pas utiliser le violet des boutons pour décorer.
- **Six familles de couleurs** : `violet`, `rose`, `orange`, `bleu`, `vert`, `gris`, chacune en trois tons : vif (`bg-orange` : point, barre, bordure), pastel (`bg-orange-pastel` : fond) et texte (`text-orange-texte` : texte lisible sur le pastel). Les associations sont centralisées dans `src/lib/couleurs.ts` : ne pas redéfinir une couleur de catégorie dans un composant.
- **La couleur est réservée aux choses à faire et aux étapes** :
  - étapes du kanban : À contacter bleu, Contacté orange, En discussion rose, Proposition envoyée violet nuit, Signé vert, Pas pour cette fois gris. En-têtes de colonne en **pastel** (fond pastel + texte `-texte`), mêmes couleurs dans « Opportunités par étape » ;
  - tâches de « À faire aujourd'hui » : couleur du type d'action sur le tag **et** sur la bordure gauche (`COULEURS_TYPE_ACTION`) ; le tag est en couleur vive avec texte foncé (`etiquetteForte`, 4,6 à 5,5 : 1 ; Proposition en violet nuit avec texte blanc) car le pastel ne ressortait pas sur le fond gris des tâches, et le texte blanc sur couleur vive ne passe pas AA (15 déc.), calée sur l'étape correspondante : Premier contact bleu (À contacter), Relance orange (Contacté), Réponse, Rendez-vous à préparer et Document promis rose (En discussion), Proposition violet nuit (Proposition envoyée). La relance, tâche la plus fréquente, porte volontairement la couleur chaude ;
  - rendez-vous à venir (17 déc.) : rose de l'étape En discussion (`COULEURS_ETAPE.en_discussion` : bordure gauche, date en pastel, pastille du calendrier, encart « À venir » de la fiche) ; rendez-vous passés en gris neutre ;
  - tout le reste est neutre : chiffres clés (tuiles blanches, icône violet nuit dans un rond violet pâle).
- Une couleur n'est **jamais la seule information** : toujours avec son libellé.
- Barres de progression et barres de score : dégradé `from-violet to-rose`.
- Cases à cocher : carré vide bordé ; cochée = petite coche blanche sur fond violet (`primary`, réglé dans `components/ui/checkbox.tsx`, ne pas surcharger). Autres petits contrôles (interrupteur, radio, curseur) : même logique, violet quand actif.
- Texte ou icône « accent » sur fond clair : `text-accent-text` (framboise).
- **IA (`ia`)** : réservé aux fonctionnalités IA (auto-complétion, ajout en une phrase, préparation de message). Ex. : badge « Auto-complété », icône `Sparkle`.
- **États** : `success` (signé, objectif atteint, hausse), `warning` (relance proche), `destructive` (en retard, avec l'icône `Warning`). Ne jamais utiliser ces couleurs pour décorer.
- **Messages d'alerte** (15 déc.) : toujours un encart sur fond pâle, via `components/commun/Alerte.tsx` (jamais de couleur au cas par cas). Trois genres : **bloquant** = rouge (`bg-destructive/10`, icône `Warning` : phrase trop vague ou IA en échec, contact qui a demandé à ne plus être contacté, erreur de la base) ; **information** = jaune-orangé (`warning-bg`, icône `Info` : entreprise non retrouvée, doublon possible, nom officiel différent, département déduit de la ville, collègue qui ne veut plus être contacté) ; **validation** = vert (`success-bg`, icône `CheckCircle`). Exclus : erreurs sous un champ et « En retard » (texte rouge, sans fond).
- **Tags de catégorie** : TPE/PME = `tag-bleu`, Porteur de projet = `tag-rose`, Agence = `tag-violet` (fond + texte `-text` assorti), ESN = famille orange (`bg-orange-pastel` + `text-orange-texte`, choisi le 4 déc.).
- Graphiques : variables `chart-1` à `chart-5` (les couleurs des familles).
- Drop sur une colonne du kanban : contour en pointillé de 2 px, `outline-violet/40`.
- Onglets (`TabsList variant="line"`, historique de la fiche, Paramètres) : onglet actif en `text-violet-texte` souligné d'un trait `primary` de 3 px, curseur main (réglé dans `components/ui/tabs.tsx`).
- Bouton icône rond inactif (ex. flèche « Monter » de la première offre) : `bg-violet-pastel`, icône et bordure de 1 px `violet-texte/45`, plutôt que gris.
- Cartes du kanban : bordure de 1 px `border-border` sur le fond `bg-background`.
- Couleur `destructive` (danger) : #d0202f depuis le 7 déc. (plus vive que #ae2941, toujours AA).

### Fenêtres (modales)

- Trois tailles, via `components/commun/ContenuDialogue.tsx` (jamais de largeur au cas par cas) : **S** (confirmation, 24 rem), **M** (petit formulaire, 32 rem), **L** (formulaire riche ou avec une recherche, comme l'entreprise : 50 vw sur ordinateur, au moins 42 rem). Sur téléphone : largeur de l'écran moins 2 rem.
- Défilement vertical seulement, jamais horizontal. Pied de fenêtre `PiedDialogue` collé en bas : les boutons restent visibles.

### Boutons

- **Texte seul, petits** (`size="sm"`, rayon 30 px, `cursor-pointer`), sans icône. Exceptions : les boutons d'IA « Préparer un message » et « Ajouter un prospect » (barre du haut), avec l'icône `Sparkle` avant le texte.
- Plein (`default`) : l'action principale d'un bloc ou d'une ligne. Bordure (`outline`) : action secondaire. Grisé (`disabled`) : action bloquée pour l'instant.
- Lien (`link`) : petite icône à gauche + texte, seul le texte se souligne au survol (ex. « Voir le brouillon » avec `ArrowCircleRight`).
- Pointillé (`pointille`) : bouton d'ajout (ex. « + Ajouter une opportunité »), avec un « + » de 12 px, seule icône admise dans un bouton texte.
- Bouton icône seule (menu « ⋯ », copier, appeler…) : rond, toujours un `aria-label`.

### Icônes

- **Uniquement Phosphor Icons** (`@phosphor-icons/react`), aucune autre bibliothèque visible dans l'interface. `components.json` a `iconLibrary: phosphor` : les composants shadcn installés avec la CLI utilisent déjà Phosphor.
- Réglages par défaut via `IconContext.Provider` (dans `main.tsx`) : taille 20 px, **graisse `fill` partout**. Exceptions : le chevron « Replier le menu » en `bold`, et l'étoile « prioritaire » des Paramètres : pleine en jaune `text-etoile` (#ffc000) avec un contour `text-etoile-contour` (#b07d00) quand elle est allumée, contour `regular` gris quand elle est éteinte (la forme, et pas seulement la couleur, dit si elle est active).
- Icônes fixées : menu « ⋯ » = `DotsThreeOutline`, Tableau de bord = `ProjectorScreenChart`, Opportunités = `Kanban`, Monitoring = `Speedometer` (15 déc.), Rendez-vous = `CalendarCheck`, Aujourd'hui = `CalendarDots`, En retard = `Warning`, jours d'affilée = `Fire` (orange), IA = `Sparkle`. Depuis le 14 déc. : email = `Envelope`, téléphone et appel = `Phone`, rendez-vous sur place = `Calendar`, note = `Note`, modifier = `Pencil` (plus `EnvelopeSimple`, `CalendarBlank`, `NotePencil`, `PencilSimple`) ; lien = `LinkSimple` en graisse `regular` (exception au `fill`) ; option choisie d'une liste déroulante = `CheckCircle` violet.
- Tailles : 20 px par défaut (navigation, boutons icônes) ; **16 px pour les icônes dans une ligne de texte ou une liste** (coordonnées d'un contact, historique des échanges, options des listes). Dans l'historique, icônes violettes (`text-violet-texte`) sur pastille violet pâle.
- Icône décorative à côté d'un texte : `aria-hidden="true"`. Icône seule dans un bouton : `aria-label` sur le bouton.

## Accessibilité (dès maintenant, pas après)

- HTML sémantique d'abord (`button`, `nav`, `main`, `h1`-`h3`, listes). ARIA seulement quand le HTML natif ne suffit pas.
- Boutons icônes : toujours un `aria-label` (ex. « Copier l'email », « Plus d'actions »).
- Focus visible sur tout élément interactif (le thème gère le contour violet, ne pas le supprimer).
- Aucune information portée par la couleur seule : toujours un texte ou une icône en plus (score en chiffres, « ↑ +4 % », « En retard » avec icône).
- Contraste AA minimum ; textes de 12 px minimum ; zones cliquables de 40 px de haut minimum.
- Le glisser-déposer du kanban a toujours une alternative : menu « ⋯ › Déplacer vers… ».
- Pas de défilement à l'intérieur d'une carte : on tronque et on propose « Voir tout ».
- Chargements IA : indicateur visible + `aria-live="polite"` pour annoncer le résultat.

## Vocabulaire de l'interface

Français courant, vouvoiement de l'utilisateur dans l'interface. Jamais : « deal », « pipeline », « Score IA », XP, niveaux, « stratégique », « consigner », phrases de remplissage. On dit : opportunités, montant en jeu, montant estimé, score, à savoir, email, échange, prochaine action.

Pas de culpabilisation : une semaine manquée affiche un message neutre et encourageant, jamais de rouge ni d'alerte.

## Fonctionnalités du MVP (détail complet dans `docs/prd.md`)

### F1 — Ajouter un prospect en une phrase et garder la mémoire des échanges (Must)
- Un champ unique (tapé ou dicté avec le clavier du téléphone) : « Rencontré Julie, gérante de la boulangerie X à Montauban, veut un site pour le printemps, rappeler mi-décembre ».
- Une Edge Function envoie la phrase à l'IA, qui renvoie un JSON : contact (prénom, nom, fonction), entreprise, ville, note de contexte, date de prochaine action, statut du site, et pour la carte :
  - **offre** : choisie **uniquement parmi les offres de l'utilisateur** (la liste lui est envoyée), vide si aucune ne correspond ;
  - **montant estimé** : seulement s'il est **chiffré dans la phrase** (« budget autour de 1 500 € »), sinon vide ;
  - **type de cible** : seulement s'il est **dit explicitement** (« l'agence Pixel 81 »), sinon il vient des données officielles ou reste vide.
  
  **Champ absent = champ vide : l'IA n'invente rien.** Tout reste modifiable à la validation. Les 5 cas de test de `docs/tests-ia.md` vérifient ces règles.
- L'app interroge ensuite l'API Recherche d'entreprises, **limitée à la ville de la phrase, sinon aux départements de prospection** (code commune via l'API Découpage administratif `geo.api.gouv.fr`) : 3 résultats avec ville, activité et date de création, « Voir plus » jusqu'à 10, et « Aucune ne correspond » (entreprise enregistrée sans SIRET). Badge « Auto-complété » (violet) + « Source : INSEE (base Sirene) ».
- **Nom affiché et raison sociale** : le nom saisi reste le nom affiché ; la raison sociale officielle est enregistrée à part et s'affiche en petit sous le nom de la fiche. Si le nom saisi ne correspond ni à la raison sociale ni aux enseignes, alerte non bloquante sous le champ : « Nom officiel : [raison sociale]. Vérifiez que c'est la bonne entreprise. » La détection de doublons compare les deux noms (et le SIRET) : `src/lib/noms-entreprise.ts` (mots en commun) et, depuis le 15 déc., la base (`doublons_entreprise` / `doublons_contact`, migration `20261215140000_doublons_tolerants.sql`) : noms normalisés (minuscules, sans accents ni ponctuation), jusqu'à 2 lettres de différence, 1 pour les noms de moins de 6 caractères (« Bioiful Pain » retrouve « Biotiful Pain »).
- Ajout à une fiche existante : le montant chiffré va sur la carte ouverte et le statut du site sur l'entreprise (sauf « à vérifier », qui ne remplace rien).
- Dates, délais et quantités repris tels quels dans le résumé, l'action et les notes (« pour janvier » ne devient jamais « fin janvier ») : `prompt-v2`.
- Secteur : code **NAF 2025** (`activite_principale_naf25` de l'API) ; le libellé se remplit depuis la nomenclature de l'INSEE et reste modifiable. La carte Entreprise n'affiche que le libellé.
- Entreprise à plusieurs établissements, sur la fiche : « Établissement de [ville] · l'entreprise en compte [n] · siège à [ville du siège] », ou « Siège · [n] établissements » ; rien s'il n'y en a qu'un.
- Fiche pré-remplie à valider : **rien n'est enregistré avant le clic sur « Valider »**.
- Sans date dans la phrase : prochaine action proposée selon le rythme de l'utilisateur.
- Même principe pour ajouter un échange sur la fiche (rencontre, RDV sur place, appel, visio, email, note) : l'IA en tire type, date, contact et résumé, à valider.
- Plusieurs contacts par entreprise. Un échange est rattaché au moins à une personne **ou** à une entreprise (personne inconnue) ; la carte est facultative : une rencontre sans projet se note dans l'historique de la fiche.
- Fiche (qui) et carte (quoi faire) sont distinctes : dès qu'il y a quelqu'un à contacter ou relancer, une carte existe, au minimum en « À contacter ». L'ajout en une phrase propose fiche + carte + prochaine action ensemble, validées en une fois.
- Bloc « À savoir » : notes sur un contact ou une entreprise, chacune partagée avec l'IA ou **privée** (jamais envoyée).
- Objectif : fiche proposée en moins de 30 secondes, validation comprise.

### F2 — Parcours de démarrage guidé (Must)
- À la première connexion (tant que `parcours_termine = false`), 4 étapes, une par écran, barre de progression :
  1. **Ses offres** : 1 à 5, chacune avec un nom court et une phrase (au moins une **obligatoire**, l'IA s'en sert), avec des exemples cliquables (« Sites web », « Outils métier », « Sous-traitance pour agences »).
  2. **Sa cible, offre par offre** : types de client (**choix multiple** : TPE/PME, porteur de projet, agence) et besoin repéré (sans site / site ancien), chacun avec une importance de 1 à 3. Puis, en commun à toutes les offres : la zone, un ou **plusieurs départements**. Cocher tous les types = critère neutre (il ne départage plus).
  3. Son rythme : chaque jour, ou 1 à 2 fois par semaine avec les jours choisis.
  4. Ses premiers prospects (ouvre F1).
- Un seul bouton par étape (chaque choix étant enregistré tout de suite) : étape 1 « Continuer » (au moins une offre obligatoire) ; étapes 2 à 4 « Passer cette étape » (bordure) tant que rien n'est rempli, puis « Continuer » (« Terminer » à l'étape 4, dès qu'un prospect existe). Pas de « Plus tard » ni d'écran de chargement à la fin (aucune attente réelle). Progression : « Étape 1 sur 4 · Offres » centré au-dessus de la barre en dégradé. Chaque choix est enregistré tout de suite, avec les mêmes composants que les Paramètres (`components/commun/`), sans l'étoile « prioritaire » ni les critères d'affinage. Jamais un champ vide sans exemple ni choix.
- Tout se retrouve et se modifie dans `/parametres`. Modifier les offres ou les critères recalcule le score de tous les prospects.
- `/parametres` : offres (ajout, modification, ordre, retrait = archivage, jamais la dernière), client idéal par offre (type de client, besoin repéré, puis « Pour affiner » : secteur, effectif, établissements, ancienneté), zone commune (départements), rythme (jours, délai de relance), profil. Client idéal en onglets (une offre = un onglet, point sur l'onglet d'une offre sans critère). Une importance par critère : 1 « Un plus », 2 « Important », 3 « Très important ». Chaque valeur cochée peut recevoir une **étoile « prioritaire »** (bonus de 10 points, même composant pour la zone). Chaque changement est enregistré tout de suite, profil compris (en quittant le champ).
- Critères d'affinage, **uniquement dans `/parametres`** (pas dans le parcours) : effectif (tranches seul·e / 1 à 9 / 10 à 49 / 50 et plus, converties depuis les codes INSEE : voir `criteres` dans « Données »), nombre d'établissements, ancienneté de l'entreprise, secteur (facultatif).

### F3 — Opportunités (kanban) et score (Must)
- Kanban à 6 colonnes : À contacter, Contacté, En discussion, Proposition envoyée, Signé, Pas pour cette fois (ces libellés remplacent « RDV planifié » et « Perdu » des maquettes).
- Cartes triées par score décroissant dans chaque colonne. Glisser-déposer + menu « ⋯ › Déplacer vers… ». Sur téléphone : liste par étape avec menu « Changer d'étape ».
- **Deux scores, calculés par règles, pas par l'IA** :
  - **Adéquation** (`score_adequation`, automatique) : critères de l'offre de la carte (ou, sans offre, de l'offre qui correspond le mieux) + critères communs. Chaque critère rempli rapporte des points selon son importance, **ramené sur 100 parmi les critères dont la donnée est connue**, puis **+10 points par critère rempli par une valeur étoilée**, au plus 100. **Donnée manquante = critère ignoré** (ni gagné ni perdu) et signalé dans la raison (« effectif inconnu »). Quand **la moitié des critères ou moins sont connus** (critères neutres exclus), le score est signalé comme provisoire : « Score provisoire · X critères connus sur Y », sur la carte, dans l'en-tête et le détail de la fiche.
  - **Potentiel** (`signaux`, coché par l'utilisateur sur la fiche après un échange) : a exprimé un besoin, gère sur papier / Excel, budget évoqué, décideur joignable. **10 points par signal.**
  - **Score affiché** (`score`) = **0,6 × adéquation + 10 points par signal coché, au plus 100** (une adéquation de 100 donne 60, les 4 signaux ajoutent 40). Cocher un signal ne peut que faire monter le score. Toujours affiché en chiffres avec sa raison (« Outils métier · 25 salariés · besoin exprimé »). Recalculé quand la fiche, les offres, les critères ou les signaux changent.
  - **Seuils** (sur le score affiché, partout) : 50 et plus = « Très bonne correspondance », 30 à 49 = « Correspondance moyenne », moins de 30 = « Faible correspondance ». Mêmes tranches dans le filtre Score du kanban.
  - La fiche montre le détail : adéquation critère par critère, et les 4 signaux à cocher.
- Seul l'utilisateur change l'étape. Passage en Signé ou Pas pour cette fois : confirmation ; retour en arrière toujours possible.
- Premier passage en Signé : célébration (une seule fois par opportunité, champ `celebree`). Respecter `prefers-reduced-motion`.
- Signé / Pas pour cette fois : plus aucune action générée, sauf la **relance programmée**. Cartes Signé : date de signature, sans score. Cartes Pas pour cette fois : motif + « À recontacter le… ».
- **Relance programmée** (automatisation sans IA, 15 déc.) : dans la confirmation « Pas pour cette fois », case « Programmer une relance » (décochée par défaut) + « Dans 6 mois » / « Dans 1 an » (`relance_refus`), à la place de la date libre. Un trigger de la base (migration `20261215100000_relance_programmee.sql`) calcule `date_recontact` et crée l'action de relance (`origine` automatique). Le même trigger, au passage en « Pas pour cette fois », **annule** toutes les actions encore à faire ou reportées de la carte (sauf la relance programmée) ; retour en arrière, relance retirée ou modifiée : l'ancienne relance est annulée (migration `20261215120000_actions_annulees.sql`). Rien ne change pour Signé.
- Carte « Pas pour cette fois » sans relance : lien « + Programmer une relance » sur la carte du kanban (à la place de « Pas de date de recontact »), dans son menu « ⋯ » et sur la fiche sous le motif ; petite fenêtre (S) « Dans 6 mois / Dans 1 an », comptés depuis aujourd'hui, date affichée. Relance programmée : « À recontacter le [date] · Modifier · Retirer » aux deux endroits (`components/commun/RelanceProgrammee.tsx`).
- Site web : saisi par l'utilisateur ou repéré dans sa phrase ; sinon « à vérifier ». L'outil ne devine pas.
- Seuls l'étape et le contact sont obligatoires.

### F4 — Messages et actions préparés par l'IA (Must)
- Sur la fiche : « Préparer un message » → l'IA propose un angle d'approche en une phrase + un message court, adapté à **l'offre de la carte**, au secteur, à la fonction du contact et à l'historique.
- Réécriture illimitée : Plus court, Plus chaleureux, Plus formel, Tutoyer / Vouvoyer, et un champ « Ajouter une info ». Une info ajoutée → proposer de l'enregistrer dans « À savoir ».
- Boutons « Copier » et « Marquer comme envoyé » (crée un échange de type email). **Aucun envoi automatique.**
- L'IA s'appuie uniquement sur la fiche, l'historique, l'offre de l'utilisateur et le site du prospect s'il est renseigné. Pas de formule commerciale, aucun fait inventé.
- Actions préparées automatiquement (Claude Cowork) aux jours du rythme : 3 à 5 max par séance, classées par date puis score. Relance proposée après un délai sans réponse (7 jours par défaut, réglable). L'utilisateur peut en ajouter autant qu'il veut.
- Une action est marquée faite (elle rejoint l'historique), reportée ou **annulée** (15 déc.) : bouton secondaire « Annuler cette action » (bordure blanche, fond transparent) à côté de « Marquer comme fait » sur la fiche, sans confirmation, message « Action annulée · Annuler » quelques secondes pour revenir en arrière. Rien n'est supprimé : l'action annulée quitte les prochaines actions et le tableau de bord, et laisse une ligne dans l'historique (« Relance du 21 déc. annulée : passage en Pas pour cette fois »), qui ne compte pas comme dernière activité.
- Plan B si Cowork ne peut pas lire Gmail : l'historique repose sur les échanges saisis ; les résumés de mails passent après le MVP. En phase de dev, créer des actions à la main ou via un script de données de test.

### F5 — Tableau de bord (Must)
- Premier écran après connexion. Ajout d'un prospect en une phrase sans en sortir.
- Actions du jour avec contexte et brouillon, traitées directement depuis l'écran (Faite / Reporter / Ouvrir la fiche).
- Pistes en attente : prospects Contacté → Proposition envoyée sans échange depuis le délai réglé, + actions reportées.
- « Ma progression », 2 chiffres : **Cette semaine** (actions faites / prévues, ajouts manuels compris, remise à zéro chaque lundi, jauge qui avance sans recharger la page) et **Meilleure semaine** (record d'actions faites en une semaine, calculé depuis `actions`, qui ne peut que monter ; petit message de fête quand il est battu). Jamais de comparaison négative (« −3 vs semaine dernière », « à X du record »).
- Sans action prévue : proposer d'ajouter un prospect plutôt qu'une page vide.
- Mise à jour à l'ouverture et à chaque action, pas de temps réel.

### F6 — Compte démo (Must : un compte unique ; organisation validée par les formateurs le 14 déc.)
- **Un seul compte démo, en accès classique** (email + mot de passe sur `/connexion`, pas d'entrée démo à part), marqué `profils.est_demo`, rempli de données fictives réalistes (persona Camille Martin) à dates relatives : le tableau de bord est toujours rempli. Ses identifiants sont transmis aux formateurs et au jury. Il n'est pas administrateur : il ne voit pas Monitoring (démonstration des deux rôles).
- **Pas de remise à zéro automatique** (passée en Could) : avant la soutenance, réinitialisation à la main par le bouton « Remplir avec les données de démo » en bas de la barre latérale, au-dessus d'Aide (15 déc.), visible seulement en développement et sur le compte démo. Il appelle `reinitialiser_compte_demo()` (refusée par la base à tout compte non démo ; migration `20261214160000_reinitialisation_compte_demo.sql`), puis recharge le jeu fictif de `src/data/demo.ts` avec des dates recalées sur aujourd'hui.
- **Les nouveaux comptes démarrent vides**, comme un vrai utilisateur (parcours de démarrage).
- Après le MVP : les 3 métiers (`persona_demo`) et le prénom du visiteur. Aucune vraie donnée dans la démo, isolée par la RLS.

### F7 — Suggestions de nouveaux prospects (Should, après F1 à F5)
- Liste courte (5 à 10) d'entreprises récemment créées dans la zone et le secteur du client idéal, via l'**API Sirene de l'INSEE** (`dateCreationUniteLegale`, code NAF, commune ; clé à créer sur portail-api.insee.fr, stockée dans les secrets de l'Edge Function).
- Bouton « Vérifier la présence en ligne » sur une suggestion, **en dernier** : appel Google Places au clic seulement, résultat affiché sans être stocké (conditions Google), on garde uniquement `google_place_id` et le statut confirmé par l'utilisateur. Plafond quotidien d'appels fixé dans Google Cloud pour rester gratuit.
- Score et raison avec les mêmes critères que F3. « Accepter » crée la fiche entreprise + une carte « À contacter » ; « Écarter » : jamais reproposée. Une entreprise déjà enregistrée n'est jamais proposée.
- Sans confirmation de l'utilisateur, le site reste « à vérifier ».
- Appels aux API externes depuis une Edge Function ; table `suggestions`.

### F8 — Monitoring : Coulisses (Must) et Design System (Could)
- Pour le jury seulement (n'existerait pas dans une version commercialisée). Entrée **« Monitoring »** dans la barre latérale (après Paramètres, pas sur la barre du bas du téléphone), visible seulement pour un compte de la table `administrateurs` (le compte d'Elise) ; interrupteur `VITE_SECTION_EXAMEN` (false = section retirée, route comprise). Page `/monitoring` en deux onglets : **Suivi en temps réel** (les Coulisses) et **Design System**.
- **Suivi en temps réel** (livrable 8 du jury) : 3 visualisations mises à jour en temps réel par **Supabase Realtime** (opportunites, actions, agent_logs), sans recharger la page : opportunités par étape (nombre et montant), actions faites par semaine (8 semaines), journal des agents (derniers passages, statut, coût par passage, cumulé, par modèle, coût mensuel de l'outil). Pastille « En direct ».
- Accès vérifié **côté serveur** : `est_administrateur()` dans la base ; un autre compte voit « Page introuvable », et les fonctions `coulisses_*` comme la RLS d'`agent_logs` lui refusent les données même par un appel direct à l'API. Migration `20261214155459_coulisses_temps_reel.sql`.
- **Design System** : palette (6 familles en 3 tons) et paires texte / fond avec leur contraste **mesuré dans le navigateur** (AA ou non), y compris celles des étiquettes fortes (couleur vive + texte foncé) ; typographie en 3 colonnes (titres H1 à H4 avec leur rôle, textes, spécimens Poppins et DM Sans), police, graisse, taille et interligne **lus dans le navigateur** ; boutons ; étiquettes sur 2 colonnes (cibles et étapes, tâches et score) ; champs (dont liste déroulante) ; messages d'alerte à part ; barres de progression (parcours, semaine, score, détail 60 / 40) ; toutes les icônes Phosphor avec leur usage ; choix d'accessibilité. Construit avec les vrais composants et variables du thème, pas des captures (`components/monitoring/DesignSystem.tsx`).
- Reste possible (PRD) : niveau plateforme (déploiements Vercel, tests Playwright, ou un lien).

### Hors périmètre V1 (ne pas coder, même si c'est tentant)
Envoi automatique, changement d'étape automatique, LinkedIn, import CSV/Excel, photo de carte de visite, bouton micro intégré, recherche automatique du site du prospect (sauf la vérification Google au clic de F7), audit de site, scoring par IA, suggestions par actualité, **offres de missions des plateformes freelance (Free-work, Indeed… : V2)**, messages calés sur le ton de l'utilisateur, mini-quiz, notifications, temps réel sur les écrans de travail (réservé aux Coulisses, F8), multi-utilisateurs / équipe / paiement, export CSV, app mobile hors connexion.

## Écrans (maquettes de référence dans `maquettes/`)

Les maquettes sont des wireframes en gris : reprends leur **structure**, et applique **le design system** ci-dessus pour l'apparence. Deux séries :
- `Aria · …jpg` (Figma, nommées avec l'ancien nom du projet) : **référence pour les écrans** Opportunités et Fiche prospect.
- `… - Stitch.png` : **référence pour la navigation** (barre latérale et barre du haut) et inspiration pour le tableau de bord, dont la mise en page finale est décrite ci-dessous (elle prime sur les deux maquettes).

1. **Tableau de bord** :
   - En-tête : « Bonjour Camille » + date, ajout en une phrase (placeholder d'exemple) + bouton principal « Ajouter ».
   - Bandeau coloré : date, « Bonjour Elise 👋 », phrase de résumé (actions du jour, rendez-vous de la semaine), ajout en une phrase.
   - 5 indicateurs compacts et neutres, **sans aucun pourcentage** : Opportunités en cours, Montant en jeu, Rendez-vous cette semaine, **Signés ce mois** (nombre ; remplace « Taux de signature »), **Montant signé ce mois**. Icône dans un rond au-dessus, libellé à gauche, chiffre à droite.
   - **Rangée 1 — les prospects** (grille 2/3 + 1/3) :
     - à gauche, grand bloc **« À faire aujourd'hui »** : compteur, groupes En retard / Aujourd'hui, par tâche une case à cocher, l'heure si besoin, un tag de type (Relance, Email, Proposition, Rendez-vous à préparer), l'entreprise, le contact, une ligne de contexte et un bouton « Ouvrir la fiche » ;
     - à droite, empilés : **« Prochains rendez-vous »** (date + heure, entreprise, objet, mode : visio / sur place / téléphone ; lien « Agenda ») puis **« Pistes en attente »** (prospects Contacté, En discussion ou Proposition envoyée sans échange depuis le délai réglé, et actions reportées : entreprise, étape, « sans nouvelles depuis X jours », bouton « Ajouter à aujourd'hui »).
   - **Rangée 2 — les stats** (grille 1/3 + 2/3) :
     - à gauche, **« Ma progression »** : « Cette semaine » (X / Y avec barre en dégradé) et « Meilleure semaine » (un chiffre), puis **les badges tout en bas du bloc**. Les jours actifs d'affilée restent dans la pastille de la barre latérale ;
     - à droite, **« Évolution »** : barres « Montant en jeu » sur 4 semaines + répartition des opportunités par étape (nombres seulement, aucun pourcentage, libellés d'étapes du kanban).
   - Sur téléphone, tout s'empile dans cet ordre : indicateurs, À faire, Prochains RDV, Pistes en attente, Ma progression, Évolution.
2. **Opportunités** : titre (rien à droite), filtres (l'ajout passe par le bouton « Ajouter un prospect » de la barre du haut) (Offre, Type de cible, Score, Réinitialiser), totaux (nombre d'opportunités, « Montant en jeu » = total des 4 premières colonnes seulement). Kanban à 6 colonnes avec compteur et total par colonne. Carte : nom (de l'entreprise, ou du contact pour un porteur de projet sans entreprise), titre du projet, tag de cible, score /100 avec barre et raison (sans le type de cible, déjà dit par le tag), montant, prochaine relance + date, menu « ⋯ » (bouton rond avec contour). « + Ajouter une opportunité » en bas de colonne (ouvre la fenêtre « Ajouter un prospect »). Légende en pied : « Glissez une carte ou utilisez « ⋯ › Déplacer vers… » » et « Score : priorité suggérée, sur 100 ».
3. **Fiche prospect** : fil d'Ariane, bandeau récap (14 déc.) : le nom (et la raison sociale en petit), sans carré d'initiales (pas de logo prévu au PRD), puis 3 colonnes : (1) titre du projet, tag de cible + ville, montant estimé, offre ; (2) après un filet gris de 1 px, dernière activité et score en pastille colorée selon la tranche (vert « Très bonne correspondance », jaune « moyenne », orange « faible », toujours avec chiffre et libellé) ; (3) centrés, sélecteur d'étape + menu « ⋯ » + bouton principal **« Préparer un message »** avec icône `Sparkle`, qui ouvre le panneau de F4 (il remplace « Préparer le RDV » de la maquette). Puis **3 colonnes** (14 déc.) : colonnes 1 et 2, en haut et côte à côte, **Prochaine action** (fond violet vif `primary`, texte et bouton blancs : seule exception à « violet vif réservé aux boutons », le violet nuit se confondant avec le menu ; étiquettes de type et d'état en pastel, 15 déc. ; plusieurs actions à faire = slider avec flèches précédent / suivant, utilisables au clavier, et compteur « 1 / 3 » ; « Marquer comme fait ») et **Détail du score** (score, barre en deux parties proportionnelles 60 / 40 « Profil X / 60 · Échanges Y / 40 », puis Adéquation : un critère par ligne, icône d’état + titre + « 3 / 3 points » au bout, le premier chiffre en couleur quand le critère est rempli, le reste toujours gris ; puis Potentiel : 4 signaux à cocher, 2 par ligne) ; en dessous, sur les deux colonnes, l'historique (champ de saisie d'échange, onglets Tous / Emails / Appels / Rendez-vous / Notes, ligne verticale reliant les icônes, le plus récent en haut). Colonne 3, sur toute la hauteur : un seul bloc **Entreprise** (données Sirene, ou « Pas encore d'entreprise » + « Rattacher une entreprise ») avec les rubriques **Contacts**, **À savoir** (notes groupées « Sur l'entreprise » / « Sur [prénom] », hauteur limitée et « Voir plus », bouton pointillé « + Ajouter » ; suppression d'une note prête avec confirmation, mais sans bouton visible pour l'instant : la corbeille alourdissait, point d'entrée à revoir) et **Documents** (bouton pointillé « + Ajouter » pour un fichier de 10 Mo au plus ou un lien, ouvrir, supprimer avec confirmation ; seulement s'il y a une carte).

**Navigation** (reprendre la maquette Stitch) :
- **Barre latérale** repliable (icônes seules quand repliée, bouton pour replier/déplier) : en haut, logo + « Ariane » + « CRM freelance » ; date du jour (masquée quand la barre est repliée) ; pastille « 5 jours actifs d'affilée » ; entrées Tableau de bord, Opportunités, Prospects, Rendez-vous, Paramètres, puis **Monitoring** pour un administrateur seulement (F8). Entrée active : pastille ronde de fond `sidebar-accent`. **En bas : « Aide »** (à la place du profil).
- **Barre du haut** (14 déc.), tous les éléments à 40 px de haut : à gauche, fil d'Ariane (chemin de navigation, à ne pas confondre avec le nom de l'outil) + champ de recherche (« Rechercher un prospect, une entreprise… »), qui prend toute la largeur libre : recherche simple sur le nom de l'entreprise (nom affiché ou raison sociale) et le nom du contact, résultats en liste qui ouvrent la fiche ; **à droite : le bouton « Ajouter un prospect »** (icône `Sparkle`, ouvre la saisie en une phrase sur toutes les pages, raccourci clavier **N** hors champ texte), **puis le profil** (avatar à initiales, menu : Paramètres, Se déconnecter). Pas de notifications (hors périmètre V1). **La date du jour est dans la barre latérale**, sous le logo.
- Sur téléphone : barre de navigation en bas d'écran avec les 5 entrées.

**Prospects** : liste simple triable des entreprises (nom, type de cible, étape, score, prochaine action). **Rendez-vous** (17 déc.) : calendrier du mois en lecture seule (pastille sur les jours qui ont un rendez-vous, clic = ce jour seul, « Voir tous » ; replié sur téléphone), rendez-vous à venir groupés par jour, passés repliés. « Planifier un rendez-vous » (date à venir seulement, le passé se note dans l'historique) sur cette page, sur le tableau de bord et sur la fiche (`components/commun/DialoguePlanifierRendezVous.tsx`).

Responsive : utilisable dès la plus petite largeur de téléphone courante.

## Données (Supabase)

Projet Supabase **« Ariane »**, région Paris (eu-west-3). Le schéma est dans `supabase/migrations/` : c'est la **source de vérité**. Toute modification passe par un nouveau fichier de migration, jamais par l'éditeur de tables ni par le SQL Editor. Les types TypeScript (`src/types/database.ts`) doivent correspondre exactement aux tables ci-dessous : à régénérer depuis Supabase (`supabase gen types`) au branchement.

Noms en français, sans accents. Toutes les tables ont `id uuid`, `user_id` (→ `profils.id`), `created_at`, `updated_at` (mis à jour par trigger) et **la RLS** : un utilisateur ne lit et n'écrit que ses lignes (`user_id = auth.uid()`).

- `profils` (créé automatiquement à l'inscription, `id` = `auth.users.id`) : prenom, nom, rythme (quotidien / hebdo), jours (liste), delai_relance (7), parcours_termine, est_demo, persona_demo. Pas d'objectif du mois. « Bonjour Elise » et « Elise B » se calculent depuis prenom / nom.
- `offres` : nom, description (une phrase, envoyée à l'IA), ordre, archivee_le. 1 à 5 par utilisateur.
- `criteres` : offre_id (**vide = critère commun à toutes les offres**, ex. la zone), critere (type_cible, secteur, zone, effectif, site, etablissements, anciennete), valeur, importance (1 à 3, la même pour toutes les valeurs d'un critère), prioritaire (étoile : bonus de 10 points sur l'adéquation). **Choix multiple = plusieurs lignes** du même critère (ex. type_cible tpe_pme + agence ; zone 31 + 82). Convention des valeurs, codée **uniquement** dans `src/lib/criteres.ts` (score, parcours et Paramètres s'en servent) :
  - `type_cible` : valeur de l'enum (tpe_pme, porteur_projet, agence, esn), comparée à `entreprises.type_cible` ;
  - `site` : valeur de l'enum site_statut (pas_de_site, a_refaire, renseigne, a_verifier), comparée à `entreprises.site_statut` ; une entreprise « à vérifier » = site inconnu ;
  - `zone` : code du département (« 31 »), comparé à `entreprises.departement`. Pas de région ;
  - `secteur` : poste de la nomenclature **NAF 2025** (INSEE, `src/lib/naf.ts`) : section (« J »), division (« 62 ») ou code plus fin (« 62.10Y »), qui couvre tous les codes en dessous de lui dans `entreprises.secteur_code`. Les Paramètres proposent sections et divisions. Pas de correspondance par libellé ;
  - `effectif` : tranche Ariane `seul`, `1-9`, `10-49`, `50+`, calculée depuis le code de tranche INSEE de l'entreprise : NN (non employeuse) et 00 (0 salarié) → seul ; 01, 02, 03 → 1-9 ; 11, 12 → 10-49 ; 21 et au-delà → 50+ ; code absent → inconnu ;
  - `etablissements` : « 2+ » = `nb_etablissements` >= 2 ;
  - `anciennete` : « moins_3_ans » = `date_creation` il y a moins de 3 ans.
  - Donnée manquante côté entreprise = critère ignoré, signalé dans la raison. Les lignes d'un même critère (même offre, même type) comptent comme un seul critère, qui vaut son importance : rempli par n'importe quelle valeur cochée, il rapporte tous ses points ; rempli par une valeur **prioritaire** (`criteres.prioritaire`, étoile), il ajoute en plus un bonus de 10 points à l'adéquation (plafonnée à 100), et la raison affiche l'étoile (« ★ Haute-Garonne »). Une étoile ne fait jamais baisser un score.
- `entreprises` : nom (**nom affiché**, saisi par l'utilisateur), raison_sociale (officielle, base Sirene ; la détection de doublons compare les deux noms), siret, adresse, code_postal, ville, departement, secteur_code (**NAF 2025**, sous-classe, ex. 10.71H), secteur_libelle (libellé officiel du code, modifiable), effectif (code de tranche INSEE), type_cible, site_web, site_statut (renseigne, pas_de_site, a_refaire, a_verifier), auto_completee, date_creation, nb_etablissements (établissements ouverts de l'entreprise), est_siege et ville_siege (l'établissement enregistré est-il le siège, sinon où est le siège), google_place_id, archivee_le.
- `contacts` : prenom, nom, email, telephone, linkedin, pseudonymise_le. **Pas d'entreprise ni de fonction ici** : elles sont dans `postes`.
- `postes` : contact_id, entreprise_id, fonction, statut (actif, a_quitte), debut, fin. **Un seul poste actif par contact** (index unique). Sert au parcours « Anciennement chez… ».
- `opportunites` (les cartes) : entreprise_id **ou** contact_id (au moins un), titre, offre_id, montant, etape, score_adequation, raison_adequation, signaux (liste : besoin_exprime, outils_bricoles, budget_evoque, decideur_joignable), score (affiché, combiné), date_changement_etape (trigger), date_signature (si signe), motif_perte, relance_refus (six_mois, un_an — si pas_pour_cette_fois), date_recontact, celebree, archivee_le. Le contact principal d'une carte est `opportunites.contact_id`.
- `echanges` : contact_id **ou** entreprise_id (au moins un), opportunite_id (facultatif), type (rencontre, rdv_sur_place, appel, visio, email, note), date, duree_min, resume, texte_origine, sens et lien_email (emails seulement). Un rendez-vous prévu = un échange de type visio / rdv_sur_place / appel daté dans le futur.
- `actions` : opportunite_id (obligatoire), contact_id, type (premier_contact, relance, reponse, rdv_a_preparer, proposition, document_promis, autre), date_prevue, heure, statut (a_faire, faite, reportee, annulee), origine (automatique, manuelle), contexte, faite_le, annulee_le (posée par trigger), motif_annulation (vide = annulée par l'utilisateur ; sinon « passage en Pas pour cette fois », « relance programmée retirée »…).
- `messages` : opportunite_id, contact_id, action_id (facultatif), angle, texte, statut (brouillon, envoye), envoye_le. **Le brouillon d'une action est le message lié à cette action** (pas de colonne `brouillon` dans `actions`).
- `notes_a_savoir` : entreprise_id **ou** contact_id, texte, privee (true = jamais envoyée à l'IA).
- `documents` : opportunite_id, nom, type (fichier, lien), chemin_storage (`<user_id>/<fichier>` dans le bucket privé `documents`) ou url, description.
- `ne_plus_contacter` : prenom, nom, entreprise_nom, contexte_refus, refuse_le, debloque_le + canal_deblocage + contexte_deblocage (obligatoires ensemble), contact_id.
- `suggestions` (F7) : source (sirene, google_places, autre), identifiant_externe (unique par utilisateur et source), nom, siret, ville, departement, secteur, date_creation_entreprise, nb_etablissements, site_statut, offre_id (offre qui correspond le mieux), score, raison_score, statut (proposee, acceptee, ecartee), entreprise_id (à l'acceptation), google_place_id, donnees_source (réponse Sirene uniquement, jamais de données Google).
- `agent_logs` (journal des agents IA : Edge Functions, Cowork) : nom_agent, version, declencheur (manuel, schedule, webhook, db_trigger), user_id (**facultatif** : vide pour un passage global), entree, sortie, duree_ms, cout_usd, tokens_entree, tokens_sortie, statut (succes, echec), erreur. Pas d'`updated_at`. Écrit uniquement par les Edge Functions (`service_role`), lu seulement par les administrateurs (RLS). **Par défaut, ni la phrase ni le contenu de la fiche proposée n'y sont copiés** (pas encore validés au moment de l'appel) : `entree` ne garde que la longueur de la phrase, le nombre d'offres, la date et le modèle ; `sortie` ne garde que la structure de la fiche (champs remplis, nombre de notes et de notes privées). Le secret `LOGS_DETAILLES` de l'Edge Function (désactivé, voir `docs/decisions-techniques.md`) garde le détail le temps d'une série de tests. Supprimé avec le compte, et purgé après 90 jours (tâche pg_cron `purge_agent_logs_90_jours`, chaque nuit à 3 h UTC).
- `administrateurs` : user_id (clé primaire), created_at. Comptes autorisés à lire `agent_logs`, ajoutés à la main (`service_role`), jamais depuis l'application ; chacun ne voit que sa propre ligne.

**Règles de suppression** (appliquées par la base, ne pas les contourner) :
- Supprimer son compte supprime tout (et remet la démo à zéro).
- Entreprise, contact ou carte encore utilisés (postes, échanges) : suppression **bloquée** → on archive (`archivee_le`) ou on pseudonymise (`pseudonymise_le`).
- Carte Signé : jamais supprimée, seulement archivée (trigger). Carte supprimée → ses actions, messages et documents partent avec elle.
- Action supprimée → son message est conservé, détaché.

Le score et les chiffres du tableau de bord sont **calculés** (fonction SQL ou côté client), pas stockés en double, sauf les scores (`score_adequation`, `raison_adequation`, `score` des cartes ; `score`, `raison_score` des suggestions) mis à jour au recalcul.

## RGPD et sécurité

- Données de contacts professionnels : hébergement UE (Supabase Paris), droit d'opposition à respecter : liste `ne_plus_contacter` (blocage à l'ajout, déblocage tracé), pseudonymisation à 3 ans sans échange ou sur demande (coordonnées, notes et résumés effacés, mini-historique conservé).
- Notes privées et coordonnées jamais envoyées à l'IA (elle écrit « [prénom] »).
- RLS sur toutes les tables et sur le bucket Storage, testée avec deux comptes différents.
- L'IA ne reçoit que le strict nécessaire à la tâche, jamais de donnée sensible. Plafond de dépense fixé dans la console Anthropic.
- Jamais de clé secrète dans le front, dans le code commité ou dans les logs.

## Feuille de route de développement

1. **Socle** : projet Vite + Tailwind + shadcn + thème + police, layout (barre latérale, en-tête), routes. Dépôt Git local, puis dépôt GitHub **privé** `ariane-crm` sur mon compte `eb-dev31` (avec la CLI `gh` si elle est installée et connectée, sinon guide-moi pour le créer sur github.com) et premier push. Premier déploiement Vercel tout de suite (même vide) pour valider la chaîne GitHub → Vercel.
2. **Écrans avec données fictives** (`src/data/`), un par un : Opportunités, Fiche prospect, Tableau de bord, puis Parcours de démarrage et Paramètres : **tous faits** (Paramètres le 7 déc., parcours le 8 déc.).
3. **Supabase** : projet en région Paris et migrations (tables + RLS) **faits le 28 nov.** ; types alignés sur le schéma, Auth (`/connexion` + routes protégées), Opportunités, Fiche prospect et Tableau de bord sur les vraies données, script de données de test (bouton en développement) **faits le 29 nov.** Documents dans Storage (ajout d'un fichier ou d'un lien, ouverture par lien temporaire, suppression) **faits le 14 déc.**
4. **Entreprises** : auto-complétion via l'API Recherche d'entreprises, **faite le 7 déc.** (recherche limitée à la ville ou aux départements, raison sociale à part du nom affiché, NAF 2025, siège / établissements, fenêtres en 3 tailles).
5. **IA** (Edge Functions) : ajout en une phrase, ajout d'un échange, préparation et réécriture de message.
6. **Score par règles** et recalcul : **fait le 4 déc.** (offre de la carte ou la plus proche, 4 signaux, score provisoire, recalcul automatique). Reste : recalcul déclenché par les Paramètres quand ils existeront (le recalcul automatique le couvre déjà).
7. **Automatisation** : brancher Claude Cowork sur la table `actions` (ou plan B).
8. **Finitions** : responsive, accessibilité (test clavier + lecteur d'écran), états vides, célébration.
9. **Non prioritaire, en dernier** : badges de « Ma progression », amélioration des pages Prospects et Rendez-vous.
10. **Design system** : onglet de Monitoring (F8), **fait le 14 déc.**

## Mise en ligne (Vercel)

- Importer le dépôt GitHub dans Vercel (preset Vite, build `npm run build`, dossier `dist`).
- Ajouter `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` dans les variables d'environnement Vercel.
- Ajouter un `vercel.json` qui renvoie toutes les routes vers `index.html` (sinon un rechargement sur `/opportunites` donne une 404) :
  ```json
  { "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
  ```
- **Domaine de production : https://ariane.elisebasty.fr** (sous-domaine personnel pointé vers Vercel, configuré dans Vercel et dans Supabase › Authentication › URL Configuration). Aucune adresse en `.vercel.app` ni `localhost` n'est écrite en dur dans le code : l'app n'utilise que `VITE_SUPABASE_URL` (l'adresse du projet Supabase).
- Supabase › Authentication › URL Configuration : Site URL = le domaine de production ; `http://localhost:5173` reste dans les URL de redirection autorisées, pour le développement seulement.
- Le plan Hobby gratuit de Vercel est réservé à un usage personnel non commercial : il suffit pour la formation, mais il faudra passer en Pro (ou changer d'hébergement) avant de vendre des abonnements.

## Écarts entre PRD et maquettes

**Tranchés (22 nov.)** — ces décisions priment sur les maquettes :
- Étapes du kanban : « En discussion » et « Pas pour cette fois » (pas « RDV planifié » ni « Perdu »).
- Aucun pourcentage sur le tableau de bord : « Taux de signature » est remplacé par « Signés ce mois » (nombre).
- Bouton principal de la fiche : « Préparer un message » (la préparation de RDV est hors V1).
- Tableau de bord : mise en page décrite dans « Écrans » (rangée prospects + rangée stats), avec « Pistes en attente » ; le bilan du mois du PRD est couvert par les 4 indicateurs.
- Badges : gardés, en bas de « Ma progression », codés en dernier (écart assumé avec le PRD).
- Navigation : celle de Stitch (« Rendez-vous » remplace « Calendrier »), Aide en bas de la barre latérale, profil en haut à droite.
- Prospects et Rendez-vous : version minimale pour le MVP.
- Icônes : Phosphor partout.

**Tranchés (28 nov., refonte de la charte)** :
- Charte multicolore (voir « Design system ») : le violet remplace le lime, Poppins + DM Sans remplacent Plus Jakarta Sans.
- Tableau de bord : 5 indicateurs (ajout de « Montant signé ce mois »), et non 4.
- Boutons pleins : un par bloc ou par ligne (ex. « Ouvrir la fiche » sur chaque tâche), plus « un seul par écran ».
- Icônes en `fill` partout (et non `regular`).

**Tranchés (28 nov., modèle de données)** :
- Le schéma de `supabase/migrations/` remplace l'ancienne section « Données » : `profils` (et non `reglages`), fonction et entreprise d'un contact dans `postes`, échanges rattachés à une personne ou une entreprise, brouillons dans `messages`, notes « À savoir » partagées ou privées.
- Compte démo (F6) dans le périmètre ; suggestions de prospects (F7) en Should ; offres des plateformes freelance en V2.

- « Ma progression » : « Cette semaine » + « Meilleure semaine » remplacent l'objectif du mois (supprimé de la base).

**Tranchés (29 nov.)** :
- En-tête Opportunités : rien à la place de l'objectif du mois.
- Carte sans entreprise (porteur de projet rattaché à un contact seul) : **une seule fiche prospect qui s'adapte**. En-tête = nom de l'entreprise, sinon nom du contact ; tag « Porteur de projet » quand il n'y a pas d'entreprise ; carte Entreprise = « Pas encore d'entreprise » + bouton « Rattacher une entreprise ». Sur le kanban, la carte affiche le nom du contact. Deux routes pour la même page : `/prospects/:id` (entreprise) et `/prospects/contact/:id` (contact sans entreprise) ; quand on rattache une entreprise, l'adresse du contact redirige vers celle de l'entreprise.
- Titre de la carte (`opportunites.titre`) : affiché sur la carte du kanban (une ligne, tronqué avec « … », texte complet au survol) et dans l'en-tête de la fiche. À la création, pré-rempli avec le nom de l'offre de la carte, toujours modifiable (fenêtre « Titre, montant et offre »).
- Supprimer un prospect = l'**archiver** (entreprise et cartes) ; supprimer un contact = le **pseudonymiser** (nom, coordonnées, notes et résumés effacés, dates et types d'échanges gardés), conformément aux règles de suppression de la base.

**Tranchés (30 nov., offres et score)** — le premier parcours de démarrage est mis de côté sur la branche `parcours-v0` (réutiliser sa structure : 4 écrans, barre de progression, « Plus tard ») :
- Plusieurs offres (table `offres`) au lieu d'une phrase unique ; chaque carte est rattachée à une offre.
- Critères par offre, choix multiples ; zone = un ou plusieurs départements (rayon en km ou sélection de villes : V2) ; secteur facultatif.
- Deux scores : adéquation (automatique) + potentiel (4 signaux cochés après un échange), combinés dans le score affiché.
- Donnée manquante = critère ignoré, signalé dans la raison. Effectif, établissements, ancienneté et secteur : seulement dans Paramètres.
- V2 : apprendre des signatures (repérer les points communs des cartes signées pour suggérer des critères).

**Tranchés (4 déc., score affiché)** :
- Score affiché = 0,6 × adéquation + 10 points par signal coché (au plus 100), à la place de « adéquation seule, puis 40 % adéquation + 60 % potentiel » : avec l'ancienne règle, cocher un signal pouvait faire baisser le score.
- Donnée inconnue = critère ignoré (inchangé), mais la moitié des critères connus ou moins → « Score provisoire · X critères connus sur Y » à côté du score.
- Seuils sur l'échelle du score affiché, partout (filtre Score du kanban, libellé de la fiche) : 50 et plus (« Très bonne correspondance ») / 30 à 49 (« Correspondance moyenne ») / moins de 30 (« Faible correspondance »). Sans signal, le score plafonne à 60. Constantes `SEUIL_SCORE_HAUT` et `SEUIL_SCORE_MOYEN` dans `src/lib/score.ts`.
- Carte sans offre : le score utilise l'offre qui correspond le mieux, sans l'enregistrer sur la carte (« Offre la plus proche » sur la fiche).

**Tranchés (4 déc., ajout en une phrase)** :
- « Rappeler mi-décembre » = action de type **relance** (pas de type « rappel »).
- Le JSON de F1 propose aussi l'offre (parmi les offres de l'utilisateur, vide sinon), le montant estimé (seulement s'il est chiffré) et le type de cible (seulement s'il est dit explicitement, sinon données officielles ou vide).

**Tranchés (7 déc., entreprises)** :
- Codes d'activité en **NAF 2025** (en vigueur au 1er janvier 2027, déjà renvoyée par l'API dans `activite_principale_naf25`), et non NAF rév. 2. Nomenclature complète (sections → sous-classes) dans `src/lib/naf/naf-2025.json`, générée depuis le fichier officiel de l'INSEE ; codes rév. 2 déjà en base convertis par migration (table de correspondance INSEE, cas sans ambiguïté).
- Nom affiché ≠ raison sociale (colonne `raison_sociale`), alerte non bloquante, doublons sur les deux noms.
- Recherche d'entreprise limitée à la ville, sinon aux départements de prospection ; 3 résultats, « Voir plus » jusqu'à 10, « Aucune ne correspond ».
- Fenêtres en 3 tailles S / M / L.
- Paramètres : étoile « prioritaire » par valeur (valeur cochée = moitié des points du critère, avec étoile = tous), libellés d'importance « Un plus / Important / Très important », client idéal en onglets, profil enregistré en quittant le champ. Critères existants passés en prioritaire par la migration (scores inchangés).

**Tranchés (8 déc., étoile et parcours)** :
- La règle « valeur sans étoile = moitié des points » est annulée. Une valeur cochée rapporte tous les points du critère ; une valeur étoilée ajoute un bonus de 10 points à l'adéquation (au plus 100). Ajouter une étoile ne fait jamais baisser un score. La raison affiche l'étoile (« ★ Haute-Garonne »).
- Parcours de démarrage : sans étoile ; un seul bouton par étape (« Passer cette étape » tant que rien n'est rempli, puis « Continuer » / « Terminer »), à la place de « Plus tard » + « Continuer » qui faisaient la même chose.

**Tranchés (9 déc., modèle de l'IA)** — Sonnet plutôt que Haiku pour la saisie en une phrase :
- Les 5 cas de `docs/tests-ia.md` ont été joués avec le même prompt (`prompt-v1`) sur les deux modèles. **Sonnet : 5 sur 5. Haiku : 4 sur 5** : au cas 4 (« piégé »), Haiku propose l'offre « Sites web » alors qu'aucun besoin n'est exprimé, donc un champ inventé.
- Règle de décision : Haiku seulement s'il réussit les 5 cas. La règle « l'IA n'invente rien » prime sur l'économie.
- Ce que coûte ce choix : environ 0,01 $ par phrase avec Sonnet contre moins de 0,001 $ avec Haiku, soit quelques dizaines de centimes par mois à l'usage prévu. Même temps de réponse (2 à 6 s).
- Journal `agent_logs` : nom_agent `saisie_phrase`, sans copie de la phrase (pas encore validée au moment de l'appel).
- Le modèle se change sans toucher au code : secret `MODELE_IA` de l'Edge Function.

**Tranchés (9 déc., fenêtre de validation de l'ajout en une phrase)** :
- Étape proposée : « Contacté » si la phrase raconte un échange (rencontre, appel…), sinon « À contacter » ; modifiable avant de valider.
- Sans date dans la phrase : prochaine séance du rythme ; pour une relance, délai de relance compté **depuis la date de l'échange** (pas de la saisie), jamais avant demain (`src/lib/prochaine-seance.ts`).
- IA en échec ou phrase trop vague : formulaire vide, phrase gardée en note **privée** par défaut (personne ne l'a triée).
- Secteur, effectif et SIRET ne se modifient pas dans cette fenêtre (rapidité) : ils viennent de la base Sirene et se corrigent sur la fiche. Retenter Haiku = nouveau prompt, puis rejouer les 5 cas sur les deux modèles (page `/tests-ia`, en développement).

**Tranchés (14 déc., retours de test)** :
- Fenêtre de saisie en une phrase : entreprise absente de la base Sirene = département **déduit de la ville** (API Découpage administratif), signalé « Déduit de la ville, à vérifier » ; plusieurs communes du même nom = l'utilisateur choisit (présélection seulement si une seule est dans sa zone).
- Rattachement à une fiche existante : liste des contacts de l'entreprise, contact de la phrase présélectionné s'il y est, bouton « Nouveau contact » pour le mini-formulaire ; le contact choisi ou créé est associé à l'échange.
- Échange gardé : bloc **Potentiel** (4 signaux) dans la fenêtre, **jamais pré-coché par l'IA** ; le score est calculé à la validation avec les signaux cochés (ajoutés à ceux d'une carte existante).
- Détail du score : « Profil X / 60 · Échanges Y / 40 » (barre en deux parties proportionnelles 60 / 40) au lieu de « 60 % de l'adéquation + points de potentiel » ; par critère le titre seul et « +3 / 3 » (« – / 3 » si la donnée est inconnue) ; signaux 2 par ligne, sans repli.
- Prochaine action de la fiche sur fond violet vif, texte et bouton blancs (le pastel n'était pas assez visible). Le 15 déc. : étiquettes en pastel (les blanches étaient illisibles) ; fond violet vif gardé (le violet nuit, essayé, se confondait avec le menu).

**Tranchés (15 déc., retours de test)** :
- Ajout d'un prospect : plus d'étoile Sparkle dans les titres des fenêtres (déjà présente dans les champs). Pendant l'analyse, petite fenêtre (S) avec une animation IA (bulle au dégradé du logo, étincelles en orbite, phrases qui défilent). Après l'enregistrement depuis le tableau de bord ou le parcours : fenêtre de fête (« Bravo, votre premier prospect est créé ! » ou « un prospect de plus »), « Ouvrir la fiche » / « Ajouter un autre prospect ». Animations coupées par `prefers-reduced-motion` (`components/commun/animations.css`).
- Entreprise non retrouvée dans la base Sirene : encart d'avertissement jaune (`warning`, icône `Warning`, titre en gras), non bloquant, au lieu d'un texte gris.
- Score de l'en-tête de la fiche en couleur selon la tranche : vert / jaune / orange (`COULEURS_NIVEAU_SCORE` dans `src/lib/couleurs.ts`). Le jaune reprend les tons de `warning`, faute de famille jaune : exception à « états seulement ».
- Fiche en 3 colonnes (voir « Écrans »). Contacts : pastille d'initiales au dégradé du logo (violet → rose → orange), icônes de coordonnées en 16 px violettes ; note « Privée » en étiquette violet pâle avec cadenas. Détail du score : « 3 / 3 points », sans « + ». Ajout d'un prospect depuis toutes les pages (barre du haut, touche N) : le champ du tableau de bord reste, celui de la page Opportunités est supprimé. Après validation depuis la barre du haut, la fiche créée s'ouvre.

**Tranchés (14 déc., validés par les formateurs)** :
- Section « Examen » : entrée **Monitoring** dans la barre latérale (administrateurs seulement), deux onglets Suivi en temps réel et Design System, au lieu d'une section dans les Paramètres. Accès vérifié par la base.
- Compte démo : un seul compte en accès classique, identifiants donnés au jury, réinitialisé à la main avant la soutenance ; pas de remise à zéro automatique ni d'entrée démo sur `/connexion`. Nouveaux comptes vides.

Si tu trouves un nouvel écart en codant, signale-le-moi au lieu de choisir seul.

## Façon de travailler avec moi

- Avance écran par écran, et montre-moi le résultat (`npm run dev`) avant de passer au suivant.
- Explique en une ou deux phrases ce que tu fais, sans jargon inutile.
- Quand je dois agir moi-même (terminal, Supabase, Vercel), donne-moi les étapes **par lots de 2 ou 3**, jamais plus d'un coup, et attends mon retour.
- Propose un commit Git à chaque étape qui fonctionne, avec un message clair en français.
- Si une maquette contredit les règles de ce fichier, ces règles gagnent ; signale-le-moi.
- Ne code rien de la liste « Hors périmètre V1 » sans me le demander.
- Je dois pouvoir justifier mes choix de stack devant un jury : quand tu fais un choix technique non évident, dis-le-moi en une phrase.
