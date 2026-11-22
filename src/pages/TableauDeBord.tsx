import { useState } from 'react'

import AjoutEnUnePhrase from '@/components/commun/AjoutEnUnePhrase'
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
import { useReglages } from '@/hooks/useReglages'
import { useTableauDeBord } from '@/hooks/useTableauDeBord'
import { dateLongue, jourISO } from '@/lib/dates'
import { joursActifsDAffilee } from '@/lib/progression'
import {
  actionsDuJour,
  ajoutesCeMois,
  indicateurs,
  montantEnJeuParSemaine,
  pistesEnAttente,
  prochainsRendezVous,
  progressionSemaine,
  repartitionParEtape,
  type ActionDuJour,
  type Piste,
} from '@/lib/tableau-de-bord'
import { LIBELLES_ETAPE, LIBELLES_TYPE_ACTION } from '@/types/libelles'

const FORMAT_MOIS = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' })

export default function TableauDeBord() {
  const reglages = useReglages()
  const aujourdHui = useAujourdhui()
  const { opportunites, echanges, actions, contacts } = useTableauDeBord()
  const [derniere, setDerniere] = useState<{ texte: string; onAnnuler: () => void } | null>(null)
  const [annonce, setAnnonce] = useState('')

  // Tout est recalculé à chaque changement (pas de temps réel, pas de rechargement)
  const { enRetard, aujourdhui } = actionsDuJour(actions, opportunites, aujourdHui)
  const pistes = pistesEnAttente(opportunites, echanges, actions, reglages.delai_relance, aujourdHui)
  const mois = FORMAT_MOIS.format(aujourdHui)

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
      {/* En-tête : bonjour + date, ajout en une phrase */}
      <div className="mb-6 grid items-center gap-4 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-10">
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
            Bonjour {reglages.prenom_affiche ?? ''}
          </h1>
          <p className="mt-1 text-muted-foreground">
            <time dateTime={jourISO(aujourdHui)}>{dateLongue(aujourdHui)}</time>
          </p>
        </div>
        <AjoutEnUnePhrase exemple="Rencontré Julie, gérante de la boulangerie Maison Rivage à Montauban, veut un site pour le printemps" />
      </div>

      <IndicateursCles indicateurs={indicateurs(opportunites, echanges, aujourdHui)} />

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
          <PistesEnAttente pistes={pistes} delaiJours={reglages.delai_relance} onAjouter={ajouterPiste} />
        </div>
      </div>

      {/* Rangée 2 — les stats (1/3 + 2/3) */}
      <div className="mt-6 grid items-start gap-6 xl:grid-cols-3">
        <MaProgression
          mois={mois.charAt(0).toUpperCase() + mois.slice(1)}
          objectif={
            reglages.objectif_mois
              ? { valeur: ajoutesCeMois(opportunites, aujourdHui), cible: reglages.objectif_mois, unite: 'prospects ajoutés' }
              : null
          }
          semaine={progressionSemaine(actions, aujourdHui)}
          joursActifs={joursActifsDAffilee(echanges, actions, aujourdHui)}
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
