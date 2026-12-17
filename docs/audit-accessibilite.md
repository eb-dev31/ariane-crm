# Audit d'accessibilité — Ariane

_Audit du 15 déc. 2026 sur les écrans principaux : tableau de bord, Opportunités (kanban), fiche prospect, fenêtre « Ajouter un prospect ». Référence : WCAG 2.2 niveau AA, sur deux points : le contraste des couleurs et la navigation au clavier. Mis à jour le 17 déc. 2026 (focus des onglets, contrastes des styles de texte dans le Design System)._

## Résumé

| Point | Résultat |
| --- | --- |
| Contraste des textes (4,5:1) | ✅ Toutes les paires du thème ; **1 défaut corrigé** (bandeau d'accueil) |
| Contraste des éléments graphiques (3:1) | ✅ Bordure des champs 3,57:1, contour de l'étoile 3,63:1 |
| Boutons icônes nommés (`aria-label`) | ✅ Tous |
| Navigation au clavier | ✅ Tout est atteignable ; alternative au glisser-déposer |
| Focus visible | ✅ Contour violet du thème, jamais retiré sur un élément interactif ; **1 défaut corrigé** (anneau des onglets resté affiché après un clic) |
| Animations | ✅ Coupées par `prefers-reduced-motion` |

## 1. Méthode

- **Contraste** : ratios calculés selon la formule WCAG (luminance relative) à partir des couleurs du thème (`src/index.css`, thème clair), pour chaque paire texte / fond réellement utilisée sur ces écrans. Les fonds semi-transparents (ex. `bg-destructive/10`) et les textes avec opacité sont calculés après mélange avec le fond réel.
- **Clavier et sémantique** : lecture du code des composants des quatre écrans (boutons, liens, champs, fenêtres, menus), recherche des pièges courants : clic sur un élément non interactif, `tabIndex` positif, contour de focus retiré, bouton icône sans nom.
- La page **Monitoring › Design System** mesure aussi les contrastes en direct dans le navigateur, avec les vrais composants : paires texte / fond (pastels et étiquettes fortes) et, depuis le 17 déc., chaque style de texte (titres H1 à H4, texte courant, petit texte, bouton, étiquette, chiffre clé), avec le seuil des grands textes (3:1 à partir de 24 px, ou de 18,7 px en gras). Ces styles sont mesurés sur le fond blanc des blocs ; le bandeau d'accueil, en blanc sur dégradé, est calculé dans le tableau ci-dessous.

## 2. Contraste des couleurs

| Usage | Texte / fond | Ratio | |
| --- | --- | --- | --- |
| Texte courant sur le fond de page | #1e1a33 / #f8f7fd | 15,76 | AA |
| Texte secondaire sur un bloc blanc | #5b5974 / #ffffff | 6,72 | AA |
| Texte secondaire sur une carte grise (tâche, carte du kanban) | #5b5974 / #f8f7fd | 6,31 | AA |
| Bouton principal, Prochaine action de la fiche | #ffffff / #6d3fe0 | 6,11 | AA |
| Étiquettes pastel (violet, rose, orange, bleu, vert, gris) | texte `-texte` / fond `-pastel` | 5,13 à 7,07 | AA |
| Tags de tâche en couleur vive (rose, orange, bleu, vert, gris) | #1e1a33 / couleur vive | 4,57 à 5,41 | AA |
| Tag Proposition (violet nuit) | #ebeafb / #1f0b4b | 14,65 | AA |
| Alerte bloquante | #d0202f / #fae9ea | 4,56 | AA |
| Alerte information, score « moyen » | #8a5a00 / #fff4db | 5,42 | AA |
| Alerte validation | #0b7a55 / #e5f6ec | 4,77 | AA |
| « En retard » sur une tâche | #d0202f / #f8f7fd | 5,02 | AA |
| Texte d'accent (framboise) | #b01d72 / #ffffff | 6,43 | AA |
| Encart gris neutre (fenêtre d'ajout) : texte, texte secondaire | #1e1a33 et #5b5974 / #f3f3f3 | 15,13 et 6,05 | AA |
| Barre latérale : texte, date, entrée active, pastille rose | sur #1f0b4b / #2e1a63 | 7,81 à 14,65 | AA |
| Bandeau d'accueil : texte blanc sur le dégradé | #ffffff / #6d3fe0 → #1f0b4b | 6,11 à 17,39 | AA |
| Bordure d'un champ (élément graphique, 3:1) | #87859f / #ffffff | 3,57 | AA |
| Contour de l'étoile « prioritaire » (3:1) | #b07d00 / #ffffff | 3,63 | AA |

Le texte n'est jamais plus petit que 12 px. Une couleur n'est jamais la seule information : chaque étape, type de tâche, score et alerte a aussi un libellé ou une icône.

### Défaut corrigé : bandeau d'accueil

La date et la phrase de résumé du bandeau étaient en blanc à **90 % d'opacité**. Sur téléphone, le halo rose décoratif passe derrière le texte : le contraste tombait à **4,03:1** (sous 4,5:1).

**Correction :** texte en blanc plein (`BandeauAccueil.tsx`). Pire cas mesuré, sur le halo rose : **4,61:1**.

### Exclus du calcul (autorisé par les WCAG)

- Boutons désactivés (flèches du slider de la Prochaine action à 40 % d'opacité) : un élément inactif n'est pas soumis au contraste.
- Carte du kanban pendant le glisser (40 % d'opacité) : état transitoire.
- Formes décoratives du bandeau (`aria-hidden`).

### Défaut corrigé : anneau de focus des onglets après un clic

Sur les onglets (Monitoring, Paramètres, historique de la fiche), un clic à la souris laissait l'anneau de focus violet affiché jusqu'au clic suivant. Chrome classe le focus d'un onglet Radix en « focus clavier » (`:focus-visible`) même après un clic, ce qu'il ne fait pas pour un bouton ordinaire. Ce n'est pas un défaut au sens des WCAG (un focus trop visible ne gêne pas l'accès), mais il brouillait l'onglet actif.

**Correction :** l'onglet note qu'il vient d'être cliqué, et l'anneau n'apparaît plus dans ce cas ; une touche pressée ou la perte du focus le rétablit (`components/ui/tabs.tsx`). Vérifié dans le navigateur : aucun anneau après un clic, anneau visible dès la navigation aux flèches du clavier.

## 3. Navigation au clavier

| Écran | Ce qui a été vérifié |
| --- | --- |
| Partout | Lien « Aller au contenu » en premier élément ; contour de focus violet sur tout élément interactif ; `<html lang="fr">` ; un titre `h1` par page ; aucun `tabIndex` positif ; aucun clic posé sur un `div` ou un `li` |
| Barre du haut | Recherche, « Ajouter un prospect » (et raccourci **N** hors d'un champ texte), menu profil : boutons et liens natifs |
| Tableau de bord | Cases « faite » (case à cocher native de Radix, nommée par la tâche), « Reporter », « Ouvrir la fiche », « Ajouter à aujourd'hui » : tous atteignables ; le compteur des tâches est annoncé (`aria-live`) |
| Opportunités | Glisser-déposer à la souris seulement, avec l'**alternative clavier** du menu « ⋯ › Déplacer vers… » sur chaque carte (nom de la carte dans le libellé du bouton) ; le nom de la carte est un lien vers la fiche |
| Fiche prospect | Sélecteur d'étape, menu « ⋯ », « Préparer un message » ; Prochaine action : flèches précédent / suivant nommées, utilisables aux flèches du clavier, position annoncée (« Action 1 / 3 : Relance ») ; « Annuler cette action » : message « Action annulée · Annuler » qui reste affiché tant qu'il a le focus ; onglets de l'historique (Radix, flèches du clavier) |
| Fenêtre d'ajout | Focus enfermé dans la fenêtre et rendu à l'ouverture (Radix Dialog), Échap pour fermer ; chaque champ a son étiquette ; erreurs liées au champ (`aria-describedby`, `aria-invalid`) ; analyse de l'IA annoncée (`role="status"`) ; alertes bloquantes annoncées (`role="alert"`) |

Les boutons icônes ont tous un nom (`aria-label`), et les icônes décoratives sont masquées aux lecteurs d'écran (`aria-hidden`). Les zones cliquables font 40 px de haut au moins (`size-10`, `min-h-10`).

## 4. Corrections

| Correction | Fichier |
| --- | --- |
| Texte du bandeau d'accueil en blanc plein (4,03 → 4,61:1 dans le pire cas) | `src/components/tableau-de-bord/BandeauAccueil.tsx` |
| Anneau de focus des onglets au clavier seulement, plus après un clic (17 déc.) | `src/components/ui/tabs.tsx` |

## 5. Limites et tests restant à faire à la main

L'audit repose sur le calcul des couleurs et la lecture du code. Il ne remplace pas un passage réel :

1. **Clavier seul** sur les quatre écrans (Tab, Maj + Tab, Entrée, Espace, Échap, flèches) : ordre logique, aucun piège, focus toujours visible.
2. **Lecteur d'écran** (NVDA sous Windows) : annonce de l'ajout d'un prospect, du message « Action annulée », des alertes de doublon.
3. **Zoom à 200 %** et largeur de 320 px : aucun texte coupé, aucun défilement horizontal.
4. Le glisser-déposer du kanban n'a pas de version clavier propre : c'est le menu « Déplacer vers… » qui la remplace, ce que les WCAG admettent (critère 2.5.7, alternative à un seul pointeur).
