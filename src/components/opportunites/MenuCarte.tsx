import { Link } from 'react-router'
import { ArrowSquareOutIcon, DotsThreeIcon } from '@phosphor-icons/react'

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
  /** Sur téléphone : liste à plat « Changer d'étape » au lieu d'un sous-menu */
  aPlat?: boolean
}

/** Menu « ⋯ » d'une carte : ouvrir la fiche, déplacer vers une autre étape (alternative au glisser-déposer) */
export default function MenuCarte({ opportunite, onDeplacer, aPlat = false }: MenuCarteProps) {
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
          variant="ghost"
          size="icon"
          className="-mt-1.5 -mr-2 size-10 shrink-0 text-muted-foreground"
          aria-label={`Plus d’actions pour ${opportunite.entreprise.nom}`}
        >
          <DotsThreeIcon weight="bold" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuItem asChild className="min-h-10 gap-2.5">
          <Link to={`/prospects/${opportunite.entreprise_id}`} state={{ depuis: 'opportunites' }}>
            <ArrowSquareOutIcon aria-hidden="true" />
            Ouvrir la fiche
          </Link>
        </DropdownMenuItem>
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
