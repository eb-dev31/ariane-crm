import { grouperParEtape, totalMontant } from '@/lib/opportunites'
import type { Etape } from '@/types/database'
import { ORDRE_ETAPES } from '@/types/libelles'
import type { OpportuniteDetaillee } from '@/types/vues'
import CarteOpportunite from './CarteOpportunite'
import { EnTeteColonne } from './ColonneKanban'

interface ListeParEtapeProps {
  opportunites: OpportuniteDetaillee[]
  onDemanderChangement: (opportunite: OpportuniteDetaillee, etape: Etape) => void
}

/** Sur téléphone : une liste par étape, et le menu « ⋯ › Changer d'étape » à la place du glisser-déposer */
export default function ListeParEtape({ opportunites, onDemanderChangement }: ListeParEtapeProps) {
  const groupes = grouperParEtape(opportunites)
  return (
    <div className="flex flex-col gap-6">
      {ORDRE_ETAPES.map((etape) => (
        <section key={etape} aria-labelledby={`colonne-${etape}`}>
          <EnTeteColonne etape={etape} nombre={groupes[etape].length} total={totalMontant(groupes[etape])} />
          {groupes[etape].length > 0 ? (
            <ul className="flex flex-col gap-3">
              {groupes[etape].map((o) => (
                <li key={o.id}>
                  <CarteOpportunite opportunite={o} menuAPlat onDeplacer={(e) => onDemanderChangement(o, e)} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">Aucune opportunité</p>
          )}
        </section>
      ))}
    </div>
  )
}
