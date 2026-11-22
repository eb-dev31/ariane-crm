import type { ReactNode } from 'react'
import { useDroppable } from '@dnd-kit/core'
import { PlusIcon } from '@phosphor-icons/react'

import { ID_AJOUT_UNE_PHRASE } from '@/components/commun/AjoutEnUnePhrase'
import { Button } from '@/components/ui/button'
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

/** En-tête de colonne (libellé, compteur, total) */
export function EnTeteColonne({ etape, nombre, total }: Omit<ColonneKanbanProps, 'children'>) {
  return (
    <header className="mb-3 border-b border-border pb-2.5">
      <div className="flex items-center justify-between gap-2">
        <h2 id={`colonne-${etape}`} className="text-sm font-semibold">
          {LIBELLES_ETAPE[etape]}
        </h2>
        <span className="rounded-md bg-card px-1.5 text-xs font-semibold">
          {nombre}
          <span className="sr-only"> opportunité{nombre > 1 ? 's' : ''}</span>
        </span>
      </div>
      <p className="mt-0.5 text-xs text-muted-foreground">{euros(total)}</p>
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
        'flex w-62 shrink-0 flex-col rounded-lg bg-secondary p-3 transition-shadow',
        isOver && 'ring-2 ring-foreground/25',
      )}
    >
      <EnTeteColonne etape={etape} nombre={nombre} total={total} />
      {nombre > 0 ? (
        <ul className="flex flex-col gap-3">{children}</ul>
      ) : (
        <p className="py-4 text-center text-xs text-muted-foreground">Aucune opportunité</p>
      )}
      <Button
        variant="ghost"
        onClick={allerAuChampAjout}
        className="mt-2 h-10 justify-start gap-1.5 px-2 text-muted-foreground"
      >
        <PlusIcon aria-hidden="true" />
        Ajouter une opportunité
      </Button>
    </section>
  )
}
