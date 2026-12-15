import { useSearchParams } from 'react-router'

import ActionsParSemaine from '@/components/monitoring/ActionsParSemaine'
import DesignSystem from '@/components/monitoring/DesignSystem'
import JournalAgents from '@/components/monitoring/JournalAgents'
import OpportunitesParEtape from '@/components/monitoring/OpportunitesParEtape'
import EnTetePage from '@/components/commun/EnTetePage'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useCoulisses, useEstAdministrateur, type EtatDirect } from '@/hooks/useCoulisses'
import { cn } from '@/lib/utils'
import PageIntrouvable from './PageIntrouvable'

const ANNONCES = {
  etapes: 'Opportunités par étape mises à jour.',
  semaines: 'Actions faites par semaine mises à jour.',
  journal: 'Journal des agents mis à jour.',
}

type Onglet = 'suivi' | 'design-system'

/** Pastille « En direct » : état de la connexion Supabase Realtime, avec un texte (pas la couleur seule) */
function PastilleDirect({ etat }: { etat: EtatDirect }) {
  const texte = { connexion: 'Connexion au direct…', en_direct: 'En direct', coupe: 'Direct interrompu · rechargez la page' }[etat]
  return (
    <p role="status" className="inline-flex h-10 items-center gap-2 rounded-full bg-card px-4 text-sm font-medium shadow-sm">
      <span
        aria-hidden="true"
        className={cn(
          'size-2.5 rounded-full',
          etat === 'en_direct' && 'animate-pulse bg-success motion-reduce:animate-none',
          etat === 'connexion' && 'bg-muted-foreground',
          etat === 'coupe' && 'bg-destructive',
        )}
      />
      {texte}
    </p>
  )
}

/**
 * Monitoring (PRD F8, route /monitoring) : deux onglets, « Suivi en temps réel » (les Coulisses du PRD) et « Design System ».
 * Réservé aux administrateurs, vérifié par la base (est_administrateur) : un autre compte voit « Page introuvable », et la
 * base lui refuse de toute façon les données. Section retirée entièrement si VITE_SECTION_EXAMEN n'est pas activé.
 */
export default function Monitoring() {
  const admin = useEstAdministrateur()
  if (admin === undefined) {
    return (
      <p role="status" className="text-sm text-muted-foreground">
        Vérification de l’accès…
      </p>
    )
  }
  if (!admin) return <PageIntrouvable />
  return <PageMonitoring />
}

function PageMonitoring() {
  // L'onglet est dans l'adresse (?onglet=design-system) : un lien ou un rechargement retombe au bon endroit
  const [parametres, setParametres] = useSearchParams()
  const onglet: Onglet = parametres.get('onglet') === 'design-system' ? 'design-system' : 'suivi'

  return (
    <>
      <EnTetePage
        titre="Monitoring"
        description="Ce qui ne se voit pas dans l’usage normal. Visible par l’administratrice seulement."
      />
      <Tabs
        value={onglet}
        onValueChange={(v) => setParametres(v === 'suivi' ? {} : { onglet: v }, { replace: true })}
      >
        <TabsList variant="line" className="mb-6 h-auto! min-h-10 w-full justify-start gap-0 border-b border-border sm:gap-1">
          <TabsTrigger value="suivi" className="h-10 flex-none px-1.5 sm:px-3">
            Suivi en temps réel
          </TabsTrigger>
          <TabsTrigger value="design-system" className="h-10 flex-none px-1.5 sm:px-3">
            Design System
          </TabsTrigger>
        </TabsList>
        <TabsContent value="suivi">
          <SuiviTempsReel />
        </TabsContent>
        <TabsContent value="design-system">
          <DesignSystem />
        </TabsContent>
      </Tabs>
    </>
  )
}

/** Les Coulisses : 3 visualisations tenues à jour par Supabase Realtime */
function SuiviTempsReel() {
  const { etapes, semaines, journal, erreur, direct, derniereMaj } = useCoulisses()
  const annonce = derniereMaj ? ANNONCES[derniereMaj.serie] : ''
  const majLe = (serie: 'etapes' | 'semaines' | 'journal') => (derniereMaj?.serie === serie ? derniereMaj.le : undefined)

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">Mis à jour sans recharger la page quand une donnée change.</p>
        <PastilleDirect etat={direct} />
      </div>
      <p aria-live="polite" className="sr-only">
        {annonce}
      </p>
      {erreur && (
        <p role="alert" className="mb-4 text-sm text-destructive">
          Impossible de charger une partie des données : {erreur}
        </p>
      )}

      <div className="flex flex-col gap-6">
        <div className="grid gap-6 lg:grid-cols-[2fr_3fr]">
          <OpportunitesParEtape etapes={etapes} majLe={majLe('etapes')} />
          <ActionsParSemaine semaines={semaines} majLe={majLe('semaines')} />
        </div>
        <JournalAgents journal={journal} majLe={majLe('journal')} />
      </div>
    </>
  )
}
