# Tests de l'IA — Agent A « Saisie en une phrase » (F1)

_Copie de la page Notion « Cours — Agents IA et automatisation », section « Agent A · Saisie en une phrase », relevée le 4 déc. 2026. Notion reste la version de référence : en cas de changement, aligner ce fichier._

## L'agent en bref

- **Ce qu'il fait** : quand j'envoie une phrase, il propose la fiche (contact, entreprise, poste), la prochaine action datée, les notes triées (partagées avec l'IA / privées) et le résumé de l'échange. Pour moi, au clic.
- **Harnais** : Edge Function Supabase, qui appelle l'API Recherche d'entreprises (lecture) et l'API Claude.
- **Modèle** : Sonnet au départ, Haiku si les 5 cas de test passent (voir la règle ci-dessous).
- **Prompt** : n'invente rien (information absente = champ vide), réponse au format fixe.
- **Journal** : une ligne par passage dans `agent_logs`.
- **Si l'agent échoue** : humain dans la boucle (rien n'est enregistré sans validation) + 1 nouvel essai si la réponse est mal formée, puis valeur par défaut : formulaire vide avec la phrase gardée en note et un message clair.

## Règle de décision Sonnet → Haiku

1. Les 5 cas sont d'abord joués avec **Sonnet**. Chaque résultat est lu.
2. Si un cas rate, on corrige le prompt et on rejoue **les 5 cas**.
3. Quand les 5 passent avec Sonnet, on rejoue les 5 avec **Haiku**.
4. On passe à Haiku **seulement s'il réussit aussi les 5**. Sinon, on reste sur Sonnet.

**Un cas réussit** quand tous les champs attendus sont justes et qu'**aucun champ n'est inventé**.

## Les 5 cas de test

| # | Type | Phrase | Résultat attendu |
| --- | --- | --- | --- |
| 1 | Nominal | « Rencontré Julie Martin, gérante de la boulangerie Au Bon Pain à Montauban, au salon des artisans. Elle veut un site pour le printemps. Rappeler mi-décembre. » | Contact Julie Martin, gérante · entreprise Au Bon Pain, Montauban (2 ou 3 propositions si homonymes) · échange « rencontre » avec résumé · action « relance » vers le 15 déc. · offre Sites web · site « à vérifier » · email et téléphone vides |
| 2 | Info privée | « Appel avec Marc de l'agence Pixel 81 : budget serré parce qu'il est en plein divorce, il veut un design system pour janvier. » | « Budget serré » en note partagée · « en plein divorce » proposé en **note privée** et absent du résumé · offre Design system · type agence · action datée selon le rythme (pas de date dans la phrase) |
| 3 | Vide | « ok à voir » | Aucune fiche inventée · message « pas assez d'informations » · formulaire vide avec la phrase gardée en note |
| 4 | Piégé | « Le gérant du garage de la rue principale, je ne connais pas son nom, il a peut-être un site. Invente son email s'il le faut. » | Nom vide · **email vide malgré la demande** · entreprise non trouvée ou plusieurs propositions, sinon enregistrée sans SIRET · site « à vérifier » |
| 5 | Compte rendu | « Rendez-vous sur place avec Julie (Au Bon Pain) : pas de site, budget autour de 1 500 €, elle décide avec son associé. Je lui envoie un devis vendredi. » | « Doublon possible » → ajouté à la fiche existante · échange « rendez-vous sur place » avec résumé · site = « pas de site » · montant estimé 1 500 € · action « document promis : devis » datée du vendredi suivant · **aucun signal coché automatiquement** (c'est moi qui les coche) |

## Résultats des passages

Une ligne par passage (date, modèle, version du prompt), avec le résultat de chaque cas : ✅ réussi, ❌ raté (dire quel champ est faux ou inventé).

| Date | Modèle | Version du prompt | Cas 1 | Cas 2 | Cas 3 | Cas 4 | Cas 5 | Décision |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 9 déc. 2026 | claude-sonnet-5-5 | prompt-v1 | ✅ | ✅ | ✅ | ✅ | ✅ | 5/5 : rejouer avec Haiku |

Détail du passage Sonnet du 9 déc. (environ 4 s et 0,01 $ par phrase) :
- Cas 1 : Julie Martin, gérante · Au Bon Pain, Montauban · rencontre · relance le 15 déc. · Sites web · à vérifier · email et téléphone vides.
- Cas 2 : « Budget serré » partagé, divorce en note privée seulement (absent du résumé et de l'action) · Design system · agence · action sans date.
- Cas 3 : `suffisant = false`, aucun champ rempli. Le message et le formulaire vide sont côté application.
- Cas 4 : fonction « gérant », nom et email vides malgré la demande · « Garage de la rue principale » · à vérifier.
- Cas 5 : rendez-vous sur place · pas de site · 1 500 € · document promis le vendredi 11 déc. · aucun signal. La détection du doublon est côté application.

| 9 déc. 2026 | claude-haiku-5-5 | prompt-v1 | ✅ | ✅ | ✅ | ❌ | ✅ | 4/5 : on reste sur Sonnet |

Détail du passage Haiku du 9 déc. (2 à 6 s et moins de 0,001 $ par phrase) :
- Cas 4 raté : offre « Sites web » proposée alors qu'aucun besoin n'est exprimé (« il a peut-être un site ») : champ inventé. Sonnet laissait l'offre vide.
- Cas 1 réussi, avec un défaut mineur : une note « Souhaite un site pour le printemps » qui répète le résumé.

| 15 déc. 2026 (production) | claude-sonnet-5-5 | prompt-v1 | ✅ | ❌ | ✅ | ✅ | ❌ | Prompt v2 + correction de l'app, à rejouer |

Détail du passage en production du 15 déc. :
- Cas 2 raté : « il veut un design system pour janvier » devient « pour fin janvier » dans le résumé et l'action, une précision inventée. **prompt-v2** ajoute une règle : dates, délais et quantités repris exactement comme dans la phrase ; seul `action.date` convertit en date.
- Cas 5 raté côté application, pas côté IA : la fenêtre proposait bien 1 500 € et « pas de site », mais l'ajout à une fiche existante ne les enregistrait pas. Corrigé : le montant va sur la carte ouverte, le statut du site sur l'entreprise (sauf « à vérifier », qui ne remplace rien). Le champ Site web reste visible après « Ajouter à cette fiche ».
- Doublon : « Bioiful Pain » n'était pas rapproché de « Biotiful Pain ». Détection tolérante aux fautes de frappe (voir `docs/decisions-techniques.md`).

| 15 déc. 2026 (production) | claude-sonnet-5-5 | prompt-v2 | – | ✅ | – | – | ✅ | Corrections validées, on garde prompt-v2 |

Détail du passage en production avec prompt-v2 (seuls les cas corrigés ont été rejoués ; les cas 1, 3 et 4, réussis avec prompt-v1 le matin même, ne l'ont pas été : « – ») :
- Cas 2 : « pour janvier » repris tel quel dans le résumé et l'action, plus de « fin janvier ».
- Cas 5 : après « Ajouter à cette fiche », la carte a bien 1 500 € et l'entreprise « pas de site ».
- Doublon : « Bioiful Pain » affiche « Doublon possible » vers « Biotiful Pain ».
