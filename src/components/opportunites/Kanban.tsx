import { useState, type PointerEventHandler } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useDraggable,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'

import { cn } from '@/lib/utils'
import { grouperParEtape, totalMontant } from '@/lib/opportunites'
import type { Etape } from '@/types/database'
import { LIBELLES_ETAPE, ORDRE_ETAPES } from '@/types/libelles'
import type { OpportuniteDetaillee } from '@/types/vues'
import CarteOpportunite from './CarteOpportunite'
import ColonneKanban from './ColonneKanban'

interface KanbanProps {
  opportunites: OpportuniteDetaillee[]
  onDemanderChangement: (opportunite: OpportuniteDetaillee, etape: Etape) => void
}

function CarteDeplacable({
  opportunite,
  onDemanderChangement,
}: { opportunite: OpportuniteDetaillee } & Pick<KanbanProps, 'onDemanderChangement'>) {
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: opportunite.id })
  return (
    <li>
      <CarteOpportunite
        ref={setNodeRef}
        opportunite={opportunite}
        onDeplacer={(etape) => onDemanderChangement(opportunite, etape)}
        // Glisser à la souris ; au clavier, le menu « ⋯ › Déplacer vers… » prend le relais
        onPointerDown={listeners?.onPointerDown as PointerEventHandler<HTMLElement> | undefined}
        className={cn('cursor-grab touch-none active:cursor-grabbing', isDragging && 'opacity-40')}
      />
    </li>
  )
}

/** Kanban à 6 colonnes avec glisser-déposer (ordinateur et tablette) */
export default function Kanban({ opportunites, onDemanderChangement }: KanbanProps) {
  const [enCours, setEnCours] = useState<OpportuniteDetaillee | null>(null)
  // 8 px de mouvement avant de commencer à glisser : un simple clic ouvre toujours le lien ou le menu
  const capteurs = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }))
  const groupes = grouperParEtape(opportunites)

  const nomDe = (id: string | number) => opportunites.find((o) => o.id === id)?.nom ?? 'La carte'
  const etapeDe = (id: string | number) => LIBELLES_ETAPE[id as Etape]

  // Annonces en français pour les lecteurs d'écran
  const annonces: Announcements = {
    onDragStart: ({ active }) => `${nomDe(active.id)} est en cours de déplacement.`,
    onDragOver: ({ active, over }) =>
      over ? `${nomDe(active.id)} est au-dessus de la colonne ${etapeDe(over.id)}.` : undefined,
    onDragEnd: ({ active, over }) =>
      over ? `${nomDe(active.id)} a été déposée dans ${etapeDe(over.id)}.` : `${nomDe(active.id)} n’a pas été déplacée.`,
    onDragCancel: ({ active }) => `Déplacement annulé : ${nomDe(active.id)} reste à sa place.`,
  }

  function debut({ active }: DragStartEvent) {
    setEnCours(opportunites.find((o) => o.id === active.id) ?? null)
  }

  function fin({ active, over }: DragEndEvent) {
    setEnCours(null)
    const opportunite = opportunites.find((o) => o.id === active.id)
    const etape = over?.id as Etape | undefined
    if (opportunite && etape && etape !== opportunite.etape) onDemanderChangement(opportunite, etape)
  }

  return (
    <DndContext
      sensors={capteurs}
      onDragStart={debut}
      onDragEnd={fin}
      onDragCancel={() => setEnCours(null)}
      accessibility={{ announcements: annonces }}
    >
      {/* relative : les textes sr-only (position absolue) restent dans la zone de défilement au lieu d'élargir la page.
          pt-2 / -mt-2 : place pour le contour pointillé d'une colonne survolée, sinon coupé en haut par le défilement */}
      <div className="relative -mx-4 -mt-2 overflow-x-auto px-4 pt-2 pb-3 md:-mx-8 md:px-8">
        <div className="flex min-w-max items-start gap-4">
          {ORDRE_ETAPES.map((etape) => (
            <ColonneKanban key={etape} etape={etape} nombre={groupes[etape].length} total={totalMontant(groupes[etape])}>
              {groupes[etape].map((o) => (
                <CarteDeplacable key={o.id} opportunite={o} onDemanderChangement={onDemanderChangement} />
              ))}
            </ColonneKanban>
          ))}
        </div>
      </div>
      <DragOverlay>
        {enCours && (
          <CarteOpportunite opportunite={enCours} onDeplacer={() => {}} fantome className="w-56 cursor-grabbing" />
        )}
      </DragOverlay>
    </DndContext>
  )
}
