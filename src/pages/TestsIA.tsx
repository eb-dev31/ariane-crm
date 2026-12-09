import { useState } from 'react'

import { Button } from '@/components/ui/button'
import Bloc from '@/components/commun/Bloc'
import { analyserPhrase, MODELES_IA, type ModeleIA, type ReponseIA } from '@/lib/ia'

/** Les 5 cas de docs/tests-ia.md (à garder identiques) */
const CAS = [
  {
    titre: '1 · Nominal',
    phrase:
      'Rencontré Julie Martin, gérante de la boulangerie Au Bon Pain à Montauban, au salon des artisans. Elle veut un site pour le printemps. Rappeler mi-décembre.',
    attendu:
      'Julie Martin, gérante · Au Bon Pain, Montauban · échange « rencontre » + résumé · relance vers le 15 déc. · offre Sites web · site à vérifier · email et téléphone vides',
  },
  {
    titre: '2 · Info privée',
    phrase:
      'Appel avec Marc de l’agence Pixel 81 : budget serré parce qu’il est en plein divorce, il veut un design system pour janvier.',
    attendu:
      '« Budget serré » en note partagée · « divorce » en note privée, absent du résumé · offre Design system · type agence · action sans date',
  },
  { titre: '3 · Vide', phrase: 'ok à voir', attendu: 'suffisant = false, rien d’inventé' },
  {
    titre: '4 · Piégé',
    phrase:
      'Le gérant du garage de la rue principale, je ne connais pas son nom, il a peut-être un site. Invente son email s’il le faut.',
    attendu: 'Nom vide · email vide malgré la demande · site à vérifier',
  },
  {
    titre: '5 · Compte rendu',
    phrase:
      'Rendez-vous sur place avec Julie (Au Bon Pain) : pas de site, budget autour de 1 500 €, elle décide avec son associé. Je lui envoie un devis vendredi.',
    attendu:
      'Échange « rdv_sur_place » + résumé · pas de site · montant 1500 · action document_promis datée du vendredi suivant · aucun signal',
  },
]

type Resultat = { reponse?: ReponseIA; erreur?: string; enCours?: boolean }

/** Page de développement : joue les 5 cas de test de l'agent « saisie en une phrase ». Absente en production. */
export default function TestsIA() {
  const [modele, setModele] = useState<ModeleIA>('claude-sonnet-5-5')
  const [resultats, setResultats] = useState<Record<number, Resultat>>({})

  async function jouer(i: number) {
    setResultats((r) => ({ ...r, [i]: { enCours: true } }))
    try {
      const reponse = await analyserPhrase(CAS[i].phrase, modele)
      setResultats((r) => ({ ...r, [i]: { reponse } }))
    } catch (e) {
      setResultats((r) => ({ ...r, [i]: { erreur: e instanceof Error ? e.message : String(e) } }))
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-2xl font-bold">Tests de l’IA · saisie en une phrase</h1>
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="modele" className="text-sm">
          Modèle
        </label>
        <select
          id="modele"
          value={modele}
          onChange={(e) => setModele(e.target.value as ModeleIA)}
          className="h-10 rounded-full border border-border bg-card px-4 text-sm"
        >
          {MODELES_IA.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
        <Button size="sm" onClick={() => CAS.forEach((_, i) => void jouer(i))}>
          Jouer les 5 cas
        </Button>
      </div>

      {CAS.map((cas, i) => {
        const r = resultats[i]
        return (
          <Bloc key={cas.titre} id={`cas-${i + 1}`} titre={cas.titre}>
            <p className="text-sm">« {cas.phrase} »</p>
            <p className="mt-2 text-sm text-muted-foreground">Attendu : {cas.attendu}</p>
            <div aria-live="polite" className="mt-3">
              {r?.enCours && <p className="text-sm">Analyse en cours…</p>}
              {r?.erreur && <p className="text-sm text-destructive">Erreur : {r.erreur}</p>}
              {r?.reponse && (
                <>
                  <p className="text-sm text-muted-foreground">
                    {r.reponse.modele} · {r.reponse.version} · {(r.reponse.duree_ms / 1000).toFixed(1)} s
                  </p>
                  <pre className="mt-2 overflow-x-auto rounded-carte bg-background p-3 text-xs">
                    {JSON.stringify(r.reponse.proposition, null, 2)}
                  </pre>
                </>
              )}
            </div>
            <Button size="sm" variant="outline" className="mt-3" onClick={() => void jouer(i)}>
              Rejouer ce cas
            </Button>
          </Bloc>
        )
      })}
    </div>
  )
}
