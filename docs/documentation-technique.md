# Documentation technique — Ariane

_À jour au 15 déc. 2026. Les règles fonctionnelles sont dans [`prd.md`](prd.md), la justification des choix dans [`decisions-techniques.md`](decisions-techniques.md)._

## 1. Vue d'ensemble

Ariane est une application web monopage (SPA) : le navigateur charge l'interface React une fois, puis lit et écrit directement dans Supabase. Il n'y a pas de serveur applicatif à maintenir : la sécurité repose sur la RLS de Postgres, et le seul code serveur est une Edge Function qui appelle l'IA.

```
 Navigateur (React, Vite)                      Supabase (Paris, eu-west-3)
 ┌─────────────────────────┐   clé anon + JWT  ┌──────────────────────────────┐
 │ écrans, score par règles│ ────────────────► │ Postgres + RLS               │
 │ cache optimiste         │ ◄──────────────── │ Auth (email + mot de passe)  │
 └──────────┬──────────────┘                   │ Storage (bucket privé)       │
            │                                  │ Realtime (Monitoring)        │
            │ JWT                              │ Edge Functions ajout-une-phrase, preparer-message ──► API Claude (Anthropic)
            └────────────────────────────────► │   secrets : ANTHROPIC_API_KEY│
            │                                  └──────────────────────────────┘
            └──► API Recherche d'entreprises, API Découpage administratif (publiques, sans clé)

 Hébergement du front : Vercel (https://ariane.elisebasty.fr), déployé depuis GitHub
```

Principes :

- **Règles plutôt qu'IA** pour décider : score, doublons, relance programmée, annulation des actions. L'IA sert seulement à comprendre une phrase libre.
- **Rien n'est enregistré sans validation** de l'utilisateur.
- **La base fait foi** : schéma versionné en migrations, contraintes et triggers appliqués par Postgres, quel que soit l'écran.

## 2. Stack et versions

| Brique | Outil | Version |
| --- | --- | --- |
| Langage | TypeScript | 7.0 |
| Interface | React | 19.3 |
| Outil de build | Vite | 8.3 |
| Navigation | React Router | 7.18 |
| Styles | Tailwind CSS | 4.3 |
| Composants | shadcn/ui (sur Radix UI) | CLI 4.23, `radix-ui` 1.8 |
| Icônes | Phosphor Icons | 2.1 |
| Glisser-déposer du kanban | dnd-kit | core 6.3 |
| Client Supabase | `@supabase/supabase-js` | 2.119 |
| Analyse du code | oxlint | 1.90 |
| Base de données | Supabase (Postgres, Auth, Storage, Realtime, Edge Functions sous Deno) | service hébergé |
| SDK de l'IA (Edge Function) | `@anthropic-ai/sdk` | 1.x |
| Modèle d'IA | Claude Sonnet (`claude-sonnet-5-5`) | réglable par le secret `MODELE_IA` |
| CLI Supabase | `supabase` | 3.6 |
| Environnement local | Node.js | 22 ou plus |

## 3. Organisation du code

| Dossier | Contenu |
| --- | --- |
| `src/pages/` | Un fichier par écran (route) |
| `src/components/<groupe>/` | Composants rangés par écran : `layout`, `commun` (partagés), `opportunites`, `fiche-prospect`, `tableau-de-bord`, `parametres`, `parcours`, `monitoring` ; `ui/` = composants shadcn générés |
| `src/hooks/` | Accès aux données (`useOpportunites`, `useActions`, `useFicheProspect`, `useDoublonsBase`…) |
| `src/data/` | Cache des tables (`tableSupabase.ts`), données de démo et de test |
| `src/lib/` | Règles métier pures : score (`score.ts`), critères, noms d'entreprise, dates, couleurs |
| `src/types/` | Types générés depuis la base (`supabase.ts`) et types dérivés |
| `supabase/migrations/` | Schéma SQL, RLS, fonctions et triggers, dans l'ordre |
| `supabase/functions/ajout-une-phrase/` | Edge Function de la saisie en une phrase (`index.ts`) et son prompt (`prompt.ts`) |
| `supabase/functions/preparer-message/` | Edge Function « Préparer un message » (F4) et son prompt |

**Accès aux données.** Chaque table est chargée une fois dans un cache en mémoire (`src/data/tableSupabase.ts`). Une modification s'affiche tout de suite (mise à jour optimiste), puis part dans une file d'écritures unique vers Supabase. En cas d'échec, un bandeau d'erreur s'affiche. Après un changement qui déclenche un trigger (relance programmée), l'app relit les tables concernées.

## 4. Modèle de données

Toutes les tables ont `id`, `user_id`, `created_at` et `updated_at` (mis à jour par trigger). Schéma complet : `supabase/migrations/` (et `docs/schema.dbml`).

| Table | Rôle |
| --- | --- |
| `profils` | Un par compte (créé à l'inscription) : prénom, nom, rythme, délai de relance, parcours terminé, compte démo |
| `offres` | Offres de l'utilisateur (1 à 5), envoyées à l'IA |
| `criteres` | Client idéal par offre (ou commun, ex. la zone), avec importance et étoile « prioritaire » |
| `entreprises` | Nom affiché, raison sociale, SIRET, secteur NAF 2025, effectif, statut du site… |
| `contacts` | Personnes (coordonnées) ; pseudonymisables |
| `postes` | Lien daté contact ↔ entreprise, un seul actif par contact |
| `opportunites` | Les cartes du kanban : étape, montant, offre, scores, relance programmée |
| `echanges` | Historique : rencontre, rendez-vous, appel, visio, email, note |
| `actions` | Prochaines actions : à faire, faite, reportée, annulée (avec motif) |
| `messages` | Brouillons et messages envoyés |
| `notes_a_savoir` | Notes partagées avec l'IA ou privées |
| `documents` | Fichiers (Storage) ou liens d'une carte |
| `ne_plus_contacter` | Droit d'opposition : refus et déblocages tracés |
| `suggestions` | Suggestions de prospects (prévu, F7) |
| `agent_logs` | Journal des passages de l'IA (sans la phrase par défaut), purgé après 90 jours |
| `administrateurs` | Comptes autorisés à voir Monitoring |

### RLS en résumé

| Tables | Qui peut quoi |
| --- | --- |
| Toutes les tables métier (13) | Lire, ajouter, modifier, supprimer **ses propres lignes seulement** (`user_id = auth.uid()`) |
| `profils` | Lire et modifier son profil ; création par trigger, suppression avec le compte |
| `administrateurs` | Chacun lit sa propre ligne ; aucune écriture depuis l'app |
| `agent_logs` | Lecture par les administrateurs ; écriture par l'Edge Function seulement (`service_role`) |
| Storage `documents` | Bucket privé ; chacun n'accède qu'à son dossier `<user_id>/` |

Les fonctions appelables par l'API (`est_administrateur`, `coulisses_*`, `doublons_*`, `reinitialiser_compte_demo`) sont fermées aux visiteurs non connectés. Détail : [`audit-securite.md`](audit-securite.md).

### Logique dans la base

| Trigger ou fonction | Effet |
| --- | --- |
| `maj_updated_at`, `maj_date_changement_etape` | Dates tenues à jour |
| `bloquer_suppression_carte_signee` | Une carte Signé ne se supprime pas, elle s'archive |
| `calculer_date_relance_refus`, `programmer_relance_refus` | Passage en « Pas pour cette fois » : date de recontact, action de relance créée, actions en cours annulées |
| `maj_annulation_action` | Date d'annulation posée ou effacée selon le statut |
| `doublons_entreprise`, `doublons_contact` | Doublons tolérants aux fautes de frappe (extensions `fuzzystrmatch`, `unaccent`) |
| `purge_agent_logs_90_jours` (pg_cron) | Purge nocturne du journal |
| `pseudonymisation_3_ans` (pg_cron, le 1er du mois à 4 h UTC) | `pseudonymiser_contacts_inactifs()` : contacts sans échange depuis 3 ans pseudonymisés comme « Supprimer le contact » ; une ligne dans `agent_logs` (nombre de contacts seulement). Migration `20261216100000` |

## 5. Variables d'environnement et secrets

| Nom | Où | Secret ? | Rôle |
| --- | --- | --- | --- |
| `VITE_SUPABASE_URL` | `.env.local`, Vercel | Non | Adresse du projet Supabase |
| `VITE_SUPABASE_ANON_KEY` | `.env.local`, Vercel | Non (clé publique, protégée par la RLS) | Connexion du navigateur à Supabase |
| `VITE_SECTION_EXAMEN` | `.env.local`, Vercel | Non | `true` : page Monitoring disponible pour les administrateurs |
| `ANTHROPIC_API_KEY` | Secrets de l'Edge Function | **Oui** | Clé de l'API Claude |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Secrets de l'Edge Function | Fournis par Supabase | Lecture avec les droits de l'utilisateur ; écriture du journal |
| `MODELE_IA` | Secrets de l'Edge Function | Non | Modèle utilisé (Sonnet par défaut) |
| `LOGS_DETAILLES` | Secrets de l'Edge Function | Non | `true` le temps d'une série de tests seulement ; absent en production |

Les variables `VITE_…` sont lues **à la compilation** : après un changement dans Vercel, il faut redéployer. Modèle de fichier : [`.env.example`](../.env.example).

## 6. Intégrations

### API Claude (Anthropic) — saisie en une phrase

- **Appel** : uniquement depuis l'Edge Function `ajout-une-phrase`, jamais depuis le navigateur.
- **Entrée** : la phrase (longueur limitée), la date du jour et les offres de l'utilisateur (id, nom, description). Ni coordonnées ni notes privées.
- **Sortie** : un JSON imposé (sorties structurées) : contact, entreprise, échange, action, opportunité, notes. Une information absente de la phrase reste vide.
- **Prompt** : `supabase/functions/ajout-une-phrase/prompt.ts`, version `prompt-v2` (dates et quantités reprises telles quelles). Toute modification change la version, notée dans `agent_logs` et dans [`tests-ia.md`](tests-ia.md) (5 cas à rejouer).
- **Échec** : un nouvel essai si la réponse est mal formée, puis formulaire vide avec la phrase gardée en note privée.
- **Coût** : environ 0,01 $ par phrase avec Sonnet ; plafond de dépense fixé dans la console Anthropic ; coût de chaque appel dans `agent_logs`.
- **Conditions** : pas d'entraînement sur les données envoyées, suppression sous 30 jours.

### API Claude (Anthropic) — préparation de message (F4)

- **Appel** : uniquement depuis l'Edge Function `preparer-message`. L'application n'envoie que l'identifiant de la carte et du destinataire (et, pour une réécriture, le message actuel, la consigne et l'info ajoutée) : **la fonction lit elle-même la fiche avec les droits de l'utilisateur (RLS)**, c'est donc elle qui garantit ce qui part à l'IA.
- **Entrée** : l'offre de la carte (toutes les offres s'il n'y en a pas), l'entreprise (nom, ville, secteur, type, site), la fonction du contact, l'étape, les signaux, les 10 derniers échanges, les notes « À savoir » **non privées**, la prochaine action, le prénom du freelance pour signer. Jamais : notes privées, coordonnées, adresse, SIRET, nom des contacts.
- **Masquage** : les noms et coordonnées des contacts de la fiche sont remplacés par « [prénom] », « [nom] »… dans tout le texte envoyé (résumés, notes, message à réécrire) **et** dans la réponse. L'application remet le prénom à l'affichage.
- **Sortie** : JSON imposé `{ angle, message }`. Réécritures : plus court, plus chaleureux, plus formel, tutoyer / vouvoyer, info ajoutée (proposée ensuite en note « À savoir »).
- **Prompt** : `supabase/functions/preparer-message/prompt.ts`, version `message-v1` : aucun fait inventé, aucune formule commerciale toute faite, « [prénom] » à la place du nom.
- **Journal** : `agent_logs`, agent `preparation_message`, structure seule (mode, consigne, nombre d'échanges et de notes, longueurs), jamais le texte, sauf `LOGS_DETAILLES`.
- **Échec** : encart rouge « L'IA n'a pas pu préparer le message » + « Réessayer » ; le message reste modifiable à la main.

### API Recherche d'entreprises (État)

- **Adresse** : `recherche-entreprises.api.gouv.fr`, publique, sans clé, appelée depuis le navigateur.
- **Usage** : retrouver l'entreprise d'une phrase ou de la fiche, par nom limité à la ville, sinon aux départements de prospection, ou par SIRET. 3 résultats, jusqu'à 10 avec « Voir plus ».
- **Données gardées** : SIRET, raison sociale, adresse, secteur NAF 2025 (libellé tiré de `src/lib/naf/naf-2025.json`), tranche d'effectif, date de création, établissements, siège.
- **Commune** : l'API Découpage administratif (`geo.api.gouv.fr`) donne le code commune et le département d'une ville.
- **Échec** : message non bloquant, l'entreprise est enregistrée sans SIRET.

## 7. Déploiement

| Partie | Comment | Déclencheur |
| --- | --- | --- |
| **Front** | Vercel : preset Vite, `npm run build`, dossier `dist`. `vercel.json` renvoie toutes les routes vers `index.html` et ajoute les en-têtes de sécurité | **Automatique** à chaque push sur `main` |
| **Base** | `npx supabase db push` applique les nouvelles migrations, dans l'ordre et avec leur numéro | **Manuel** |
| **Edge Functions** | `npx supabase functions deploy ajout-une-phrase` et `npx supabase functions deploy preparer-message` | **Manuel**, après chaque changement de `supabase/functions/` |
| **Secrets** | `npx supabase secrets set NOM=valeur` ou Supabase › Edge Functions › Secrets | Manuel |
| **Domaine** | `ariane.elisebasty.fr` pointé vers Vercel ; même adresse dans Supabase › Authentication › URL Configuration | Une fois |

Ordre conseillé quand une fonctionnalité touche les trois : **migration**, puis **Edge Function**, puis **push** du front (le front ne doit pas appeler une fonction qui n'existe pas encore).

## 8. Lancer en local

```bash
npm install
cp .env.example .env.local      # remplir VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY
npm run dev                     # http://localhost:5173
```

- `http://localhost:5173` doit figurer dans les adresses de redirection de Supabase Auth.
- En développement, la barre latérale propose « Remplir avec les données de démo » (jeu fictif), et la page `/tests-ia` rejoue les 5 cas de test de l'IA.
- Avant un commit : `npm run build` (vérifie les types) et `npm run lint`.

## 9. Points de vigilance

1. **Pas de modification de la base à la main** : toute évolution passe par un nouveau fichier dans `supabase/migrations/`, puis `supabase gen types` si le schéma change (types de `src/types/supabase.ts`).
2. **Variables `VITE_` lues à la compilation** : changer une valeur dans Vercel n'a d'effet qu'après un redéploiement.
3. **Edge Function déployée à part** : un push ne la met pas à jour.
4. **Rien de secret dans une variable `VITE_`** : tout ce qui commence par `VITE_` est lisible dans le navigateur.
5. **Prompt versionné** : changer `prompt.ts` impose de changer `VERSION_PROMPT` et de rejouer les 5 cas de `tests-ia.md` avant de déployer.
6. **Score calculé dans l’app** (`src/lib/score.ts`) et enregistré sur la carte : `useRecalculScores` le recalcule dès qu’une offre, un critère, une entreprise ou une carte change. Une modification des règles elles-mêmes ne s’applique aux cartes existantes qu’à leur prochain recalcul.
7. **Inscription ouverte** et pas de limite d'appels par compte : le plafond de dépense Anthropic est la protection (voir l'audit de sécurité).
8. **Plan gratuit** : Supabase met en pause un projet inactif 7 jours ; le plan Hobby de Vercel est réservé à un usage non commercial.
9. **Compte démo** : à remettre à zéro à la main avant une démonstration (bouton en bas de la barre latérale, sur ce compte seulement).
