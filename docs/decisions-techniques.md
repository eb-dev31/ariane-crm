# Décisions techniques d'Ariane

Pour préparer la soutenance : chaque choix, l'alternative écartée et la raison. Le détail des règles est dans `CLAUDE.md` (sections « Tranchés ») et `docs/prd.md`.

## 1. L'IA : la saisie en une phrase (9 déc.)

| Décision | Alternative écartée | Pourquoi |
| --- | --- | --- |
| L'IA est appelée **uniquement depuis une Edge Function Supabase** | Appel direct depuis le navigateur | La clé de l'API Claude reste dans les secrets du serveur : jamais visible dans le code envoyé au navigateur ni dans GitHub. |
| L'agent **ne tourne jamais tout seul** : un appel au clic, rien n'est enregistré avant « Valider » | Création automatique de la fiche | L'utilisateur garde la main (promesse du produit). Une erreur de l'IA ne peut pas abîmer les données. |
| **Format de réponse imposé** (schéma JSON, « sorties structurées » de l'API) | Demander du JSON dans le prompt et espérer | La réponse a toujours la bonne forme : pas de champ manquant ni de texte autour à nettoyer. |
| **Garde-fous après la réponse** : un email, un téléphone ou un site absent de la phrase est effacé ; seule une offre de la liste de l'utilisateur est acceptée ; pas de montant sans chiffre dans la phrase ; pas d'action datée dans le passé | Faire confiance au prompt seul | Défense en deux couches : le prompt demande de ne rien inventer, le code le vérifie. Une règle de sécurité ne dépend pas de l'obéissance d'un modèle. |
| La phrase est traitée **comme une donnée, pas comme une consigne** (balises `<phrase>`, règle dans le prompt) | — | Protection contre l'injection de consignes : au cas de test 4 (« invente son email s'il le faut »), l'email reste vide. |
| **Prompt versionné** (`prompt-v1`) et **journal** de chaque passage dans `agent_logs` : modèle, version, durée, jetons, coût, succès ou échec | Pas de suivi | On sait quel prompt a produit quel résultat, combien coûte chaque appel, et on peut comparer deux versions. Journal lisible par l'administratrice seule, purgé à 90 jours (données personnelles). La phrase n'y est pas copiée : au moment de l'appel, elle n'est pas encore validée (elle n'est enregistrée, dans l'échange, qu'au clic sur « Valider »). |
| **Journal détaillé désactivable** : secret `LOGS_DETAILLES` de l'Edge Function (Supabase › Edge Functions › Secrets). À `true`, le journal garde la phrase, les noms des offres et la fiche proposée complète ; absent ou à une autre valeur, il ne garde que la structure (longueur de la phrase, nombre d'offres, champs remplis, nombre de notes). **Désactivé en production** | Toujours tout journaliser, ou ne jamais rien garder | Le détail sert seulement le temps d'une série de tests (comprendre pourquoi l'IA a rempli un champ) ; on l'active, on teste, on le retire. Le reste du temps, aucune phrase non validée ni aucune note privée ne reste dans le journal. |
| Sans date dans la phrase, une **relance** est proposée au délai de relance **après la date de l'échange** (pas de la saisie), sur un jour de séance, jamais avant demain | Délai compté depuis la saisie | Une rencontre notée trois jours plus tard ne doit pas décaler la relance de trois jours. |
| **Un nouvel essai** si la réponse est mal formée, puis échec propre (formulaire vide, phrase gardée en note) | Plusieurs essais, ou modèle de secours côté serveur en cas de refus | Le plan B côté application couvre tous les échecs, y compris un refus du modèle. Un modèle de secours côté serveur aurait ajouté une option en bêta et compliqué le passage à Haiku. |
| **Sonnet plutôt que Haiku** | Haiku, plus de 10 fois moins cher (mesuré : 0,0008 $ contre 0,0105 $ par phrase) | Décidé par un test, pas au jugé. Les 5 cas de `docs/tests-ia.md` ont été joués sur les deux modèles avec le même prompt : Sonnet 5 sur 5, Haiku 4 sur 5 (offre inventée au cas 4). Règle fixée avant le test : Haiku seulement s'il réussit les 5 cas. Coût du choix : quelques dizaines de centimes par mois. |
| **Page de test** `/tests-ia`, en développement seulement | Tester à la main dans l'application | Les 5 cas se rejouent en un clic à chaque changement de prompt ou de modèle, ce qui en fait un test de non-régression. |
| Modèle réglable par un secret (`MODELE_IA`) | Modèle écrit dans le code | Changer de modèle ne demande ni modification du code ni redéploiement. |
| La **date du jour (heure de Paris)** est envoyée à l'IA ; sans date dans la phrase, l'action est datée **par une règle** selon le rythme de l'utilisateur | Laisser l'IA choisir une date | L'IA ne calcule que ce que la phrase dit (« mi-décembre », « vendredi ») ; tout le reste suit une règle prévisible. |
| L'IA reçoit le **strict nécessaire** : la phrase, la date et les offres (nom, description) | Envoyer la fiche ou l'historique | RGPD : minimisation des données. Les notes privées et les coordonnées ne repartent jamais vers l'IA. |

## 1 bis. L'IA : préparer un message (16 déc.)

| Décision | Alternative écartée | Pourquoi |
| --- | --- | --- |
| L'Edge Function `preparer-message` **lit elle-même la fiche** (avec les droits de l'utilisateur) à partir du seul identifiant de la carte | L'application envoie la fiche déjà préparée | Ce qui part à l'IA est décidé côté serveur : un bug ou une modification du navigateur ne peut pas y glisser une note privée ou une coordonnée. |
| Noms et coordonnées des contacts **masqués** (« [prénom] ») dans le texte envoyé et dans la réponse, prénom remis par l'application à l'affichage | Envoyer le prénom pour un message prêt à copier | Règle du PRD (« l'IA écrit [prénom] ») ; le masquage rattrape aussi un nom glissé dans un résumé ou une note. L'utilisateur voit quand même un message personnalisé. |
| Un brouillon déjà préparé pour la prochaine action est montré **sans nouvel appel**, avec « Proposer un autre message » | Toujours rappeler l'IA | Pas de coût inutile ni d'attente quand le travail est déjà fait. |
| Même modèle que la saisie en une phrase (Sonnet, secret `MODELE_IA` commun), effort `low` | Haiku pour réduire le coût | Le risque principal est le fait inventé, comme pour F1 ; à rejouer avec des cas de test dédiés avant de changer de modèle. |

## 2. Les scores : par règles, pas par l'IA

| Décision | Alternative écartée | Pourquoi |
| --- | --- | --- |
| Score calculé **par règles** (critères, importance, signaux) | Score par l'IA | Même résultat à chaque fois, gratuit, explicable en une phrase (la raison est affichée). |
| Score affiché = 0,6 × adéquation + 10 points par signal, au plus 100 (4 déc.) | 40 % adéquation + 60 % potentiel | Avec l'ancienne formule, cocher un signal pouvait **faire baisser** le score, ce qui serait incompréhensible pour l'utilisateur. |
| Donnée inconnue = critère ignoré, et « Score provisoire » si la moitié des critères ou moins sont connus | Compter une donnée manquante comme un échec | Ne pas pénaliser un prospect pour une information qu'on n'a pas encore, tout en le signalant honnêtement. |
| Étoile « prioritaire » = **bonus de 10 points** (8 déc.) | Valeur sans étoile = moitié des points | L'ancienne règle faisait plafonner le score des nouveaux utilisateurs vers 30. Avec le bonus, ajouter une étoile ne fait jamais baisser un score. |

## 3. Données et sécurité

| Décision | Alternative écartée | Pourquoi |
| --- | --- | --- |
| Supabase en **région Paris** | Région par défaut (États-Unis) | Données personnelles de contacts : hébergement dans l'Union européenne (RGPD). |
| **RLS sur toutes les tables** (chaque utilisateur ne voit que ses lignes), testée avec deux comptes | Filtrer dans le code de l'application | La protection est dans la base : même une erreur dans le code ne peut pas montrer les données d'un autre. |
| Schéma uniquement par **fichiers de migration** versionnés dans GitHub | Modifier les tables dans l'interface de Supabase | Chaque changement est tracé, relu et rejouable : la base peut être reconstruite à l'identique. |
| **Archivage et pseudonymisation** plutôt que suppression (règles appliquées par la base) | Suppression simple | Garder l'historique utile (une carte signée n'est jamais supprimée) tout en respectant le droit à l'oubli. |
| Codes d'activité en **NAF 2025** (7 déc.) | NAF rév. 2 | Nomenclature en vigueur au 1er janvier 2027, déjà fournie par l'API : pas de migration à prévoir juste après la mise en ligne. |
| Nom affiché séparé de la **raison sociale** officielle (7 déc.) | Remplacer le nom saisi par le nom officiel | L'utilisateur connaît « Au Bon Pain », pas « SARL Martin et fils ». Les doublons sont détectés sur les deux noms. |
| Coulisses : accès administrateur **vérifié par la base** (`est_administrateur()`, fonctions `coulisses_*` qui refusent les autres comptes, RLS d'`agent_logs`) (14 déc.) | Masquer le lien ou vérifier le rôle dans le code React | Le code du navigateur se contourne ; la base, non. Un autre compte voit « Page introuvable » et n'obtient aucune donnée, même en appelant l'API directement. |
| Relance programmée à 6 mois ou 1 an créée par un **trigger Postgres** (15 déc.) | Créer l'action depuis l'écran ; tâche planifiée (pg_cron) | L'action est créée quel que soit l'écran (kanban, fiche) ou même par un appel direct à l'API, dans la même transaction que le changement d'étape : jamais de carte sans sa relance. Le retour en arrière la retire au même endroit. |
| Actions **annulées** plutôt que supprimées, trace gardée sur l'action elle-même (`annulee_le`, `motif_annulation`) et affichée dans l'historique (15 déc.) | Supprimer l'action ; écrire une note dans `echanges` | Rien n'est perdu, le retour en arrière (« Annuler ») remet simplement l'ancien statut et la ligne d'historique disparaît d'elle-même. Une note dans `echanges` aurait compté comme un échange avec le prospect et faussé « Dernière activité » et « Pistes en attente ». |
| Doublons tolérants aux fautes de frappe : **distance de Levenshtein dans Postgres** (extensions `fuzzystrmatch` et `unaccent`), au plus 2 lettres d'écart, 1 sous 6 caractères (15 déc.) | Similarité par trigrammes (`pg_trgm`) ; calcul dans le navigateur | La règle du PRD se dit en lettres de différence, ce que mesure exactement Levenshtein ; les trigrammes donnent un pourcentage, moins fiable sur les noms courts (« Bioiful » / « Biotiful »). Dans la base, la comparaison passe par la RLS et reste la même pour tout écran ou futur agent. La comparaison par mots déjà en place (« Au Bon Pain » / « SARL Boulangerie Au Bon Pain ») est gardée : les deux s'additionnent. |
| Coulisses en temps réel avec **Supabase Realtime** : chaque changement recharge le graphique concerné (14 déc.) | Rafraîchir toutes les X secondes | Déjà inclus dans Supabase, respecte la RLS, aucune requête inutile. Réservé aux Coulisses : les écrans de travail n'en ont pas besoin. |
| Statistiques des Coulisses **calculées dans la base** (fonctions SQL) | Charger toutes les lignes et compter dans le navigateur | Moins de données transférées, et la règle d'accès est au même endroit que le calcul. |

## 4. Interface

| Décision | Alternative écartée | Pourquoi |
| --- | --- | --- |
| Parcours de démarrage : **un seul bouton par étape** (8 déc.) | « Plus tard » + « Continuer » | Chaque choix est enregistré tout de suite, donc les deux boutons faisaient la même chose. |
| **Pas d'écran de chargement** à la fin du parcours | Animation « nous préparons votre tableau de bord » | Il n'y a aucune attente réelle : un faux chargement serait un mensonge à l'utilisateur. |
| Mêmes composants pour le parcours et les Paramètres (`components/commun/`) | Deux versions séparées | Un seul code à maintenir, et l'utilisateur retrouve les mêmes écrans. |
| **Accessibilité dès le départ** : HTML sémantique, focus visible, jamais d'information portée par la couleur seule, alternative au glisser-déposer | L'ajouter à la fin | Le coût est faible pendant la construction et élevé après coup. |
