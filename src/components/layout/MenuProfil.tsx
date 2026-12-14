import { Link, useNavigate } from 'react-router'
import { GearSixIcon, SignOutIcon } from '@phosphor-icons/react'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { initiales as initialesDe } from '@/lib/format'
import { supabase } from '@/lib/supabase'

/** Avatar à initiales en haut à droite, avec le menu Paramètres / Se déconnecter */
export default function MenuProfil({ nom }: { nom: string }) {
  const naviguer = useNavigate()
  const initiales = initialesDe(nom)

  async function seDeconnecter() {
    await supabase.auth.signOut()
    naviguer('/connexion', { replace: true })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Votre compte"
        className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full bg-orange-pastel text-sm font-semibold text-orange-texte shadow-xs ring-2 ring-card"
      >
        <span aria-hidden="true">{initiales}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="px-3 py-2">
          <span className="block text-sm font-semibold text-foreground">{nom}</span>
          <span className="block text-xs font-normal text-muted-foreground">Freelance web</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="min-h-10 gap-2.5 px-3">
          <Link to="/parametres">
            <GearSixIcon aria-hidden="true" />
            Paramètres
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={seDeconnecter} className="min-h-10 gap-2.5 px-3">
          <SignOutIcon aria-hidden="true" />
          Se déconnecter
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
