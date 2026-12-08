import { useState } from 'react'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CRITERES_AFFINAGE, CRITERES_PAR_OFFRE } from '@/lib/criteres'
import type { Critere, Offre } from '@/types/database'
import LigneCritere from './LigneCritere'

/** Cible d'une offre : type de client et besoin repéré (les seuls critères du parcours de démarrage) */
const CIBLE = CRITERES_PAR_OFFRE.filter((c) => !CRITERES_AFFINAGE.includes(c))

interface OngletsClientIdealProps {
  offres: Offre[]
  criteres: Critere[]
  annoncer: (message: string) => void
  /**
   * Paramètres : critères « Pour affiner » et étoile « prioritaire ».
   * Parcours de démarrage : la cible seulement, sans étoile.
   */
  complet: boolean
}

/**
 * Client idéal, une offre par onglet. Un point signale l'onglet d'une offre qui n'a encore aucun critère.
 * Utilisé par les Paramètres et par le parcours de démarrage.
 */
export default function OngletsClientIdeal({ offres, criteres, annoncer, complet }: OngletsClientIdealProps) {
  const [ongletChoisi, setOngletChoisi] = useState<string | null>(null)
  // L'onglet choisi peut avoir disparu (offre retirée) : on revient au premier
  const onglet = offres.some((o) => o.id === ongletChoisi) ? ongletChoisi! : (offres[0]?.id ?? '')
  const sansCritere = (offre: Offre) => !criteres.some((c) => c.offre_id === offre.id)

  return (
    <Tabs value={onglet} onValueChange={setOngletChoisi}>
      {/* Une seule ligne, même avec 5 offres : un nom trop long est coupé (« … »), complet au survol et pour les lecteurs d'écran */}
      <TabsList variant="line" className="h-auto! min-h-10 w-full justify-start gap-0 border-b border-border sm:gap-1">
        {offres.map((offre) => (
          <TabsTrigger
            key={offre.id}
            value={offre.id}
            title={offre.nom}
            className="h-10 max-w-48 min-w-0 flex-initial px-1.5 sm:px-3"
          >
            <span className="truncate">{offre.nom}</span>
            {sansCritere(offre) && (
              <>
                <span aria-hidden="true" title="Aucun critère" className="size-2 shrink-0 rounded-full bg-accent-text" />
                <span className="sr-only">(aucun critère)</span>
              </>
            )}
          </TabsTrigger>
        ))}
      </TabsList>

      {offres.map((offre) => (
        <TabsContent key={offre.id} value={offre.id} className="pt-5">
          {sansCritere(offre) && complet && (
            <p className="mb-4 text-sm text-muted-foreground">
              Aucun critère pour cette offre : ses cartes sont notées avec la zone seulement.
            </p>
          )}
          <div className="flex flex-col gap-4">
            {CIBLE.map((critere) => (
              <LigneCritere
                key={critere}
                offreId={offre.id}
                critere={critere}
                criteres={criteres}
                annoncer={annoncer}
                avecEtoile={complet}
              />
            ))}
          </div>

          {complet && (
            <>
              <h3 className="mt-6 mb-1 font-heading text-sm font-semibold text-muted-foreground">Pour affiner (facultatif)</h3>
              <div className="flex flex-col gap-4 rounded-carte bg-background p-4">
                {CRITERES_AFFINAGE.map((critere) => (
                  <LigneCritere key={critere} offreId={offre.id} critere={critere} criteres={criteres} annoncer={annoncer} />
                ))}
              </div>
            </>
          )}
        </TabsContent>
      ))}
    </Tabs>
  )
}
