# Ariane — CRM de prospection pour freelances

Ariane est un CRM léger pour les freelances du web et du design qui démarchent des TPE et PME. Il se tient à jour presque tout seul et dit, au rythme choisi, **qui contacter, quoi écrire et quand relancer**, en quelques minutes par séance. L'utilisateur garde toujours la main : rien n'est enregistré sans validation, rien n'est envoyé à sa place.

- **Application en ligne** : https://ariane.elisebasty.fr
- **Compte de démonstration** : identifiants transmis aux formateurs et au jury (données entièrement fictives)
- Projet fil rouge d'une formation product builder (MVP en 6 semaines)

## Fonctionnalités

| | Fonctionnalité |
| --- | --- |
| F1 | **Ajouter un prospect en une phrase**, tapée ou dictée : l'IA propose la fiche (contact, entreprise retrouvée dans la base Sirene, échange, prochaine action, notes), à valider. Doublons détectés, même avec une faute de frappe. |
| F2 | **Parcours de démarrage** en 4 étapes : offres, client idéal, rythme, premiers prospects |
| F3 | **Opportunités en kanban** (6 étapes) et **score par règles** expliqué (adéquation au client idéal + signaux de potentiel) ; relance programmée à 6 mois ou 1 an |
| F5 | **Tableau de bord** : actions du jour, rendez-vous, pistes en attente, progression de la semaine |
| F6 | **Compte démo** rempli de données fictives |
| F8 | **Monitoring** (administratrice seulement) : suivi en temps réel et Design System |

Le détail est dans [`docs/prd.md`](docs/prd.md).

## Stack

| Brique | Outil |
| --- | --- |
| Front | React 19 + TypeScript, Vite 8, React Router 7 |
| Interface | Tailwind CSS 4, shadcn/ui (Radix), icônes Phosphor |
| Base, connexion, back-end | Supabase, région Paris : Postgres, Auth, RLS, Storage, Edge Functions, Realtime |
| IA | API Claude (Anthropic), appelée uniquement depuis une Edge Function |
| Données entreprises | API Recherche d'entreprises (État), API Découpage administratif |
| Mise en ligne | Vercel, déploiement automatique depuis GitHub |

## Lancer le projet en local

Prérequis : Node.js 22 ou plus, un projet Supabase.

```bash
npm install
cp .env.example .env.local   # puis remplir les valeurs (Supabase › Project Settings › API)
npm run dev                  # http://localhost:5173
```

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` | Vérification des types puis compilation dans `dist/` |
| `npm run lint` | Analyse du code (oxlint) |
| `npm run preview` | Aperçu de la version compilée |

### Base de données et Edge Function

Le schéma est versionné dans [`supabase/migrations/`](supabase/migrations) : c'est la source de vérité, jamais modifiée à la main dans Supabase.

```bash
npx supabase link --project-ref <identifiant-du-projet>
npx supabase db push                                 # applique les migrations
npx supabase secrets set ANTHROPIC_API_KEY=<clé>     # secret de l'Edge Function
npx supabase functions deploy ajout-une-phrase
```

## Variables d'environnement

| Variable | Où | Rôle |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | `.env.local`, Vercel | Adresse du projet Supabase |
| `VITE_SUPABASE_ANON_KEY` | `.env.local`, Vercel | Clé publique, protégée par la RLS |
| `VITE_SECTION_EXAMEN` | `.env.local`, Vercel | `true` pour afficher Monitoring aux administrateurs |
| `ANTHROPIC_API_KEY` | Secrets de l'Edge Function **uniquement** | Clé de l'API Claude |

Aucune clé secrète dans le front ni dans le dépôt : voir [`.env.example`](.env.example).

## Organisation du code

```
src/
  pages/          un fichier par écran
  components/     par groupe : layout, commun, opportunites, fiche-prospect, tableau-de-bord, parametres, monitoring, ui (shadcn)
  hooks/          accès aux données
  lib/            score, critères, dates, couleurs…
  types/          types des tables
supabase/
  migrations/     schéma SQL, RLS, triggers
  functions/      Edge Function ajout-une-phrase (IA)
docs/             PRD, décisions, audits, documentation technique
```

## Documentation

- [Documentation technique](docs/documentation-technique.md) : architecture, données, intégrations, déploiement
- [PRD](docs/prd.md) : fonctionnalités, règles, critères d'acceptation
- [Décisions techniques](docs/decisions-techniques.md) : chaque choix et sa justification
- [Tests de l'IA](docs/tests-ia.md) : les 5 cas de test et leurs résultats
- [Audit de sécurité](docs/audit-securite.md) et [audit d'accessibilité](docs/audit-accessibilite.md)

## Historique et modules

Les commits sont préfixés par module de la formation, et une étiquette Git marque la fin de chacun :

| Module | Contenu |
| --- | --- |
| M1 | Cadrage : PRD, CLAUDE.md, décisions |
| M2 | Front : écrans, design system, accessibilité |
| M3 | Données et back : Supabase, migrations, RLS |
| M4 | IA et automatisation : Edge Function, prompt, relance programmée |
| M5 | Dashboards, sécurité et déploiement |

## Sécurité et RGPD

Données hébergées dans l'Union européenne (Supabase Paris), RLS sur toutes les tables, clés uniquement côté serveur, notes privées et coordonnées jamais envoyées à l'IA, liste « ne plus contacter » respectée à l'ajout. Détail dans [`docs/audit-securite.md`](docs/audit-securite.md).
