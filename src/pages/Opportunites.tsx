import { useState } from 'react'

import AjoutEnUnePhrase from '@/components/commun/AjoutEnUnePhrase'
import EnTetePage from '@/components/commun/EnTetePage'
import DialogueChangementEtape, { type DemandeChangement } from '@/components/opportunites/DialogueChangementEtape'
import FiltresOpportunites from '@/components/opportunites/FiltresOpportunites'
import Kanban from '@/components/opportunites/Kanban'
import ListeParEtape from '@/components/opportunites/ListeParEtape'
import { Button } from '@/components/ui/button'
import { chargerDonneesTest } from '@/data/donneesTest'
import { tables } from '@/data/memoire'
import { useIsMobile } from '@/hooks/use-mobile'
import { useChargement } from '@/hooks/useChargement'
import { useOpportunites, type InfosPasPourCetteFois } from '@/hooks/useOpportunites'
import { FILTRES_PAR_DEFAUT, scoreCorrespond, type Filtres } from '@/lib/filtres-opportunites'
import { euros } from '@/lib/format'
import { demandeConfirmation, ETAPES_EN_JEU, totalMontant } from '@/lib/opportunites'
import type { Etape } from '@/types/database'
import { LIBELLES_ETAPE } from '@/types/libelles'
import type { OpportuniteDetaillee } from '@/types/vues'

/** Chargement des données de test (développement uniquement), avec message de résultat */
function useChargerDonneesTest(quoi: 'tout' | 'porteur') {
  const [envoi, setEnvoi] = useState(false)
  const [message, setMessage] = useState('')

  async function charger() {
    setEnvoi(true)
    setMessage('')
    try {
      await chargerDonneesTest(quoi)
      setMessage('Données de test chargées.')
    } catch (erreur) {
      setMessage(erreur instanceof Error ? erreur.message : 'Le chargement a échoué.')
    } finally {
      setEnvoi(false)
    }
  }
  return { envoi, message, charger }
}

/** Aucune opportunité : on invite à ajouter un prospect (et, en développement, à charger les données de test) */
function AucuneOpportunite() {
  const { envoi, message, charger } = useChargerDonneesTest('tout')
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-carte bg-card px-4 py-3 text-sm shadow-xs">
      <p>Aucune opportunité pour l’instant. Ajoutez votre premier prospect en une phrase, juste au-dessus.</p>
      {import.meta.env.DEV && (
        <Button size="sm" variant="outline" disabled={envoi} onClick={charger}>
          {envoi ? 'Chargement…' : 'Charger les données de test'}
        </Button>
      )}
      <p aria-live="polite" className="w-full text-xs text-muted-foreground empty:hidden">
        {message}
      </p>
    </div>
  )
}

/** Développement : ajoute le porteur de projet de test (carte sans entreprise) à un compte déjà rempli */
function AjouterPorteurDeTest() {
  const { envoi, message, charger } = useChargerDonneesTest('porteur')
  return (
    <p className="flex items-center gap-2">
      <Button size="sm" variant="link" disabled={envoi} onClick={charger}>
        <span>{envoi ? 'Chargement…' : 'Ajouter le porteur de projet de test'}</span>
      </Button>
      <span aria-live="polite">{message}</span>
    </p>
  )
}

export default function Opportunites() {
  const { opportunites, changerEtape } = useOpportunites()
  const chargement = useChargement(tables.opportunites, tables.entreprises, tables.contacts, tables.postes, tables.actions)
  const surTelephone = useIsMobile()
  const [filtres, setFiltres] = useState<Filtres>(FILTRES_PAR_DEFAUT)
  const [demande, setDemande] = useState<DemandeChangement | null>(null)
  const [annonce, setAnnonce] = useState('')

  const affichees = opportunites.filter(
    (o) =>
      (filtres.offre === 'tous' || (o.offre_id ?? 'sans') === filtres.offre) &&
      (filtres.typeCible === 'tous' || o.typeCible === filtres.typeCible) &&
      scoreCorrespond(o.score, filtres.score),
  )
  const montantEnJeu = totalMontant(affichees.filter((o) => ETAPES_EN_JEU.includes(o.etape)))

  function appliquer(opportunite: OpportuniteDetaillee, etape: Etape, infos?: InfosPasPourCetteFois) {
    changerEtape(opportunite.id, etape, infos)
    setAnnonce(`${opportunite.nom} est maintenant dans « ${LIBELLES_ETAPE[etape]} ».`)
  }

  function demanderChangement(opportunite: OpportuniteDetaillee, etape: Etape) {
    if (demandeConfirmation(etape)) setDemande({ opportunite, etape })
    else appliquer(opportunite, etape)
  }

  return (
    <>
      <EnTetePage titre="Opportunités" description="Chaque échange vous rapproche de votre prochain contrat." />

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

      {chargement === 'chargement' ? (
        <p role="status" className="py-10 text-center text-sm text-muted-foreground">
          Chargement de vos opportunités…
        </p>
      ) : (
        <>
          {chargement === 'pret' && opportunites.length === 0 && <AucuneOpportunite />}
          {surTelephone ? (
            <ListeParEtape opportunites={affichees} onDemanderChangement={demanderChangement} />
          ) : (
            <Kanban opportunites={affichees} onDemanderChangement={demanderChangement} />
          )}
        </>
      )}

      <footer className="mt-4 flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
        <p className="hidden md:block">Glissez une carte ou utilisez « ⋯ › Déplacer vers… ».</p>
        <p>Score : priorité suggérée, sur 100.</p>
        {import.meta.env.DEV && opportunites.length > 0 && !opportunites.some((o) => !o.entreprise) && (
          <AjouterPorteurDeTest />
        )}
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
