import { useState } from 'react'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CRITERES_AFFINAGE, CRITERES_PAR_OFFRE } from '@/lib/criteres'
import type { Critere, Offre } from '@/types/database'
import Bloc from '@/components/commun/Bloc'
import LigneCritere from './LigneCritere'

interface BlocClientIdealProps {
  offres: Offre[]
  criteres: Critere[]
  annoncer: (message: string) => void
}

const CIBLE = CRITERES_PAR_OFFRE.filter((c) => !CRITERES_AFFINAGE.includes(c))

/**
 * Client idéal, une offre par onglet : sa cible (type de client, besoin repéré), puis les critères pour affiner.
 * Un point signale l'onglet d'une offre qui n'a encore aucun critère.
 */
export default function BlocClientIdeal({ offres, criteres, annoncer }: BlocClientIdealProps) {
  const [ongletChoisi, setOngletChoisi] = useState<string | null>(null)
  // L'onglet choisi peut avoir disparu (offre retirée) : on revient au premier
  const onglet = offres.some((o) => o.id === ongletChoisi) ? ongletChoisi! : (offres[0]?.id ?? '')
  const sansCritere = (offre: Offre) => !criteres.some((c) => c.offre_id === offre.id)

  return (
    <Bloc id="bloc-client-ideal" titre="Client idéal">
      <p className="-mt-2 mb-2 text-sm text-muted-foreground">
        Pour chaque offre, les clients qui vous correspondent le mieux. Cochez une valeur pour l’accepter (la moitié des
        points du critère), ajoutez l’étoile pour la rendre prioritaire (tous les points).
      </p>

      <Tabs value={onglet} onValueChange={setOngletChoisi}>
        <TabsList variant="line" className="h-auto! min-h-10 w-full flex-wrap justify-start gap-0 border-b border-border sm:gap-1">
          {offres.map((offre) => (
            <TabsTrigger key={offre.id} value={offre.id} className="h-10 flex-none px-1.5 sm:px-3">
              {offre.nom}
              {sansCritere(offre) && (
                <>
                  <span aria-hidden="true" title="Aucun critère" className="size-2 rounded-full bg-accent-text" />
                  <span className="sr-only">(aucun critère)</span>
                </>
              )}
            </TabsTrigger>
          ))}
        </TabsList>

        {offres.map((offre) => (
          <TabsContent key={offre.id} value={offre.id} className="pt-5">
            {sansCritere(offre) && (
              <p className="mb-4 text-sm text-muted-foreground">
                Aucun critère pour cette offre : ses cartes sont notées avec la zone seulement.
              </p>
            )}
            <div className="flex flex-col gap-4">
              {CIBLE.map((critere) => (
                <LigneCritere key={critere} offreId={offre.id} critere={critere} criteres={criteres} annoncer={annoncer} />
              ))}
            </div>

            <h3 className="mt-6 mb-1 font-heading text-sm font-semibold text-muted-foreground">Pour affiner (facultatif)</h3>
            <div className="flex flex-col gap-4 rounded-carte bg-background p-4">
              {CRITERES_AFFINAGE.map((critere) => (
                <LigneCritere key={critere} offreId={offre.id} critere={critere} criteres={criteres} annoncer={annoncer} />
              ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </Bloc>
  )
}
