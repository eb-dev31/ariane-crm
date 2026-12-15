import { Link } from 'react-router'
import { ArrowSquareOutIcon, CalendarPlusIcon, DotsThreeOutlineIcon } from '@phosphor-icons/react'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { Etape } from '@/types/database'
import { LIBELLES_ETAPE, ORDRE_ETAPES } from '@/types/libelles'
import type { OpportuniteDetaillee } from '@/types/vues'

interface MenuCarteProps {
  opportunite: OpportuniteDetaillee
  onDeplacer: (etape: Etape) => void
  /** Carte « Pas pour cette fois » : programmer (ou modifier) la relance */
  onRelance?: () => void
  /** Sur téléphone : liste à plat « Changer d'étape » au lieu d'un sous-menu */
  aPlat?: boolean
}

/** Menu « ⋯ » d'une carte : ouvrir la fiche, déplacer vers une autre étape (alternative au glisser-déposer) */
export default function MenuCarte({ opportunite, onDeplacer, onRelance, aPlat = false }: MenuCarteProps) {
  const autresEtapes = ORDRE_ETAPES.filter((e) => e !== opportunite.etape)
  const elements = autresEtapes.map((etape) => (
    <DropdownMenuItem key={etape} onSelect={() => onDeplacer(etape)} className="min-h-10">
      {LIBELLES_ETAPE[etape]}
    </DropdownMenuItem>
  ))

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          // Contour : on voit tout de suite que c'est un bouton
          className="-mt-1 -mr-1 size-10 shrink-0 rounded-full border-violet-texte/45 bg-card text-violet-texte hover:bg-violet-pastel hover:text-violet-texte"
          aria-label={`Plus d’actions pour ${opportunite.nom}`}
        >
          <DotsThreeOutlineIcon aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuItem asChild className="min-h-10 gap-2.5">
          <Link to={opportunite.lienFiche} state={{ depuis: 'opportunites' }}>
            <ArrowSquareOutIcon aria-hidden="true" />
            Ouvrir la fiche
          </Link>
        </DropdownMenuItem>
        {onRelance && (
          <DropdownMenuItem onSelect={onRelance} className="min-h-10 gap-2.5">
            <CalendarPlusIcon aria-hidden="true" />
            {opportunite.date_recontact ? 'Modifier la relance…' : 'Programmer une relance…'}
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        {aPlat ? (
          <>
            <DropdownMenuLabel className="text-xs text-muted-foreground">Changer d’étape</DropdownMenuLabel>
            {elements}
          </>
        ) : (
          <DropdownMenuSub>
            <DropdownMenuSubTrigger className="min-h-10">Déplacer vers…</DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="w-52">{elements}</DropdownMenuSubContent>
          </DropdownMenuSub>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
