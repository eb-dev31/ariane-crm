# Audit de sécurité du dépôt — Ariane

_Audit du 15 déc. 2026, sur le dépôt `ariane-crm` (branche `main`) et ses migrations. La base de production, les secrets et les réglages des tableaux de bord Supabase et Vercel n'ont pas été modifiés._

## Résumé

| Point vérifié | Résultat |
| --- | --- |
| Clés ou secrets dans le code et dans tout l'historique Git | ✅ Aucun |
| Fichiers `.env` ignorés par Git, jamais commités | ✅ Oui |
| RLS activée sur toutes les tables | ✅ 16 tables sur 16 |
| Stockage des documents | ✅ Bucket privé, un dossier par utilisateur |
| Fonctions de la base protégées | ✅ Oui (droits retirés à `anon`, contrôles dans les fonctions sensibles) |
| Edge Function | ✅ Connexion exigée, clé de l'IA côté serveur |
| Dépendances npm | ⚠️ 5 alertes (outils de développement) → **corrigées** |
| En-têtes de sécurité HTTP | ⚠️ Absents → **ajoutés** dans `vercel.json` |

## 1. Clés exposées

**Méthode.** Recherche dans les fichiers suivis et dans `git log --all -p` (tout l'historique, toutes les branches) des formes de clés connues : clé Anthropic (`sk-ant-…`), jetons JWT Supabase (`eyJhbGciOi…`), clés secrètes Supabase (`sb_secret_…`).

**Résultat : aucune clé trouvée.** Les seules mentions de `service_role` et `ANTHROPIC_API_KEY` sont des commentaires et la lecture des secrets dans l'Edge Function (`Deno.env.get(...)`).

- Le front n'utilise que `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` (clé publique, protégée par la RLS) et `VITE_SECTION_EXAMEN` (interrupteur, pas un secret).
- La clé de l'IA et la clé `service_role` ne vivent que dans les secrets de l'Edge Function.
- Aucune adresse `localhost` ni `.vercel.app` écrite en dur (vérifié le même jour).

## 2. Fichiers d'environnement

`.gitignore` exclut `.env`, `.env.local`, `.env.*.local` et `*.local`. Aucun fichier `.env` n'est suivi, et aucun n'apparaît dans l'historique (`git log --all --diff-filter=A -- '*.env*'` vide).

**Correction :** ajout de `.claude/settings.local.json` à `.gitignore`. Ce fichier contient les autorisations locales de l'assistant de code, propres au poste ; il n'avait jamais été commité, mais rien n'empêchait de le faire par erreur.

## 3. RLS (Row Level Security)

Toutes les tables du schéma `public` ont la RLS activée :

| Tables | Règle |
| --- | --- |
| `criteres`, `entreprises`, `contacts`, `postes`, `ne_plus_contacter`, `opportunites`, `echanges`, `actions`, `messages`, `notes_a_savoir`, `documents`, `suggestions`, `offres` | Lecture, ajout, modification et suppression seulement si `user_id = auth.uid()` (le `with check` empêche aussi d'écrire une ligne au nom d'un autre) |
| `profils` | Lecture et modification de sa propre ligne ; ni ajout (trigger à l'inscription) ni suppression (suppression du compte) |
| `administrateurs` | Chacun ne lit que sa propre ligne ; aucune écriture depuis l'application |
| `agent_logs` | Lecture réservée aux administrateurs ; aucune policy d'écriture : seules les Edge Functions (`service_role`) écrivent |

**Stockage :** le bucket `documents` est privé ; les 4 policies de `storage.objects` limitent chaque utilisateur au dossier `<son user_id>/`. Les fichiers s'ouvrent par un lien temporaire.

## 4. Fonctions de la base

| Fonction | Protection |
| --- | --- |
| `creer_profil` (trigger d'inscription) | `security definer` nécessaire pour créer le profil ; droit d'exécution retiré à tous les rôles, `search_path` vide |
| `reinitialiser_compte_demo` | `security definer`, mais refuse tout compte qui n'est pas marqué `est_demo` ; réservée aux comptes connectés |
| `est_administrateur`, `coulisses_*` | `security invoker` : la RLS s'applique ; les statistiques ne renvoient rien à un non-administrateur, même par un appel direct à l'API |
| `doublons_entreprise`, `doublons_contact`, `normaliser_*`, `noms_proches` | `security invoker` + filtre `user_id = auth.uid()` ; réservées aux comptes connectés |
| Fonctions de trigger (`maj_updated_at`, relance programmée, annulation…) | Non appelables par l'API (PostgREST n'expose pas les fonctions de trigger), `security invoker` |

Toutes les fonctions ont `set search_path = ''` (pas de détournement par un objet du même nom dans un autre schéma), et le droit d'exécution est retiré au rôle `anon` (visiteur non connecté).

## 5. Edge Function `ajout-une-phrase`

- Vérifie le jeton de connexion (`auth.getUser()`) : sans compte, réponse 401.
- Lit les offres **avec les droits de l'utilisateur** (RLS), pas avec `service_role`.
- `service_role` ne sert qu'à écrire une ligne dans `agent_logs`, sans la phrase ni le contenu de la fiche (sauf réglage de test `LOGS_DETAILLES`, désactivé).
- Phrase limitée en longueur ; modèle choisi uniquement dans une liste fermée (Sonnet ou Haiku).
- La phrase est encadrée de balises et le prompt dit qu'elle est une donnée, pas une consigne (protection contre l'injection de consignes, vérifiée par le cas de test 4).

## 6. Dépendances

`npm audit` signalait 5 alertes (1 critique, 4 modérées) dans `cross-spawn` et `minimatch`, utilisés par la CLI shadcn, un outil de développement. Elles n'étaient pas envoyées au navigateur.

**Correction :** `npm audit fix` (mises à jour mineures, sans changement de version majeure). Résultat : 0 vulnérabilité, le projet compile.

## 7. En-têtes HTTP

**Correction :** ajout dans `vercel.json` (actif au prochain déploiement) :

| En-tête | Effet |
| --- | --- |
| `X-Content-Type-Options: nosniff` | Le navigateur ne devine pas le type d'un fichier |
| `X-Frame-Options: DENY` | L'app ne peut pas être affichée dans le cadre d'un autre site (clickjacking) |
| `Referrer-Policy: strict-origin-when-cross-origin` | Les adresses internes (`/prospects/…`) ne sont pas transmises aux autres sites |
| `Permissions-Policy` | Caméra, micro et position désactivés (l'app ne s'en sert pas) |
| `Strict-Transport-Security` | Le navigateur n'utilise plus que HTTPS pour ce domaine |

## 8. Failles et limites assumées

| Point | Pourquoi c'est accepté | Ce qui limite le risque |
| --- | --- | --- |
| **Inscription ouverte** : tout compte créé peut appeler l'IA, sans limite par utilisateur | MVP de formation, une seule utilisatrice réelle ; une limite par compte demanderait un compteur et des règles de quota | Plafond de dépense dans la console Anthropic ; chaque appel est tracé dans `agent_logs` avec son coût |
| **CORS `*`** sur l'Edge Function | Permet le développement local et le site en ligne avec la même fonction | La connexion est exigée : un autre site ne peut rien faire sans le jeton de l'utilisateur |
| **Pas de Content-Security-Policy** | Une CSP mal réglée (polices Google, Supabase, Realtime) casserait l'app juste avant la soutenance | Aucun `innerHTML` ni `eval` dans le code ; React échappe tout le texte affiché |
| Une ligne peut **référencer l'identifiant d'une ligne d'un autre compte** (ex. `entreprise_id`) : les clés étrangères ne vérifient pas le propriétaire | Il faudrait deviner un UUID aléatoire, et la RLS empêche toujours de lire la ligne visée | Aucune donnée d'un autre compte n'est lisible ni modifiable |
| Un utilisateur peut cocher `est_demo` sur son propre profil | La seule conséquence est de pouvoir vider **ses propres** données avec la fonction de démo | La fonction n'efface que les lignes du compte connecté |
| La phrase dictée part chez Anthropic **avant** validation | Nécessaire pour proposer la fiche | Conditions de l'API : pas d'entraînement, suppression sous 30 jours ; rien n'est gardé dans nos journaux |

## 9. Hors du dépôt, à vérifier à la main

Ces réglages ne sont pas dans le code et n'ont pas été modifiés :

1. **Test RLS avec deux comptes** : se connecter avec un second compte et vérifier qu'aucune donnée du premier n'apparaît (fiches, documents, recherche), et que `/monitoring` affiche « Page introuvable ».
2. Supabase › Authentication : confirmation de l'email à l'inscription et protection contre les mots de passe divulgués (« Leaked password protection »), si le plan le permet.
3. Supabase › Advisors › Security : aucune alerte restante.
4. Console Anthropic : plafond de dépense mensuel bien fixé.
