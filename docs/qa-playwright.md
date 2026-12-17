# QA de bout en bout (Playwright) — production

_Volet public relevé le 16 décembre 2026 (version en ligne : commit `c28b2ce`) ; volets connecté et téléphone le 17 décembre 2026 (commit `b69dd89`), sur https://ariane.elisebasty.fr._

Les tests sont dans [`e2e/`](../e2e) et se lancent avec `npm run test:e2e` (configuration : [`playwright.config.ts`](../playwright.config.ts)). Ils visent la production par défaut, ou le serveur local avec `E2E_BASE_URL=http://localhost:5173`.

## Comment c'est organisé

| Volet | Fichier | Compte | Écrit dans la base ? |
| --- | --- | --- | --- |
| Public | `e2e/public.spec.ts` | aucun | non |
| Connecté (ordinateur) | `e2e/connecte.spec.ts` | compte démo | non, sauf le dernier test, désactivé par défaut (`E2E_ECRITURES=true`) |
| Téléphone (Pixel 7) | `e2e/telephone.spec.ts` | compte démo | non |

Chaque test relève les **erreurs console**, les **exceptions JavaScript** et les **requêtes en échec** (codes 4xx et 5xx, adresse sans paramètres) : un parcours n'est réussi que si les trois listes sont vides.

Identifiants du volet connecté : `E2E_EMAIL` et `E2E_PASSWORD`, dans un fichier `.env.e2e` à la racine (ignoré par Git, comme la session enregistrée dans `e2e/resultats/`). Ils ne sont écrits nulle part ailleurs. Sans ce fichier, le volet connecté est sauté.

## Résultats

### Volet public : 7 sur 7 réussis

| Test | Résultat |
| --- | --- |
| La page de connexion se charge (titre, champs), **aucune erreur console** ni exception | ✅ |
| Champs vides, puis email seul : « Indiquez votre email et votre mot de passe. », champ marqué invalide, **aucune requête envoyée** | ✅ |
| Mauvais identifiants avec **double clic** sur « Se connecter » : message compréhensible, **une seule tentative** envoyée | ✅ |
| Pages protégées sans session (tableau de bord, opportunités, paramètres, monitoring) : retour à la connexion | ✅ |
| Rechargement sur une route profonde (`/prospects/…`) : réponse 200, pas de 404 Vercel | ✅ |
| En-têtes de sécurité présents (nosniff, X-Frame-Options, HSTS, Referrer-Policy) | ✅ |
| Connexion au clavier seul (Tab, Tab, Entrée) | ✅ |

### Volet connecté et téléphone : 12 sur 12 réussis, trois fois de suite

Joués avec le compte démo (identifiants lus dans `.env.e2e`), puis rejoués trois fois de suite (`--repeat-each=3`) : 34 passages réussis sur 34. Le test qui écrit en base (double clic sur « Valider ») n'a pas été joué.

| Test | Ce qu'il vérifie |
| --- | --- |
| Tableau de bord | Chargé et rempli (À faire aujourd'hui, Prochains rendez-vous, Ma progression), sans erreur |
| Navigation | Chaque entrée du menu ouvre sa page, sans erreur |
| Compte démo | Pas d'entrée Monitoring ; `/monitoring` affiche « Page introuvable » |
| Adresses inconnues | « Page introuvable », « Prospect introuvable » pour une fiche inexistante |
| Kanban | Les 6 étapes ; ouverture d'une fiche ; **retour arrière** puis **avant** du navigateur |
| Fiche | **Rechargement** de la page ; panneau « Préparer un message » ouvert puis fermé avec Échap |
| Ajout (barre du haut) | Phrase **vide** puis **espaces seuls** refusées, **sans appel à l'IA** ; Échap ferme ; raccourci N |
| Ajout (tableau de bord) | **Double clic** sur « Ajouter » : **une seule** analyse par l'IA ; « Annuler » n'écrit rien en base et garde la phrase dans le champ (1 appel à l'IA, environ 1 centime) |
| Double clic sur « Valider » | Une seule fiche créée (**écrit en base** : seulement avec `E2E_ECRITURES=true`) |
| Téléphone | Tableau de bord, Opportunités, Paramètres : **aucun défilement horizontal**, barre de navigation du bas visible, sans erreur |

## Erreurs console relevées

Aucune, ni sur les pages publiques ni sur les pages connectées (ordinateur et téléphone).

## Corrigé pendant cette série

- **« Supprimer le contact » d'un porteur de projet** (carte sans entreprise) : l'application vidait le contact de la carte, ce que la base refuse (une carte doit garder une entreprise ou un contact). La suppression échouait avec une erreur de la base. Maintenant, la carte garde le lien vers le contact, devenu anonyme. Corrigé dans le commit de la pseudonymisation à 3 ans, qui applique la même règle.

- **Test du double clic sur « Ajouter »** (erreur du test, pas de l'application) : il comptait comme écritures en base les deux appels de détection de doublons (`/rest/v1/rpc/doublons_entreprise` et `doublons_contact`), qui passent par une requête POST mais ne font que lire. Ces appels sont maintenant exclus du comptage.
- **Premier passage du test « Tableau de bord »** : page blanche pendant plus de 10 secondes. Le test a tourné juste après un push, pendant que Vercel mettait en ligne la nouvelle version ; il est passé les trois fois suivantes. Échec ponctuel, non reproduit.

Rien de bloquant n'a été trouvé.

## À faire

1. Pour rejouer la série : `npm run test:e2e` (le fichier `.env.e2e` est en place, jamais commité).
2. Pour le test qui écrit en base (double clic sur « Valider »), ajoutez `E2E_ECRITURES=true`, puis supprimez la fiche « Menuiserie QA Doublon », ou remettez la démo à zéro avec « Remplir avec les données de démo ».
