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

/** Initiales : « Elise B » → « EB », « Elise » → « EL » */
function initialesDe(nom: string): string {
  const mots = nom.trim().split(/\s+/)
  return (mots.length > 1 ? mots[0][0] + mots[1][0] : nom.slice(0, 2)).toUpperCase()
}

/** Avatar à initiales en haut à droite, avec le menu Paramètres / Se déconnecter */
export default function MenuProfil({ nom }: { nom: string }) {
  const naviguer = useNavigate()
  const initiales = initialesDe(nom)

  function seDeconnecter() {
    // Étape 3 : appeler supabase.auth.signOut() avant de rediriger
    naviguer('/connexion')
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Votre compte"
        className="grid size-10 shrink-0 place-items-center rounded-full bg-foreground text-sm font-semibold text-background"
      >
        <span aria-hidden="true">{initiales}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="py-2">
          <span className="block text-sm font-semibold text-foreground">{nom}</span>
          <span className="block text-xs font-normal text-muted-foreground">Freelance web</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="min-h-10 gap-2.5">
          <Link to="/parametres">
            <GearSixIcon aria-hidden="true" />
            Paramètres
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={seDeconnecter} className="min-h-10 gap-2.5">
          <SignOutIcon aria-hidden="true" />
          Se déconnecter
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
