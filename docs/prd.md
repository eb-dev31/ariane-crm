# PRD — Ariane, CRM de prospection pour freelances

_Projet fil rouge · MVP livrable en 6 semaines · Copie du PRD Notion relevée le 4 déc. 2026 (le PRD Notion reste la version de référence). Les écarts tranchés sont listés dans `CLAUDE.md` › « Écarts entre PRD et maquettes »._

## 1. Vue d'ensemble

**Problème résolu** : les freelances du web et du design qui démarchent des TPE et PME prospectent de façon irrégulière. La prospection leur coûte trop d'effort (informations éparpillées, saisie fastidieuse, page blanche), alors ils la repoussent jusqu'à l'urgence, et perdent des opportunités faute de suivi.

**Utilisateurs cibles** : des freelances solo, experts dans leur métier mais pas dans la vente. Persona principale : Laure, product designer confirmée qui prospecte par à-coups et oublie ses relances. Personas secondaires : Nathalie, webdesigner qui rencontre ses clients sur le terrain, et Sofiane, développeur débutant sans réseau. Anti-persona : Thomas, consultant à l'aise en vente, pour qui l'outil n'est pas fait.

**Valeur apportée** : un CRM léger qui se tient à jour presque tout seul et dit, au rythme choisi, qui contacter, quoi écrire et quand relancer, en quelques minutes par séance. L'utilisateur garde toujours la main sur ce qui est envoyé.

**Écrans** : connexion, parcours de démarrage, tableau de bord « Ma prospection de la semaine », pipeline (Opportunités), fiche prospect, ajout rapide d'un prospect, suggestions de prospects, Prospects (liste simple), Rendez-vous (version minimale), réglages (offre, client idéal, rythme), aide.

**Données** : utilisateur (avec ses réglages : offre, critères du client idéal, rythme), entreprise, contact, poste (lien daté entre un contact et une entreprise), opportunité, échange (rencontres, rendez-vous, appels, mails, notes), action à faire, message préparé, note « À savoir », document, suggestion de prospect, liste « ne plus contacter ».

**Relations** :

- Une **opportunité** (une carte du pipeline) = un projet, ou un lot de projets demandés ensemble, à un instant T. Elle a sa propre étape, sa signature et sa célébration.
- Une opportunité est rattachée à une entreprise **ou** directement à un contact (porteur de projet sans entreprise).
- Une entreprise peut avoir plusieurs contacts et plusieurs opportunités au fil du temps.
- Un contact est une personne unique. Il peut avoir **un poste actif au plus** et plusieurs postes passés (entreprise, fonction, dates de début et de fin). Quand il change d'entreprise, son ancien poste passe en « a quitté l'entreprise » et un nouveau est créé : ses deals passés restent visibles sur sa fiche.
- La **fiche prospect** (qui) et la **carte** (quoi faire) sont distinctes. Une fiche peut exister sans carte : c'est un contact gardé en mémoire, sans rien de prévu. Dès que l'utilisateur veut contacter ou relancer quelqu'un, une carte existe, au minimum en « À contacter ». À la saisie en une phrase, la fiche, la carte et la prochaine action sont proposées ensemble et validées en une fois.
- Un **échange** est rattaché au moins à une personne ou à une entreprise ; la carte est facultative. Une rencontre sans projet en cours se note donc dans l'historique de la fiche ; une demande reçue d'une entreprise dont on ne connaît pas encore l'interlocuteur se rattache à l'entreprise.

---

## 2. Fonctionnalités principales

### Fonctionnalité 1 : capturer un prospect et garder la mémoire des échanges

**Utilisateurs concernés** : Laure et Nathalie en priorité, tous les utilisateurs au quotidien.

**Ce que l'utilisateur fait** : depuis son téléphone ou son ordinateur, il tape ou dicte une phrase, par exemple « Rencontré Julie, gérante de la boulangerie X à Montauban, veut un site pour le printemps, rappeler mi-décembre ». L'outil lui propose une fiche pré-remplie : le contact, l'entreprise retrouvée dans les données officielles, une note de contexte et la prochaine action datée. Il vérifie, corrige si besoin, et valide. De la même façon, après chaque échange (rendez-vous sur place, appel, visio, mail), il dicte ce qui s'est dit : l'outil l'ajoute à l'historique du prospect, avec la date, la personne rencontrée et un résumé. Il peut ajouter plusieurs contacts par entreprise (gérant, comptable, chef de projet…) et noter librement ce qu'il veut retenir.

**Écrans concernés** : un bouton « Ajouter un prospect » accessible depuis le tableau de bord et le pipeline, l'écran de validation de la fiche proposée, puis la fiche prospect, avec son historique affiché en ligne de temps verticale (le plus récent en haut), et le panneau « Parcours » d'un contact (Should).

**Données manipulées** :

- Entreprise : nom, SIRET, adresse, ville, département, secteur d'activité (code et libellé officiels), effectif, type de cible, site web et son statut, auto-complétée ou non.
- Contacts : prénom, nom, email, téléphone, LinkedIn.
- Notes « À savoir » : texte, rattaché à un contact ou une entreprise, partagé avec l'IA ou privé.
- Postes : contact, entreprise, fonction (gérant, comptable, chef de projet…), date de début, date de fin, statut (actif, a quitté l'entreprise).
- Échange : type (rencontre, rendez-vous sur place, appel, visio, mail, note), date, durée, contact et/ou entreprise concernés, carte liée (facultative), résumé, phrase d'origine. Un rendez-vous prévu est un échange daté dans le futur.
- Action à faire : type (premier contact, relance…), date prévue, statut.

**Règles** :

- Rien n'est enregistré sans validation de l'utilisateur.
- Si plusieurs entreprises correspondent au nom, l'outil en propose 2 ou 3 avec leur ville. Si aucune ne correspond, l'entreprise est enregistrée sans SIRET.
- Une information absente de la phrase reste vide : l'IA n'invente rien.
- Pour la carte, l'IA propose aussi : l'offre concernée, choisie uniquement parmi les offres de l'utilisateur (vide si aucune ne correspond) ; le montant estimé, seulement s'il est chiffré dans la phrase ; le type de cible (agence, TPE/PME, porteur de projet…), seulement s'il est dit explicitement, sinon il vient des données officielles ou reste vide. Tout reste modifiable à la validation.
- Le secteur d'activité vient des données officielles de l'entreprise, modifiable par l'utilisateur. L'IA s'en sert, avec la fonction du contact, pour adapter ses messages.
- Chaque échange est rattaché à un contact précis quand il est connu, sinon à l'entreprise.
- Sans date dans la phrase, la prochaine action est proposée selon le rythme choisi par l'utilisateur.
- Chaque utilisateur ne voit que ses propres prospects.
- **Doublons** : à l'ajout, l'outil compare le SIRET, le nom de l'entreprise, l'email et le nom + prénom. Les noms sont comparés sans tenir compte des majuscules, des accents, de la ponctuation, ni d'une faute de frappe de 1 ou 2 lettres (« Bioiful Pain » retrouve « Biotiful Pain »). S'il trouve une correspondance, il affiche « Doublon possible » avec « Voir la fiche » puis « Ajouter à cette fiche ».
- **Ne plus contacter** : si le contact est dans cette liste, une alerte bloquante s'affiche. Seul l'utilisateur peut la lever, et le déblocage est tracé (date, canal, contexte, par exemple « me rappelle par téléphone pour un nouveau projet »).
- Un nouveau contact dans une entreprise où une autre personne a refusé n'est pas bloqué : une alerte informative le signale.
- **Notes « À savoir »** : sur un contact ou une entreprise, chaque note est soit partagée avec l'IA (pour adapter les messages), soit privée (jamais envoyée). À la validation de la fiche, l'outil propose de classer en note privée ce qui ressemble à une information personnelle (santé, famille, vie privée).
- **Documents** : la fiche liste les documents d'une opportunité (fichier déposé dans un espace privé, ou lien), visibles uniquement par l'utilisateur.
- Un contact « a quitté l'entreprise » garde son historique ; l'IA ne lui prépare plus de message pour cette entreprise.
- **Parcours du contact** (Should) : sur la fiche de l'entreprise actuelle, le bloc du contact affiche « Anciennement chez \[entreprise\] (dates) · X projet(s) signé(s) », avec un lien vers cette entreprise, uniquement s'il a un poste passé. Au clic sur le contact, un panneau « Parcours » affiche ses postes en ligne de temps avec les opportunités liées à chacun (projet, étape, montant, date). La donnée (postes datés) est enregistrée dès le MVP ; l'affichage vient si le temps le permet.
- L'IA peut s'appuyer sur ce parcours pour personnaliser un message (« On avait travaillé ensemble sur le site de \[entreprise\] »).

**Priorité** : Must. C'est la condition d'adoption pour Laure et Nathalie : si l'outil demande une saisie fastidieuse, il n'est jamais à jour et il est abandonné.

### Fonctionnalité 2 : le parcours de démarrage guidé

**Utilisateurs concernés** : Sofiane en priorité, tout nouvel utilisateur.

**Ce que l'utilisateur fait** : à sa première connexion, il répond à 4 questions courtes, une par écran. 1) Ses offres de services : 1 à 5, chacune avec un nom court et une phrase (par exemple « Sites web : je crée des sites vitrines pour les artisans et commerçants », « Outils métier », « Sous-traitance pour agences »), avec des exemples pour l'aider. 2) Pour chaque offre, sa cible : les types de client visés (plusieurs choix possibles : TPE/PME, porteur de projet, agence) et le besoin repéré (site absent ou ancien) ; puis sa zone de prospection, un ou plusieurs départements. 3) Son rythme de prospection : chaque jour, ou une à deux fois par semaine avec les jours choisis. 4) Ses premiers prospects, ajoutés en une phrase (fonctionnalité 1). Il arrive ensuite sur son tableau de bord, avec une première action à faire.

**Écrans concernés** : le parcours de démarrage (4 étapes avec une barre de progression), puis l'écran Réglages, où il retrouve et modifie ses réponses.

**Données manipulées** :

- Offres : nom, description en une phrase, ordre.
- Réglages de l'utilisateur : rythme (fréquence, jours), parcours terminé.
- Critères du client idéal : offre concernée (ou toutes, comme la zone), critère, valeur attendue (plusieurs valeurs possibles), importance (servent au scoring de la fonctionnalité 3).

**Règles** :

- Le parcours s'affiche uniquement à la première connexion, ou tant qu'il n'est pas terminé.
- Au moins une offre est obligatoire, car l'IA s'en sert pour rédiger les messages. Les autres étapes peuvent être passées et complétées plus tard dans Réglages.
- Chaque étape propose des choix ou des exemples : l'utilisateur n'est jamais face à un champ vide.
- Modifier les critères du client idéal recalcule le score de tous les prospects.
- Critères d'affinage, proposés uniquement dans Réglages (pas dans le parcours) : effectif en tranches lisibles (seul·e, 1 à 9, 10 à 49, 50 et plus, converties depuis les codes de tranche INSEE), nombre d'établissements, ancienneté de l'entreprise et secteur.
- Choisir tous les types de client revient à ne pas filtrer : ce critère ne départage alors plus les prospects.
- Vocabulaire simple, sans jargon commercial.

**Priorité** : Must. Sans offre ni critères, l'IA ne peut pas rédiger de message pertinent et le scoring n'a pas de base. C'est aussi la réponse à la principale frustration de Sofiane : des outils qui supposent qu'on a déjà une méthode.

### Fonctionnalité 3 : le pipeline et le scoring

**Utilisateurs concernés** : Sofiane (savoir qui contacter en priorité) et Laure (vue d'ensemble de ses pistes).

**Ce que l'utilisateur fait** : il voit ses prospects répartis en colonnes selon leur avancement : À contacter, Contacté, En discussion, Proposition envoyée, Signé, Pas pour cette fois. Il fait glisser une carte d'une colonne à l'autre quand la relation avance. Chaque carte affiche le nom, l'entreprise, la prochaine action et un score qui indique à quel point le prospect correspond à son client idéal, avec la raison en quelques mots (« TPE · secteur visé · site absent »). Dans chaque colonne, les prospects les mieux notés sont en haut. Après un premier échange, il coche sur la fiche les signaux qui montrent un vrai potentiel (besoin exprimé, outils bricolés, budget évoqué, décideur joignable) : le score en tient compte.

**Écrans concernés** : l'écran Pipeline, et la fiche prospect qui s'ouvre au clic sur une carte.

**Données manipulées** :

- Opportunité : titre, offre, étape, montant estimé (facultatif), score d'adéquation et sa raison, signaux de potentiel, score affiché, date du dernier changement d'étape, date de signature, motif et date de recontact pour « Pas pour cette fois », archivage.
- Entreprise : type, secteur d'activité, département, effectif, nombre d'établissements, date de création, site web (adresse, ou « pas de site »), comparés aux critères de l'offre.
- Critères du client idéal (définis dans la fonctionnalité 2).

**Règles** :

- Chaque utilisateur ne voit que ses propres prospects.
- Deux scores, calculés par règles (pas par l'IA). Le score d'adéquation est automatique : les critères de l'offre de la carte et les critères communs, chacun rapportant des points selon son importance, ramenés sur 100 parmi les critères dont la donnée est connue. Le score de potentiel vient des 4 signaux cochés par l'utilisateur après un échange (10 points chacun).
- Le score affiché = 0,6 × adéquation + 10 points par signal coché (maximum 100). Un prospect qui correspond parfaitement mais sans échange affiche 60, et monte à 100 avec les 4 signaux. Cocher un signal fait toujours monter le score, jamais l'inverse, et un vrai besoin exprimé peut faire passer un prospect moyen sur le papier devant un prospect parfait jamais contacté. Il est recalculé quand la fiche, les offres, les critères ou les signaux changent.
- Un score d'adéquation seul indique si l'entreprise peut être cliente, pas si elle a besoin de l'utilisateur : c'est le rôle des signaux de potentiel.
- **Donnée manquante** : si l'information d'un critère est inconnue pour une entreprise (effectif non renseigné, secteur absent…), ce critère est ignoré dans le calcul, ni gagné ni perdu, et la raison du score le signale (« effectif inconnu »). Un prospect n'est jamais pénalisé pour une donnée absente. Quand la moitié des critères ou moins sont connus, le score est affiché comme provisoire (« score provisoire · 2 critères connus sur 5 »), pour ne pas confondre un score élevé faute de données avec une vraie priorité.
- Le score affiche toujours sa raison : l'utilisateur comprend pourquoi un prospect est prioritaire.
- Seul l'utilisateur change l'étape d'un prospect : l'outil ne la modifie jamais seul.
- Le passage en Signé ou Pas pour cette fois demande une confirmation. L'utilisateur peut toujours ramener le prospect à une étape précédente.
- Un prospect passé en Signé ou Pas pour cette fois ne génère plus d'action automatique, sauf la relance choisie pour Pas pour cette fois.
- Au passage en Pas pour cette fois, une case permet de programmer une relance à 6 mois ou à 1 an.
- Le passage en Signé déclenche une célébration, une seule fois par opportunité.
- Seuls l'étape et le contact sont nécessaires : aucun champ obligatoire en plus.
- **Archivage plutôt que suppression** : une carte archivée quitte le pipeline mais reste comptée dans les bilans. Une carte Signé ne peut qu'être archivée. La suppression définitive est réservée aux cartes créées par erreur, sans aucun échange.
- Une entreprise peut être archivée avec ses cartes ; elle ne peut être supprimée que si elle n'a aucune carte Signé.
- Le site web est saisi par l'utilisateur, ou repéré dans sa phrase (« n'a pas de site », une adresse citée). Il reste modifiable. Sans information, le champ reste « à vérifier » : l'outil ne devine pas.
- Sur téléphone, les colonnes s'affichent en liste, avec un menu pour changer d'étape à la place du glisser-déposer.

**Priorité** : Must. Le pipeline donne la vue d'ensemble, et le scoring répond directement au besoin de Sofiane : savoir qui contacter en priorité quand on part de zéro.

### Fonctionnalité 4 : les messages et les actions à faire préparés par l'IA (automatisation)

**Utilisateurs concernés** : Laure (relances sans oubli, messages plus rapides), Sofiane (fin de la page blanche), Nathalie (rappels après une rencontre).

**Ce que l'utilisateur fait** :

- **Sur une fiche prospect**, il clique sur « Préparer un message ». L'IA propose un angle d'approche en une phrase (pourquoi contacter ce prospect maintenant) et un message court, adapté à l'offre de la carte, au secteur de l'entreprise, à la fonction du contact et à l'historique. Il peut demander à l'IA de le réécrire : sur un autre ton (plus court, plus chaleureux, plus formel, tutoiement ou vouvoiement), ou en tenant compte d'une information qu'il ajoute (« mentionne qu'on s'est vus au salon des artisans »). Il le modifie, l'envoie lui-même, puis le marque comme envoyé.
- **À chaque séance, au rythme qu'il a choisi**, il retrouve ses actions à faire, préparées automatiquement : premier contact, relance, réponse à un prospect, document promis. Chacune affiche le contexte du dernier échange et un brouillon prêt. Il peut aussi ajouter lui-même un prospect à ses actions du jour, depuis la fiche ou le pipeline.
- **Ses échanges par mail** avec ses prospects sont ajoutés à leur historique, avec un résumé de 2 ou 3 lignes proposé par l'IA, qu'il peut corriger.

**Écrans concernés** : la fiche prospect (panneau « Préparer un message »), la liste des actions à faire sur le tableau de bord (fonctionnalité 5), l'historique du prospect.

**Données manipulées** :

- Action à faire : type (premier contact, relance, réponse, rendez-vous à préparer, proposition, document promis), date prévue, heure, statut (à faire, faite, reportée), origine (automatique ou ajoutée par l'utilisateur), contexte. Son brouillon est un message préparé lié à l'action.
- Message préparé : angle, texte, statut (brouillon, envoyé), action liée le cas échéant.
- Échange de type mail : date, contact, sens (envoyé ou reçu), résumé, lien vers le mail d'origine.

**Règles** :

- Aucun envoi automatique : l'utilisateur relit, modifie et envoie toujours lui-même.
- Les messages sont courts, en vocabulaire simple, sans formules commerciales toutes faites.
- L'utilisateur peut faire réécrire un message autant de fois qu'il le souhaite. Quand il donne une nouvelle information, l'outil lui propose de l'enregistrer dans les notes du prospect, pour qu'elle serve aux messages suivants.
- La limite de 3 à 5 actions s'applique aux propositions automatiques : l'utilisateur peut en ajouter autant qu'il veut.
- L'IA s'appuie uniquement sur la fiche, l'historique, l'offre de l'utilisateur et le site du prospect s'il est renseigné. Elle n'invente aucun fait.
- L'IA ne reçoit jamais le nom, l'email ni le téléphone du contact : elle écrit « \[prénom\] », remplacé ensuite par l'outil. Elle ne reçoit pas les notes privées.
- Le fournisseur d'IA est choisi pour ses conditions : API Claude (Anthropic), sans entraînement sur les données envoyées et avec suppression sous 30 jours.
- L'automatisation prépare les actions aux jours du rythme choisi, 3 à 5 maximum par séance, classées par date puis par score.
- Un prospect sans réponse après un délai réglable (7 jours par défaut) reçoit une proposition de relance.
- Une action peut être marquée faite ou reportée. Faite, elle s'ajoute à l'historique.
- Aucune action pour un prospect Signé ou Pas pour cette fois, sauf la relance programmée à 6 mois ou 1 an.
- Seuls les mails échangés avec des contacts déjà enregistrés sont récupérés : le reste de la boîte n'est pas lu.
- ⚠️ La lecture de Gmail par l'automatisation est à confirmer. Plan B : sans elle, l'historique repose sur les échanges saisis par l'utilisateur, et les résumés de mails passent après le MVP.

**Priorité** : Must. C'est le cœur de l'objectif SMART (ne plus oublier aucune action) et cela couvre les deux briques obligatoires de la formation : la fonctionnalité IA et l'automatisation.

### Fonctionnalité 5 : le tableau de bord « Ma prospection de la semaine »

**Utilisateurs concernés** : Laure et Nathalie (savoir en un coup d'œil qui rappeler), tous les utilisateurs à chaque connexion.

**Ce que l'utilisateur fait** : en ouvrant l'outil, il arrive sur son tableau de bord et voit en un coup d'œil ce qu'il a à faire. En haut, 5 indicateurs simples, sans pourcentage : opportunités en cours, montant en jeu, rendez-vous de la semaine, signés ce mois, montant signé ce mois. Puis une rangée « prospects » : ses actions à faire aujourd'hui (en retard, puis du jour), avec leur brouillon (fonctionnalité 4) ; à côté, ses prochains rendez-vous et ses pistes en attente, c'est-à-dire les prospects sans réponse et les « rappelez-moi plus tard » avec leur date. Enfin une rangée « stats » : sa progression en deux chiffres, « Cette semaine » (actions faites / prévues, avec une jauge) et « Meilleure semaine » (son record d'actions faites en une semaine), avec les badges en bas, codés en dernier, et l'évolution du montant en jeu et des opportunités par étape, en nombres. Il traite ses actions directement depuis cet écran, et peut ajouter un prospect en une phrase sans en sortir.

**Écrans concernés** : le tableau de bord, qui est le premier écran affiché après la connexion, avec des liens vers les fiches prospects.

**Données manipulées** :

- Actions à faire : date prévue, statut, origine (lues depuis la fonctionnalité 4).
- Opportunités : étape, date du dernier échange, date de rappel prévue.
- Objectif de la semaine : nombre d'actions prévues, calculé à partir du rythme choisi.
- Meilleure semaine : calculée à partir des actions faites (aucune donnée stockée en plus).
- Bilan du mois : nombres calculés à partir des prospects, des échanges et des étapes (aucune donnée stockée en plus).

**Règles** :

- Le tableau de bord s'affiche en premier à chaque connexion.
- Chaque utilisateur ne voit que ses propres données.
- La progression compare les actions faites aux actions prévues de la semaine, ajouts manuels compris. Elle repart à zéro chaque lundi.
- « Meilleure semaine » affiche le record d'actions faites en une semaine, calculé depuis l'historique des actions. Il ne peut que monter : quand il est battu, un petit message le fête. Jamais de comparaison négative (« −3 par rapport à la semaine dernière », « à X du record »).
- Aucun pourcentage, taux de réponse ou de conversion : Laure et Nathalie disent qu'elles ne les regarderaient pas.
- Le bilan du mois affiche uniquement des nombres simples, sous les blocs d'action : c'est un bilan, pas un outil de pilotage. Pas de comparaison avec le mois précédent, pas d'objectif chiffré.
- Pas de culpabilisation : une semaine manquée affiche un message neutre et encourageant, sans rouge ni alerte.
- Les pistes en attente regroupent les prospects en cours (Contacté, En discussion, Proposition envoyée) sans échange depuis le délai réglé, et les actions reportées.
- Sans action prévue, l'écran propose d'ajouter un prospect plutôt qu'une page vide.
- Les données se mettent à jour à chaque ouverture et à chaque action faite. Le temps réel n'est pas nécessaire.

**Priorité** : Must. C'est l'écran où l'objectif SMART se constate (aucune action oubliée), et il correspond au module dashboard de la semaine 5.

### Fonctionnalité 6 : le compte démo

**Utilisateurs concernés** : le jury de certification, et toute personne à qui je présente l'outil.

**Ce que l'utilisateur fait** : il se connecte avec l'entrée démo et découvre l'outil rempli de prospects fictifs mais réalistes, sans jamais voir de vraies données. Version enrichie : à la connexion, il saisit son prénom et choisit un métier (product designer, webdesigner, développeur), et voit le jeu de données correspondant à ce persona.

**Écrans concernés** : l'écran de connexion (entrée démo, choix du métier), puis tous les écrans de l'outil.

**Données manipulées** : un compte démo par métier, un jeu de données fictif par métier (entreprises, contacts, opportunités, historiques, actions).

**Règles** :

- Aucune vraie donnée de prospect dans le compte démo ; le RLS l'isole de mon compte réel.
- Les dates du jeu de données sont relatives (« dans 2 jours », « il y a 10 jours ») pour que le tableau de bord soit toujours rempli.
- Le prénom saisi sert uniquement à l'affichage pendant la session : il n'est pas enregistré.
- La démo repart de zéro à chaque connexion.

**Priorité** : Must pour un compte démo unique (mon persona, données fictives), indispensable pour présenter l'outil sans exposer de données personnelles. Should pour les 3 métiers et le prénom du visiteur, à faire une fois les fonctionnalités 1 à 5 terminées.

### Fonctionnalité 7 : les suggestions de nouveaux prospects

**Utilisateurs concernés** : Sofiane en priorité (il part de zéro et ne sait pas qui contacter), Laure quand son planning se vide.

**Ce que l'utilisateur fait** : il ouvre « Suggestions » et voit une courte liste d'entreprises récemment créées qui correspondent à son client idéal (zone, secteur), issues des données publiques de l'INSEE (API Sirene). Sur une suggestion, un bouton « Vérifier la présence en ligne » interroge Google à la demande et affiche si l'entreprise semble avoir un site ; il confirme ou corrige. Chaque suggestion affiche le nom, la ville, le secteur, la date de création, le statut du site et un score avec sa raison. Il en accepte une : la fiche et une carte « À contacter » sont créées, prêtes pour « Préparer un message ». Il peut aussi l'écarter : elle ne lui sera plus proposée.

**Écrans concernés** : l'écran Suggestions (ou un bloc du tableau de bord), puis la fiche prospect créée à l'acceptation.

**Données manipulées** :

- Suggestion : source (Sirene), identifiant externe (SIRET), identifiant Google (seul champ Google conservé), nom, SIRET, ville, département, secteur, date de création, statut du site, score, raison du score, statut (proposée, acceptée, écartée), entreprise créée à l'acceptation.

**Règles** :

- Rien n'entre dans le pipeline sans acceptation de l'utilisateur.
- Les suggestions sont filtrées et classées avec les mêmes critères que le score d'adéquation (fonctionnalité 3), chacune rattachée à l'offre qui lui correspond le mieux.
- Une entreprise déjà enregistrée, ou une suggestion déjà écartée, n'est jamais reproposée.
- La vérification Google se fait uniquement au clic, une suggestion à la fois. Son résultat est affiché sans être stocké (conditions d'utilisation de Google) : seul l'identifiant Google est gardé, et le statut du site enregistré est celui que l'utilisateur confirme. Tant qu'il n'a pas confirmé, le site reste « à vérifier ».
- Un plafond quotidien d'appels est fixé dans la console Google Cloud pour rester dans la partie gratuite.
- Quantité limitée par séance (par exemple 5 à 10), pour ne pas noyer l'utilisateur.
- Les offres de missions des plateformes freelance ne sont pas couvertes en V1 (voir Hors périmètre).
- ⚠️ À vérifier avant de développer : l'accès à l'API Sirene (compte et clé sur [portail-api.insee.fr](http://portail-api.insee.fr)), et le quota gratuit du niveau Google qui donne le site web.
- Ordre de développement : les suggestions Sirene d'abord, le bouton Google en dernier.

**Priorité** : Should. Elle répond au premier blocage de la prospection, trouver qui contacter, mais l'outil reste utile sans elle : elle vient après les fonctionnalités 1 à 5.

### Vue d'ensemble : IA et automatisation

L'IA est utilisée uniquement là où une règle ne suffit pas : comprendre une phrase libre et rédiger. Les scores, les suggestions et les relances programmées sont calculés par des règles : toujours le même résultat, sans coût, explicables en une phrase.

**Les 3 agents IA**

| Agent | Fonctionnalité | Moment | Ce qu'il fait | Si l'IA échoue |
| --- | --- | --- | --- | --- |
| Saisie en une phrase | 1 | Au clic | En un seul appel : propose la fiche (contact, entreprise, poste), la prochaine action datée, les notes triées (partagées avec l'IA ou privées) et le résumé de l'échange | Rien n'est enregistré sans validation. Un nouvel essai si la réponse est mal formée, puis formulaire vide avec la phrase gardée en note et un message clair |
| Préparer un message | 4 | Au clic | Propose un angle et un message court, réécrit à la demande | Un nouvel essai, puis message d'erreur clair : l'utilisateur rédige lui-même. L'envoi reste toujours manuel |
| Préparer mes séances | 4 | Aux jours du rythme choisi (tâche planifiée Claude) | Crée 3 à 5 actions à faire avec contexte et brouillon ; ajoute à l'historique les mails échangés avec des contacts connus (si l'accès Gmail est confirmé) | Un nouvel essai, puis erreur notée dans le journal. Si un brouillon échoue, l'action est créée sans brouillon et « Préparer un message » prend le relais |

**Les automatisations sans IA**

| Déclencheur | Ce qui se fait tout seul |
| --- | --- |
| Carte passée en « Pas pour cette fois » avec la case relance cochée | Une action de relance est créée à 6 mois ou 1 an (automatisation présentée en soutenance) |
| Fiche, offres, critères ou signaux modifiés | Les scores sont recalculés |
| Suggestion acceptée | La fiche et une carte « À contacter » sont créées |
| Passage en « Signé » | Plus aucune action automatique pour cette opportunité |

**Journal** : chaque passage d'un agent est tracé dans la table `agent_logs` (agent, version, déclencheur, entrée et sortie, durée, coût, statut, erreur), lisible uniquement par l'administratrice.

---

## 3. Parcours utilisateurs

### Parcours 1 — Premier démarrage (Sofiane, moins de 15 minutes)

1. Il crée son compte et arrive sur le parcours de démarrage.
2. Il crée deux offres en s'aidant des exemples.
3. Pour chacune, il coche les types de client visés, puis choisit son département et son rythme : chaque jour.
4. Il dicte un premier prospect, vérifie la fiche proposée et la valide.
5. Sur la fiche, il clique sur « Préparer un message » : l'IA propose un angle et un message court.
6. Il demande une version plus courte, la modifie, l'envoie depuis sa messagerie et la marque comme envoyée.
7. Il arrive sur son tableau de bord, avec sa prochaine action datée.

### Parcours 2 — Une séance de prospection (Laure, le lundi, moins de 20 minutes)

1. Elle se connecte et arrive sur son tableau de bord.
2. Elle voit ses 3 actions de la séance, chacune avec le contexte du dernier échange et un brouillon.
3. Elle ouvre le premier brouillon, demande un ton plus chaleureux, l'envoie, puis marque l'action faite : l'échange rejoint l'historique et sa jauge avance.
4. Elle traite la deuxième action et reporte la troisième à jeudi.
5. Dans ses pistes en attente, elle repère un prospect silencieux depuis 10 jours et l'ajoute à ses actions du jour.

### Parcours 3 — Après une rencontre, jusqu'à la signature (Nathalie)

1. Au salon, elle appuie sur « Ajouter un prospect » et dicte deux phrases sur la personne rencontrée.
2. Elle choisit la bonne entreprise parmi les 3 proposées et valide la fiche.
3. Le lendemain matin, l'action de rappel apparaît sur son tableau de bord, avec ce qu'elles s'étaient dit.
4. Après un rendez-vous téléphonique, elle dicte le compte rendu : il s'ajoute en haut de l'historique.
5. Elle fait avancer le prospect jusqu'à Proposition envoyée, puis Signé : elle confirme, et une célébration s'affiche.

---

## 4. Contraintes techniques

### Stack choisie

| Brique | Outil | Rôle |
| --- | --- | --- |
| Maquettes | Stitch, affiné dans Figma | Concevoir les écrans du MVP. |
| Construction | VS Code + Claude Code (Lovable testé en cours, non retenu) | Développer l'application écran par écran, en gardant la main sur le code. |
| Code source | GitHub | Versionner le code et le schéma de base (migrations SQL). |
| Base de données et back-end | Supabase (région Paris) | Tables, connexion des utilisateurs, protection des données (RLS), Edge Functions pour les appels à l'IA. |
| Données entreprises | API Recherche d'entreprises (État) | Compléter l'entreprise par nom ou SIRET : adresse, secteur, effectif. |
| Nouvelles entreprises | API Sirene de l'INSEE, appelée depuis une Edge Function | Repérer les entreprises récemment créées par date de création, secteur et commune (fonctionnalité 7). |
| Présence en ligne | API Google Places, à la demande, depuis une Edge Function | Vérifier au clic si une entreprise semble avoir un site ; seul l'identifiant Google est conservé (fonctionnalité 7). |
| IA | API Claude (Anthropic), appelée depuis une Edge Function | Découper une phrase en fiche, résumer un échange, proposer un angle et un message. |
| Automatisation | Claude Cowork | Préparer les actions à faire et les brouillons ; récupérer les mails si l'accès Gmail est confirmé. |
| Déploiement | Vercel | Mise en ligne en HTTPS depuis GitHub. |

### Performance

- Ajouter un prospect en une phrase : fiche proposée en moins de 30 secondes, validation comprise.
- Génération ou réécriture d'un message : quelques secondes, avec un indicateur de chargement.
- Tableau de bord affiché rapidement à l'ouverture, sans temps réel : mise à jour à l'ouverture et à chaque action faite.
- Interface responsive, utilisable sur téléphone dès la plus petite largeur d'écran courante.
- Volume visé : quelques centaines de prospects par utilisateur, très loin des limites de Supabase.

### RGPD et sécurité

- L'outil stocke des données personnelles de contacts professionnels (nom, fonction, email, téléphone) : la prospection B2B impose de respecter le droit d'opposition des personnes contactées.
- Données hébergées dans l'Union européenne : Supabase en région Paris, choisie précisément.
- RLS sur toutes les tables : chaque utilisateur ne lit et n'écrit que ses propres données.
- Clés d'API uniquement côté serveur (Edge Functions), jamais dans le front.
- L'IA ne reçoit que les informations nécessaires à la tâche : ni coordonnées, ni notes privées. La phrase dictée au départ transite une fois chez le fournisseur pour être transformée en fiche ; le tri en note privée empêche ensuite une information personnelle de repartir. Conditions du fournisseur vérifiées le 1er déc. 2026 : les conditions commerciales de l'API Claude excluent l'entraînement sur les données envoyées, supprimées sous 30 jours.
- Accès Gmail limité aux échanges avec des contacts déjà enregistrés, et révocable à tout moment.
- **Conservation** : un contact sans échange depuis 3 ans (dernière interaction enregistrée) est pseudonymisé : nom, email et téléphone remplacés par « Contact supprimé · fonction », notes et résumés effacés. L'entreprise et un mini-historique (dates et types d'échanges) sont conservés.
- **Journaux des agents** (`agent_logs`) : ils contiennent une copie des phrases envoyées à l'IA, notes privées comprises. Ils sont supprimés automatiquement au bout de 90 jours (tâche quotidienne dans Supabase) et lisibles uniquement par l'administratrice. Les fiches et les notes d'origine ne sont pas concernées : elles suivent la règle des 3 ans.
- **Demande de suppression** (« ne me contactez plus ») : coordonnées, notes et résumés effacés immédiatement. Une entrée est conservée dans la liste « ne plus contacter » (nom, entreprise, contexte, date du refus), pour garantir que la personne ne soit pas recontactée par erreur.
- Les cartes et entreprises sont archivées plutôt que supprimées (voir fonctionnalité 3).
- **Suggestions** (fonctionnalité 7) : seules des données publiques d'entreprises sont récupérées (Sirene). Les résultats Google ne sont pas stockés, à l'exception de l'identifiant Google. Pour une entreprise individuelle, le nom de l'entreprise peut être celui de la personne : c'est une donnée personnelle, traitée avec les mêmes règles qu'un contact. Une suggestion écartée ne garde que l'identifiant nécessaire pour ne pas la reproposer.
- Documents déposés dans un espace de stockage privé, accessible au seul utilisateur (RLS).

### Limites et coûts

- Supabase gratuit met en pause un projet peu actif pendant 7 jours : l'automatisation quotidienne génère l'activité nécessaire.
- Abonnement Lovable sur 2 mois (testé, non retenu pour la construction) ; Stitch, Supabase et Vercel en plan gratuit.
- API Claude : 5 $ de crédit minimum, puis quelques centimes par fiche ; plafond de dépense fixé dans la console.
- Dépendance à l'accès Gmail de Claude Cowork, à confirmer, avec un plan B défini dans la fonctionnalité 4.

---

## 5. Hors périmètre V1

Ce que la V1 ne fera pas, pour tenir un MVP serré en 6 semaines. Chaque exclusion est justifiée en une ligne.

| Exclu de la V1 | Pourquoi |
| --- | --- |
| Envoi automatique de messages | Les trois personas refusent qu'on écrive en leur nom : l'utilisateur envoie toujours lui-même. |
| Changement d'étape automatique | Un « Signé » détecté à tort déclencherait la célébration et supprimerait des actions : seul l'utilisateur décide. |
| Synchronisation LinkedIn | Risque juridique lié aux conditions d'utilisation de LinkedIn. |
| Import en masse (Excel, CSV, contacts Gmail) | La saisie au fil de l'eau suffit pour tester ; l'import impose de gérer doublons et formats variés. |
| Photo de carte de visite | La lecture des cartes au design soigné reste peu fiable ; la saisie dictée couvre déjà le besoin. |
| Bouton micro intégré à l'application | La dictée du clavier du téléphone fait la même chose sans rien développer. |
| Recherche automatique du site et de la fiche Google du prospect | L'IA risque de trouver un homonyme ou d'inventer une adresse ; le site est saisi par l'utilisateur. Exception encadrée : dans la fonctionnalité 7, une vérification Google au clic, dont le résultat est confirmé par l'utilisateur. |
| Audit du site du prospect (score de référencement, vitesse) | Demande des API externes payantes et un audit fiable : complexité sans rapport avec l'objectif principal. |
| Suggestions de prospects selon l'actualité (levée de fonds, recrutement) | Nécessite des sources de données externes, coûteuses ou difficiles d'accès ; le scoring par règles suffit à prioriser. Les nouvelles entreprises créées, issues des données publiques, sont traitées par la fonctionnalité 7. |
| Offres de missions des plateformes freelance (Free-work, Indeed…) — prévu en V2 | Pas d'API publique connue et conditions d'utilisation souvent hostiles à la collecte automatique, même risque que LinkedIn : à étudier en V2. |
| Zone en rayon autour d'une ville ou sélection de villes — prévu en V2 | Le département suffit pour la V1 ; le rayon demande les coordonnées des entreprises. |
| Apprendre des signatures (suggérer des critères à partir des clients signés) — prévu en V2 | Demande un historique de signatures suffisant pour être fiable. |
| Scoring calculé par l'IA | Le scoring par règles est explicable et suffisant pour classer les prospects. |
| Messages calés sur le ton de l'utilisateur | Analyser ses mails envoyés ajoute de la complexité et des questions de données ; la réécriture couvre l'essentiel. |
| Fiche de préparation de rendez-vous | Utile, mais la fiche prospect et son historique donnent déjà le contexte avant un rendez-vous. |
| Statistiques (taux de réponse, conversion) et rapports personnalisables | Laure et Nathalie disent qu'elles ne les regarderaient pas ; le tableau de bord sert à agir, pas à analyser. |
| Mini-quiz | La motivation passe par la progression et la célébration à la signature ; le reste est du confort. Les badges sont gardés en bas de « Ma progression », mais codés en dernier. |
| Notifications sur le téléphone | Le récapitulatif à l'ouverture suffit pour tester le rythme, sans risque de sur-sollicitation. |
| Mise à jour en temps réel | Une mise à jour à l'ouverture et à chaque action suffit, et évite une complexité technique inutile. |
| Application mobile et mode hors connexion | L'interface responsive couvre l'usage courant ; le hors connexion impose une synchronisation complexe. |
| Plusieurs utilisateurs, équipe, paiement | La V1 est testée par une seule utilisatrice ; le paiement ne résout pas le problème de prospection. |
| Export CSV des données | Inutile tant qu'une seule personne utilise l'outil. |
| Synchronisation avec d'autres CRM | La cible utilise peu de CRM, et ceux qu'elle a essayés, elle les a abandonnés. |

---

## 6. Critères d'acceptation

| Fonctionnalité | Critère d'acceptation |
| --- | --- |
| 1. Capturer un prospect et garder la mémoire des échanges | Je dicte une phrase contenant un nom, une entreprise et une date : en moins de 30 secondes, la fiche est créée avec l'entreprise complétée et la prochaine action datée, toujours présente après rechargement de la page. Je dicte ensuite le compte rendu d'un rendez-vous : il apparaît en haut de l'historique avec la date, le contact et le résumé. |
| 2. Parcours de démarrage guidé | Un nouvel utilisateur termine le parcours sans aide en moins de 10 minutes. Après déconnexion puis reconnexion, ses offres, ses critères et son rythme sont bien enregistrés dans Réglages. |
| 3. Pipeline et scoring | Je déplace un prospect de À contacter à Contacté : l'étape est conservée après rechargement de la page. Un prospect qui remplit plus de critères apparaît au-dessus d'un prospect qui en remplit moins, avec la raison de son score affichée. Je coche « besoin exprimé » sur une fiche : son score augmente et la raison l'indique. |
| 4. Messages et actions préparés par l'IA | Un prospect dont l'action est prévue aujourd'hui apparaît dans mes actions à faire, avec le contexte du dernier échange et un brouillon. Je modifie le brouillon, je l'envoie et je marque l'action faite : elle disparaît de la liste et l'échange apparaît dans l'historique du prospect. |
| 5. Tableau de bord | À l'ouverture, je vois mes indicateurs, mes actions du jour, mes prochains rendez-vous, mes pistes en attente, ma progression de la semaine et ma meilleure semaine. Quand je marque une action faite, elle quitte la liste et la jauge avance sans recharger la page ; si je dépasse ma meilleure semaine, un message le fête. |
| Doublons et ne plus contacter | Je dicte une entreprise déjà enregistrée : l'alerte « Doublon possible » s'affiche avec le lien vers la fiche existante. Je dicte un contact de la liste « ne plus contacter » : l'ajout est bloqué tant que je ne le débloque pas. |
| 6. Compte démo | Je me connecte en démo, je déplace une carte et supprime un prospect, je me déconnecte puis me reconnecte : les données sont revenues à leur état initial et aucune vraie donnée n'est visible. |
| 7. Suggestions de nouveaux prospects | J'ouvre les suggestions : je vois des entreprises de ma zone et de mon secteur, chacune avec son score et sa raison. J'en accepte une : la fiche et une carte « À contacter » sont créées. J'en écarte une autre : elle n'apparaît plus après rechargement, et une entreprise déjà enregistrée n'est jamais proposée. |

**Test global de l'objectif SMART** : sur 2 semaines de test avec mes vrais prospects, 100 % des actions datées apparaissent au jour prévu, avec leur contexte et leur brouillon, et je traite 3 actions en moins de 20 minutes.
