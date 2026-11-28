import type { ReactNode } from 'react'
import { useDroppable } from '@dnd-kit/core'
import { PlusIcon } from '@phosphor-icons/react'

import { ID_AJOUT_UNE_PHRASE } from '@/components/commun/AjoutEnUnePhrase'
import { Button } from '@/components/ui/button'
import { COULEURS_ETAPE } from '@/lib/couleurs'
import { euros } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Etape } from '@/types/database'
import { LIBELLES_ETAPE } from '@/types/libelles'

interface ColonneKanbanProps {
  etape: Etape
  nombre: number
  total: number
  children: ReactNode
}

/** Place le curseur dans le champ « Ajouter un prospect en une phrase » en haut de page */
function allerAuChampAjout() {
  const champ = document.getElementById(ID_AJOUT_UNE_PHRASE)
  champ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  champ?.focus({ preventScroll: true })
}

/**
 * En-tête de colonne sur le fond pastel de l'étape, texte foncé assorti (contraste AA).
 * Mêmes couleurs que « Opportunités par étape » du tableau de bord.
 */
export function EnTeteColonne({ etape, nombre, total }: Omit<ColonneKanbanProps, 'children'>) {
  return (
    <header className={cn('mb-3 rounded-carte px-3 py-2.5', COULEURS_ETAPE[etape].etiquette)}>
      <div className="flex items-center justify-between gap-2">
        <h2 id={`colonne-${etape}`} className="text-sm font-semibold">
          {LIBELLES_ETAPE[etape]}
        </h2>
        <span className="rounded-full bg-card px-2 text-xs font-semibold text-foreground">
          {nombre}
          <span className="sr-only"> opportunité{nombre > 1 ? 's' : ''}</span>
        </span>
      </div>
      <p className="mt-0.5 text-xs font-medium">{euros(total)}</p>
    </header>
  )
}

/** Colonne du kanban : zone où l'on peut déposer une carte */
export default function ColonneKanban({ etape, nombre, total, children }: ColonneKanbanProps) {
  const { setNodeRef, isOver } = useDroppable({ id: etape })

  return (
    <section
      ref={setNodeRef}
      aria-labelledby={`colonne-${etape}`}
      className={cn(
        'flex w-62 shrink-0 flex-col rounded-lg bg-card p-3 shadow-sm transition-shadow',
        // Colonne survolée pendant un glisser-déposer : contour violet (celui du menu) en pointillé
        isOver && 'outline-2 outline-offset-2 outline-violet/40 outline-dashed',
      )}
    >
      <EnTeteColonne etape={etape} nombre={nombre} total={total} />
      {nombre > 0 ? (
        <ul className="flex flex-col gap-3">{children}</ul>
      ) : (
        <p className="py-4 text-center text-xs text-muted-foreground">Aucune opportunité</p>
      )}
      <Button size="sm" variant="pointille" onClick={allerAuChampAjout} className="mt-3 w-full">
        <PlusIcon aria-hidden="true" size={12} />
        Ajouter une opportunité
      </Button>
    </section>
  )
}
