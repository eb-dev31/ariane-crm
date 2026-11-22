# PRD — Ariane, CRM de prospection pour freelances

_Projet fil rouge · MVP livrable en 6 semaines · Copie du PRD Notion (13 nov. 2026). Les écarts avec les maquettes sont listés dans `CLAUDE.md` › « Points à trancher »._

## 1. Vue d'ensemble

**Problème résolu** : les freelances du web et du design qui démarchent des TPE et PME prospectent de façon irrégulière. La prospection leur coûte trop d'effort (informations éparpillées, saisie fastidieuse, page blanche), alors ils la repoussent jusqu'à l'urgence, et perdent des opportunités faute de suivi.

**Utilisateurs cibles** : des freelances solo, experts dans leur métier mais pas dans la vente. Persona principale : Laure, product designer confirmée qui prospecte par à-coups et oublie ses relances. Personas secondaires : Nathalie, webdesigner qui rencontre ses clients sur le terrain, et Sofiane, développeur débutant sans réseau. Anti-persona : Thomas, consultant à l'aise en vente.

**Valeur apportée** : un CRM léger qui se tient à jour presque tout seul et dit, au rythme choisi, qui contacter, quoi écrire et quand relancer, en quelques minutes par séance. L'utilisateur garde toujours la main sur ce qui est envoyé.

**Écrans** : connexion, parcours de démarrage, tableau de bord, opportunités (kanban), fiche prospect, ajout rapide d'un prospect, paramètres (offre, client idéal, rythme).

**Données** : utilisateur (réglages : offre, critères du client idéal, rythme), entreprise, contacts (plusieurs par entreprise), opportunité, échange (rendez-vous, appels, mails, notes), action à faire.

## 2. Fonctionnalités principales

### F1 — Capturer un prospect et garder la mémoire des échanges (Must)

**Utilisateurs** : Laure et Nathalie en priorité, tous au quotidien.

**Ce que l'utilisateur fait** : depuis son téléphone ou son ordinateur, il tape ou dicte une phrase, par exemple « Rencontré Julie, gérante de la boulangerie X à Montauban, veut un site pour le printemps, rappeler mi-décembre ». L'outil propose une fiche pré-remplie : le contact, l'entreprise retrouvée dans les données officielles, une note de contexte et la prochaine action datée. Il vérifie, corrige si besoin, et valide. De la même façon, après chaque échange (rendez-vous sur place, appel, visio, mail), il dicte ce qui s'est dit : l'outil l'ajoute à l'historique, avec la date, la personne rencontrée et un résumé. Il peut ajouter plusieurs contacts par entreprise (gérant, comptable, chef de projet…) et noter librement ce qu'il veut retenir.

**Écrans** : bouton « Ajouter un prospect » sur le tableau de bord et les opportunités, écran de validation de la fiche proposée, fiche prospect avec historique en ligne de temps verticale (le plus récent en haut).

**Données** :
- Entreprise : nom, SIRET, adresse, secteur (code et libellé officiels), effectif, site web, notes libres.
- Contacts : prénom, nom, fonction, email, téléphone.
- Échange : type (rencontre, rendez-vous sur place, appel, visio, mail, note), date, contact concerné, résumé, phrase d'origine.
- Action à faire : type (premier contact, relance…), date prévue, statut.

**Règles** :
- Rien n'est enregistré sans validation de l'utilisateur.
- Si plusieurs entreprises correspondent au nom, l'outil en propose 2 ou 3 avec leur ville. Si aucune ne correspond, l'entreprise est enregistrée sans SIRET.
- Une information absente de la phrase reste vide : l'IA n'invente rien.
- Le secteur vient des données officielles, modifiable par l'utilisateur. L'IA s'en sert, avec la fonction du contact, pour adapter ses messages.
- Chaque échange est rattaché à un contact précis de l'entreprise.
- Sans date dans la phrase, la prochaine action est proposée selon le rythme choisi.
- Chaque utilisateur ne voit que ses propres prospects.

### F2 — Parcours de démarrage guidé (Must)

**Utilisateurs** : Sofiane en priorité, tout nouvel utilisateur.

**Ce que l'utilisateur fait** : à sa première connexion, il répond à 4 questions courtes, une par écran :
1. Son offre de services en une phrase (ex. « Je crée des sites vitrines pour les artisans et commerçants »), avec des exemples.
2. Son client idéal : 3 à 5 critères (type de client : TPE/PME, porteur de projet, agence ; secteur ; zone géographique ; besoin repéré, ex. site absent ou ancien).
3. Son rythme : chaque jour, ou une à deux fois par semaine avec les jours choisis.
4. Ses premiers prospects, ajoutés en une phrase (F1).

Il arrive ensuite sur son tableau de bord, avec une première action à faire.

**Données** : réglages (offre, rythme, jours, date de fin du parcours) ; critères du client idéal (critère, valeur attendue, importance), qui servent au score.

**Règles** :
- Le parcours s'affiche à la première connexion, ou tant qu'il n'est pas terminé.
- L'offre est obligatoire (l'IA s'en sert). Les autres étapes peuvent être passées et complétées dans Paramètres.
- Chaque étape propose des choix ou des exemples : jamais de champ vide.
- Modifier les critères recalcule le score de tous les prospects.
- Vocabulaire simple, sans jargon commercial.

### F3 — Opportunités et score (Must)

**Utilisateurs** : Sofiane (qui contacter en priorité), Laure (vue d'ensemble).

**Ce que l'utilisateur fait** : il voit ses prospects en colonnes selon leur avancement et fait glisser une carte quand la relation avance. Chaque carte affiche le nom, l'entreprise, la prochaine action et un score de correspondance avec son client idéal, avec la raison en quelques mots (« TPE · secteur visé · site absent »). Dans chaque colonne, les mieux notés sont en haut.

**Données** : opportunité (étape, offre visée, montant estimé facultatif, score, raison du score, date du dernier changement d'étape) ; entreprise (type, secteur, zone, effectif, site web) comparée aux critères.

**Règles** :
- Score calculé par règles : chaque critère rempli rapporte des points selon son importance. Recalculé quand la fiche ou les critères changent.
- Le score affiche toujours sa raison.
- Seul l'utilisateur change l'étape.
- Passage en Signé ou Pas pour cette fois : confirmation ; retour à une étape précédente toujours possible.
- Signé ou Pas pour cette fois : plus d'action à faire.
- Passage en Signé : célébration, une seule fois par opportunité.
- Seuls l'étape et le contact sont obligatoires.
- Site web saisi par l'utilisateur ou repéré dans sa phrase ; sinon « à vérifier ».
- Sur téléphone : liste par étape avec un menu pour changer d'étape.

### F4 — Messages et actions préparés par l'IA (Must)

**Utilisateurs** : Laure (relances sans oubli), Sofiane (fin de la page blanche), Nathalie (rappels après une rencontre).

**Ce que l'utilisateur fait** :
- Sur une fiche, « Préparer un message » : l'IA propose un angle d'approche en une phrase (pourquoi contacter maintenant) et un message court, adapté à l'offre, au secteur, à la fonction du contact et à l'historique. Réécriture sur un autre ton (plus court, plus chaleureux, plus formel, tutoiement / vouvoiement) ou avec une info ajoutée (« mentionne qu'on s'est vus au salon des artisans »). Il le modifie, l'envoie lui-même, puis le marque comme envoyé.
- À chaque séance, il retrouve ses actions préparées automatiquement (premier contact, relance, réponse, document promis), chacune avec le contexte du dernier échange et un brouillon. Il peut ajouter lui-même un prospect à ses actions du jour.
- Ses échanges par mail avec ses prospects sont ajoutés à l'historique avec un résumé de 2-3 lignes, corrigeable.

**Données** : action (type, date prévue, statut à faire / faite / reportée, origine automatique / manuelle, contexte, brouillon) ; message préparé (angle, texte, statut brouillon / envoyé) ; échange de type mail (date, contact, sens envoyé / reçu, résumé, lien vers le mail).

**Règles** :
- Aucun envoi automatique.
- Messages courts, vocabulaire simple, sans formules commerciales.
- Réécriture illimitée. Une info nouvelle → proposer de l'enregistrer dans les notes du prospect.
- 3 à 5 actions automatiques max par séance, classées par date puis score ; ajouts manuels illimités.
- L'IA s'appuie uniquement sur la fiche, l'historique, l'offre et le site du prospect s'il est renseigné. Elle n'invente aucun fait.
- Relance proposée après un délai sans réponse réglable (7 jours par défaut).
- Action faite → ajoutée à l'historique. Action reportable.
- Aucune action pour un prospect Signé ou Pas pour cette fois.
- Seuls les mails échangés avec des contacts déjà enregistrés sont récupérés.
- ⚠️ Lecture de Gmail par l'automatisation à confirmer. Plan B : l'historique repose sur les échanges saisis ; les résumés de mails passent après le MVP.

### F5 — Tableau de bord (Must)

**Ce que l'utilisateur fait** : en ouvrant l'outil, il voit ses actions de la séance avec leur brouillon, ses pistes en attente (prospects sans réponse, « rappelez-moi plus tard » avec leur date), sa progression de la semaine (jauge), et un bilan du mois en quatre chiffres (nouveaux prospects, contactés, en cours, signés). Il traite ses actions depuis cet écran et peut ajouter un prospect en une phrase sans en sortir.

**Règles** :
- Premier écran à chaque connexion.
- Progression = actions faites / actions prévues de la semaine (ajouts manuels compris), remise à zéro chaque lundi.
- Aucun pourcentage, taux de réponse ou de conversion.
- Bilan du mois : nombres simples, sans comparaison ni objectif chiffré.
- Pas de culpabilisation : semaine manquée → message neutre et encourageant, sans rouge.
- Pistes en attente : prospects Contacté → Proposition envoyée sans échange depuis le délai réglé, + actions reportées.
- Sans action prévue : proposer d'ajouter un prospect.
- Mise à jour à l'ouverture et à chaque action faite, pas de temps réel.

## 3. Parcours utilisateurs

**Premier démarrage (Sofiane, < 15 min)** : création de compte → offre en une phrase → 3 critères et rythme quotidien → dicte un premier prospect, valide la fiche → « Préparer un message », demande une version plus courte, l'envoie depuis sa messagerie et le marque envoyé → tableau de bord avec sa prochaine action datée.

**Séance de prospection (Laure, lundi, < 20 min)** : tableau de bord → 3 actions avec contexte et brouillon → ouvre le premier, ton plus chaleureux, l'envoie, marque faite (l'échange rejoint l'historique, la jauge avance) → traite la deuxième, reporte la troisième à jeudi → repère un prospect silencieux depuis 10 jours dans les pistes en attente et l'ajoute à ses actions du jour.

**De la rencontre à la signature (Nathalie)** : au salon, dicte deux phrases → choisit la bonne entreprise parmi 3 et valide → le lendemain, l'action de rappel apparaît avec ce qu'elles s'étaient dit → après un RDV téléphonique, dicte le compte rendu (en haut de l'historique) → fait avancer jusqu'à Signé, confirme, célébration.

## 4. Contraintes techniques

**Performance** : fiche proposée en moins de 30 s validation comprise ; génération / réécriture d'un message en quelques secondes avec indicateur de chargement ; tableau de bord rapide ; responsive dès la plus petite largeur de téléphone ; quelques centaines de prospects par utilisateur.

**RGPD et sécurité** : données de contacts professionnels (droit d'opposition à respecter) ; hébergement UE (Supabase Paris) ; RLS sur toutes les tables ; clés d'API uniquement côté serveur (Edge Functions) ; envoi minimal à l'IA, aucune donnée sensible ; accès Gmail limité aux contacts enregistrés et révocable ; supprimer un prospect supprime ses contacts, échanges et actions.

**Limites et coûts** : Supabase gratuit mis en pause après 7 jours peu actifs (l'automatisation quotidienne génère l'activité ; sinon reprise en un clic) ; Supabase et Vercel en plan gratuit ; plafond de dépense chez le fournisseur d'IA.

## 5. Hors périmètre V1

| Exclu | Pourquoi |
| --- | --- |
| Envoi automatique de messages | Les personas refusent qu'on écrive en leur nom. |
| Changement d'étape automatique | Un « Signé » détecté à tort déclencherait la célébration et supprimerait des actions. |
| Synchronisation LinkedIn | Risque juridique (CGU). |
| Import en masse (Excel, CSV, Gmail) | La saisie au fil de l'eau suffit ; l'import impose de gérer doublons et formats. |
| Photo de carte de visite | Lecture peu fiable ; la dictée couvre le besoin. |
| Bouton micro intégré | La dictée du clavier fait la même chose. |
| Recherche automatique du site / fiche Google | Risque d'homonyme ou d'adresse inventée. |
| Audit du site du prospect | API payantes, sans rapport avec l'objectif. |
| Suggestions selon l'actualité | Sources externes coûteuses ; le score par règles suffit. |
| Score calculé par l'IA | Le score par règles est explicable et suffisant. |
| Messages calés sur le ton de l'utilisateur | Complexité et questions de données ; la réécriture couvre l'essentiel. |
| Fiche de préparation de rendez-vous | La fiche et l'historique donnent déjà le contexte. |
| Statistiques et rapports | Le tableau de bord sert à agir, pas à analyser. |
| Badges et mini-quiz | La motivation passe par la progression et la célébration. |
| Notifications téléphone | Le récapitulatif à l'ouverture suffit. |
| Temps réel | Mise à jour à l'ouverture et à chaque action. |
| App mobile, hors connexion | Le responsive couvre l'usage. |
| Multi-utilisateurs, équipe, paiement | V1 testée par une seule utilisatrice. |
| Export CSV | Inutile avec une seule utilisatrice. |
| Synchronisation avec d'autres CRM | La cible en utilise peu. |
| Compte de démonstration | Sans valeur pendant le test. |

## 6. Critères d'acceptation

| Fonctionnalité | Critère |
| --- | --- |
| F1 | Je dicte une phrase avec un nom, une entreprise et une date : en moins de 30 s, la fiche est créée avec l'entreprise complétée et la prochaine action datée, toujours présente après rechargement. Je dicte ensuite un compte rendu : il apparaît en haut de l'historique avec date, contact et résumé. |
| F2 | Un nouvel utilisateur termine le parcours sans aide en moins de 10 min. Après déconnexion / reconnexion, offre, critères et rythme sont dans Paramètres. |
| F3 | Je déplace un prospect de À contacter à Contacté : l'étape est conservée après rechargement. Un prospect qui remplit plus de critères apparaît au-dessus d'un autre qui en remplit moins, avec la raison affichée. |
| F4 | Un prospect dont l'action est prévue aujourd'hui apparaît dans mes actions avec contexte et brouillon. Je modifie, j'envoie, je marque faite : elle quitte la liste et l'échange apparaît dans l'historique. |
| F5 | À l'ouverture, je vois mes actions, mes pistes en attente, ma progression et le bilan du mois. Une action marquée faite quitte la liste et la jauge avance sans recharger. |

**Test global de l'objectif SMART** : sur 2 semaines avec mes vrais prospects, 100 % des actions datées apparaissent au jour prévu, avec contexte et brouillon, et je traite 3 actions en moins de 20 minutes.
