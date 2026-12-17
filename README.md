# Ariane — CRM de prospection pour freelances

Ariane est un CRM léger qui dit aux freelances du web et du design, au rythme qu'ils choisissent, **qui contacter, quoi écrire et quand relancer**, sans jamais rien enregistrer ni envoyer sans leur validation.

## Accès

- **Application** : https://ariane.elisebasty.fr
- **Compte de démonstration** : `demo@example.com` (mot de passe transmis aux formateurs et au jury). Données entièrement fictives ; ce compte n'est pas administrateur et ne voit donc pas Monitoring.

## Stack

| Brique | Outil |
| --- | --- |
| Front | React 19 + TypeScript, Vite 8, React Router 7 |
| Interface | Tailwind CSS 4, shadcn/ui (Radix), icônes Phosphor |
| Base, connexion, back-end | Supabase, région Paris : Postgres, Auth, RLS, Storage, Edge Functions, Realtime |
| IA | API Claude (Anthropic, Sonnet), appelée uniquement depuis une Edge Function |
| Données entreprises | API Recherche d'entreprises (État), API Découpage administratif |
| Mise en ligne | Vercel, déploiement automatique depuis GitHub |

## Fonctionnalités principales

| | Fonctionnalité |
| --- | --- |
| F1 | **Ajouter un prospect en une phrase**, tapée ou dictée : l'IA propose la fiche (contact, entreprise retrouvée dans la base Sirene, échange, prochaine action, notes), à valider. Doublons détectés, même avec une faute de frappe. |
| F2 | **Parcours de démarrage** en 4 étapes : offres, client idéal, rythme, premiers prospects |
| F3 | **Opportunités en kanban** (6 étapes) et **score par règles** expliqué (adéquation au client idéal + signaux de potentiel) ; relance programmée à 6 mois ou 1 an |
| F4 | **Préparer un message** : l'IA propose un angle d'approche et un message court, réécrit à la demande (plus court, plus chaleureux, plus formel, tutoiement, info ajoutée). Rien n'est envoyé à votre place. |
| F5 | **Tableau de bord** : actions du jour, rendez-vous, pistes en attente, progression de la semaine |
| F6 | **Compte démo** rempli de données fictives |
| F8 | **Monitoring** (administratrice seulement) : suivi en temps réel et Design System |

Le détail est dans [`docs/prd.md`](docs/prd.md).

## Installation en local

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

## Variables d'environnement

Les variables du front sont listées, sans valeur, dans [`.env.example`](.env.example) : à copier en `.env.local` (jamais commité) et à reporter dans Vercel.

La clé de l'API Claude (`ANTHROPIC_API_KEY`) et la clé `service_role` ne vont jamais dans le front ni dans le dépôt : uniquement dans les secrets de l'Edge Function.

## Déploiement

- **Front (Vercel, automatique)** : chaque push sur la branche `main` déclenche un nouveau déploiement sur https://ariane.elisebasty.fr.
- **Supabase (manuel)** : le schéma est versionné dans [`supabase/migrations/`](supabase/migrations), source de vérité, jamais modifié à la main dans Supabase. Migrations et Edge Function se déploient avec la CLI :

```bash
npx supabase link --project-ref <identifiant-du-projet>
npx supabase db push                                 # applique les nouvelles migrations
npx supabase secrets set ANTHROPIC_API_KEY=<clé>     # secret de l'Edge Function (une fois)
npx supabase functions deploy ajout-une-phrase       # après chaque modification d'une fonction
npx supabase functions deploy preparer-message
```

## Historique par module

Les commits sont préfixés par module de la formation. Une étiquette Git marque le premier commit du projet (`M0`), puis le commit qui clôt chaque module (`M1` à `M5`) :

| Étiquette | Module | Fin du module |
| --- | --- | --- |
| `M0` | Setup initial : Vite, Tailwind, shadcn, thème, layout, routes | 22 nov. |
| `M1` | Cadrage : PRD, CLAUDE.md, socle du projet | 22 nov. |
| `M2` | Front : écrans, design system, accessibilité | 28 nov. |
| `M3` | Données et back : Supabase, migrations, RLS, API entreprises | 7 déc. |
| `M4` | IA et automatisation : Edge Function, prompt, tests | 9 déc. |
| `M5` | Dashboards et déploiement : Monitoring temps réel, compte démo | 15 déc. |

Les finitions faites après ces dates (audits, documentation) gardent le préfixe de leur module.

## Documentation

- [Documentation technique](docs/documentation-technique.md) : architecture, données et RLS, intégrations, déploiement, points de vigilance
- [PRD](docs/prd.md) : fonctionnalités, règles, critères d'acceptation
- [Décisions techniques](docs/decisions-techniques.md) : chaque choix et sa justification
- [Tests de l'IA](docs/tests-ia.md) : les 5 cas de test et leurs résultats
- [Audit de sécurité](docs/audit-securite.md) et [audit d'accessibilité](docs/audit-accessibilite.md)

## Auteur

Elise Basty — projet fil rouge de la formation product builder (MVP en 6 semaines). GitHub : [eb-dev31](https://github.com/eb-dev31).
