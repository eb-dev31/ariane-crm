import { useState } from 'react'

import AjoutEnUnePhrase from '@/components/commun/AjoutEnUnePhrase'
import EnTetePage from '@/components/commun/EnTetePage'
import ObjectifMois from '@/components/commun/ObjectifMois'
import DialogueChangementEtape, { type DemandeChangement } from '@/components/opportunites/DialogueChangementEtape'
import FiltresOpportunites from '@/components/opportunites/FiltresOpportunites'
import Kanban from '@/components/opportunites/Kanban'
import ListeParEtape from '@/components/opportunites/ListeParEtape'
import { useIsMobile } from '@/hooks/use-mobile'
import { useAujourdhui } from '@/hooks/useAujourdhui'
import { useOpportunites, type InfosPasPourCetteFois } from '@/hooks/useOpportunites'
import { useReglages } from '@/hooks/useReglages'
import { FILTRES_PAR_DEFAUT, scoreCorrespond, type Filtres } from '@/lib/filtres-opportunites'
import { euros } from '@/lib/format'
import { demandeConfirmation, ETAPES_EN_JEU, totalMontant } from '@/lib/opportunites'
import type { Etape } from '@/types/database'
import { LIBELLES_ETAPE } from '@/types/libelles'
import type { OpportuniteDetaillee } from '@/types/vues'

export default function Opportunites() {
  const { opportunites, changerEtape } = useOpportunites()
  const reglages = useReglages()
  const surTelephone = useIsMobile()
  const [filtres, setFiltres] = useState<Filtres>(FILTRES_PAR_DEFAUT)
  const [demande, setDemande] = useState<DemandeChangement | null>(null)
  const [annonce, setAnnonce] = useState('')

  const affichees = opportunites.filter(
    (o) =>
      (filtres.typeCible === 'tous' || o.entreprise.type_cible === filtres.typeCible) &&
      scoreCorrespond(o.score, filtres.score),
  )
  const montantEnJeu = totalMontant(affichees.filter((o) => ETAPES_EN_JEU.includes(o.etape)))

  // Objectif du mois : prospects ajoutés depuis le 1er du mois
  const aujourdHui = useAujourdhui()
  const debutDuMois = new Date(aujourdHui.getFullYear(), aujourdHui.getMonth(), 1)
  const ajoutesCeMois = opportunites.filter((o) => new Date(o.created_at) >= debutDuMois).length

  function appliquer(opportunite: OpportuniteDetaillee, etape: Etape, infos?: InfosPasPourCetteFois) {
    changerEtape(opportunite.id, etape, infos)
    setAnnonce(`${opportunite.entreprise.nom} est maintenant dans « ${LIBELLES_ETAPE[etape]} ».`)
  }

  function demanderChangement(opportunite: OpportuniteDetaillee, etape: Etape) {
    if (demandeConfirmation(etape)) setDemande({ opportunite, etape })
    else appliquer(opportunite, etape)
  }

  return (
    <>
      <EnTetePage titre="Opportunités" description="Chaque échange vous rapproche de votre prochain contrat.">
        {reglages.objectif_mois && (
          <ObjectifMois valeur={ajoutesCeMois} objectif={reglages.objectif_mois} unite="prospects ajoutés" />
        )}
      </EnTetePage>

      <AjoutEnUnePhrase exemple="Studio Alto, agence web à Albi, cherche un renfort pour des refontes, rappeler jeudi" />

      <div className="mt-6 mb-5 flex flex-wrap items-center justify-between gap-4">
        <FiltresOpportunites filtres={filtres} onChange={setFiltres} />
        <p className="flex items-baseline gap-4 text-sm">
          <span className="font-semibold">
            {affichees.length} opportunité{affichees.length > 1 ? 's' : ''}
          </span>
          <span aria-hidden="true" className="h-5 w-px self-center bg-border" />
          <span>
            <span className="text-xl font-bold">{euros(montantEnJeu)}</span>{' '}
            <span className="text-muted-foreground">montant en jeu</span>
          </span>
        </p>
      </div>

      {surTelephone ? (
        <ListeParEtape opportunites={affichees} onDemanderChangement={demanderChangement} />
      ) : (
        <Kanban opportunites={affichees} onDemanderChangement={demanderChangement} />
      )}

      <footer className="mt-4 flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
        <p className="hidden md:block">Glissez une carte ou utilisez « ⋯ › Déplacer vers… ».</p>
        <p>Score : priorité suggérée, sur 100.</p>
      </footer>

      <p aria-live="polite" className="sr-only">
        {annonce}
      </p>

      <DialogueChangementEtape
        demande={demande}
        onAnnuler={() => setDemande(null)}
        onConfirmer={(d, infos) => {
          setDemande(null)
          appliquer(d.opportunite, d.etape, infos)
        }}
      />
    </>
  )
}
