import { useState } from 'react'

import BandeauAccueil from '@/components/tableau-de-bord/BandeauAccueil'
import AFaireAujourdhui from '@/components/tableau-de-bord/AFaireAujourdhui'
import Evolution from '@/components/tableau-de-bord/Evolution'
import IndicateursCles from '@/components/tableau-de-bord/IndicateursCles'
import MaProgression from '@/components/tableau-de-bord/MaProgression'
import PistesEnAttente from '@/components/tableau-de-bord/PistesEnAttente'
import ProchainsRendezVous from '@/components/tableau-de-bord/ProchainsRendezVous'
import {
  ajouterRelanceAujourdhui,
  marquerActionFaite,
  remettreAFaire,
  reporterAction,
  reprendreAujourdhui,
} from '@/hooks/useActions'
import { useAujourdhui } from '@/hooks/useAujourdhui'
import { useProfil } from '@/hooks/useProfil'
import { useTableauDeBord } from '@/hooks/useTableauDeBord'
import {
  actionsDuJour,
  indicateurs,
  meilleureSemaine,
  montantEnJeuParSemaine,
  pistesEnAttente,
  prochainsRendezVous,
  progressionSemaine,
  repartitionParEtape,
  type ActionDuJour,
  type Piste,
} from '@/lib/tableau-de-bord'
import { LIBELLES_ETAPE, LIBELLES_TYPE_ACTION } from '@/types/libelles'

export default function TableauDeBord() {
  const profil = useProfil()
  const aujourdHui = useAujourdhui()
  const { opportunites, echanges, actions, messages, contacts } = useTableauDeBord()
  const [derniere, setDerniere] = useState<{ texte: string; onAnnuler: () => void } | null>(null)
  const [annonce, setAnnonce] = useState('')

  // Tout est recalculé à chaque changement (pas de temps réel, pas de rechargement)
  const { enRetard, aujourdhui } = actionsDuJour(actions, messages, opportunites, aujourdHui)
  const chiffres = indicateurs(opportunites, echanges, aujourdHui)
  const pistes = pistesEnAttente(opportunites, echanges, actions, profil.delai_relance, aujourdHui)

  function libelle({ action, opportunite }: ActionDuJour) {
    return `« ${LIBELLES_TYPE_ACTION[action.type]} · ${opportunite.entreprise.nom} »`
  }

  function annulable(texte: string, id: string) {
    setDerniere({
      texte,
      onAnnuler: () => {
        remettreAFaire(id)
        setDerniere(null)
        setAnnonce('Annulé : l’action est de nouveau à faire.')
      },
    })
  }

  function ajouterPiste(piste: Piste) {
    const nom = piste.opportunite.entreprise.nom
    if (piste.genre === 'reportee') {
      reprendreAujourdhui(piste.action.id)
    } else {
      ajouterRelanceAujourdhui({
        opportunite_id: piste.opportunite.id,
        contact_id: piste.opportunite.contactPrincipal?.id ?? null,
        contexte: `${LIBELLES_ETAPE[piste.opportunite.etape]}, sans nouvelles depuis ${piste.joursSansNouvelles} jours.`,
      })
    }
    setAnnonce(`${nom} a été ajouté à vos actions du jour.`)
  }

  return (
    <>
      {/* Bandeau : bonjour + date + résumé, ajout en une phrase */}
      <BandeauAccueil
        prenom={profil.prenom}
        aujourdHui={aujourdHui}
        actionsDuJour={enRetard.length + aujourdhui.length}
        rendezVousSemaine={chiffres.rendezVousSemaine}
      />

      <div className="mt-6">
        <IndicateursCles indicateurs={chiffres} />
      </div>

      {/* Rangée 1 — les prospects (2/3 + 1/3) */}
      <div className="mt-6 grid items-start gap-6 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <AFaireAujourdhui
            enRetard={enRetard}
            aujourdhui={aujourdhui}
            contacts={contacts}
            aujourdHui={aujourdHui}
            derniere={derniere}
            onFaite={(el) => {
              marquerActionFaite(el.action.id)
              annulable(`${libelle(el)} est faite et rejoint l’historique.`, el.action.id)
            }}
            onReporter={(el) => {
              reporterAction(el.action.id)
              annulable(`${libelle(el)} est reportée dans les pistes en attente.`, el.action.id)
            }}
          />
        </div>
        <div className="flex min-w-0 flex-col gap-6">
          <ProchainsRendezVous rendezVous={prochainsRendezVous(echanges, opportunites, aujourdHui)} />
          <PistesEnAttente pistes={pistes} delaiJours={profil.delai_relance} onAjouter={ajouterPiste} />
        </div>
      </div>

      {/* Rangée 2 — les stats (1/3 + 2/3), blocs de même hauteur */}
      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <MaProgression
          semaine={progressionSemaine(actions, aujourdHui)}
          meilleure={meilleureSemaine(actions, aujourdHui)}
        />
        <div className="min-w-0 xl:col-span-2">
          <Evolution
            semaines={montantEnJeuParSemaine(opportunites, aujourdHui)}
            repartition={repartitionParEtape(opportunites)}
          />
        </div>
      </div>

      <p aria-live="polite" className="sr-only">
        {annonce}
      </p>
    </>
  )
}
