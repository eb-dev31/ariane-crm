import { useEffect, useState } from 'react'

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
import { tables } from '@/data/memoire'
import { useChargement } from '@/hooks/useChargement'
import { useProfil, useProfilCharge } from '@/hooks/useProfil'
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
  const profilCharge = useProfilCharge()
  const aujourdHui = useAujourdhui()
  const chargement = useChargement(
    tables.opportunites,
    tables.entreprises,
    tables.contacts,
    tables.postes,
    tables.actions,
    tables.messages,
    tables.echanges,
  )

  // Mise à jour à l'ouverture (pas de temps réel) : l'automatisation peut avoir préparé
  // de nouvelles actions et de nouveaux brouillons depuis le dernier chargement
  useEffect(() => {
    for (const table of [tables.actions, tables.messages, tables.echanges]) {
      if (table.etat() === 'pret') void table.recharger()
    }
  }, [])
  const { opportunites, echanges, actions, messages, contacts } = useTableauDeBord()
  const [derniere, setDerniere] = useState<{ texte: string; onAnnuler: () => void } | null>(null)
  const [annonce, setAnnonce] = useState('')

  // Tout est recalculé à chaque changement (pas de temps réel, pas de rechargement)
  const { enRetard, aujourdhui } = actionsDuJour(actions, messages, opportunites, aujourdHui)
  const chiffres = indicateurs(opportunites, echanges, aujourdHui)
  const pistes = pistesEnAttente(opportunites, echanges, actions, profil.delai_relance, aujourdHui)

  function libelle({ action, opportunite }: ActionDuJour) {
    return `« ${LIBELLES_TYPE_ACTION[action.type]} · ${opportunite.nom} »`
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
    const nom = piste.opportunite.nom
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

  // Premier chargement seulement : une relecture à l'ouverture garde l'écran affiché
  if ((chargement === 'chargement' && opportunites.length === 0 && actions.length === 0) || !profilCharge) {
    return (
      <p role="status" className="py-10 text-center text-sm text-muted-foreground">
        Chargement de votre tableau de bord…
      </p>
    )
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
          <ProchainsRendezVous rendezVous={prochainsRendezVous(echanges, opportunites, aujourdHui)} onAnnonce={setAnnonce} />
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
