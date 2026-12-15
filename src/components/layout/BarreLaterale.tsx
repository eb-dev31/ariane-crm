import { NavLink, useMatch } from 'react-router'
import { CaretDoubleLeftIcon, CaretDoubleRightIcon, FireIcon, QuestionIcon } from '@phosphor-icons/react'

import Logo from '@/components/commun/Logo'
import { useAujourdhui } from '@/hooks/useAujourdhui'
import { dateCourte, jourISO } from '@/lib/dates'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { ENTREE_ADMIN, NAVIGATION, type EntreeNavigation } from '@/layouts/navigation'
import { useEstAdministrateur } from '@/hooks/useCoulisses'
import { useProfil } from '@/hooks/useProfil'
import BoutonDonneesDemo from './BoutonDonneesDemo'

/**
 * Entrées de menu : 40 px de haut, icône 20 px dans une pastille de 32 px, carré de 40 px quand la barre est repliée.
 * Survol : fond violet très léger (sidebar-accent) et icône plus claire. Page active : pastille violette derrière l'icône.
 */
const CLASSES_ENTREE =
  'h-11 gap-3 rounded-full pl-1.5 text-[0.9375rem] text-sidebar-foreground [&_svg]:size-5 group-data-[collapsible=icon]:size-11! group-data-[collapsible=icon]:p-1.5! data-active:bg-transparent data-active:font-semibold data-active:text-sidebar-foreground data-active:hover:bg-sidebar-accent'

function EntreeMenu({ libelle, chemin, icone: Icone }: EntreeNavigation) {
  const actif = useMatch({ path: chemin, end: false }) !== null
  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild isActive={actif} tooltip={libelle} className={CLASSES_ENTREE}>
        <NavLink to={chemin}>
          {/* Graisse « fill » partout (réglée dans main.tsx) */}
          <span
            aria-hidden="true"
            className={cn(
              'grid size-8 shrink-0 place-items-center rounded-full transition-colors',
              actif
                ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                : 'text-sidebar-muted-foreground group-hover/menu-button:text-sidebar-accent-foreground',
            )}
          >
            <Icone />
          </span>
          <span>{libelle}</span>
        </NavLink>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}

/** Bouton double chevron pour replier / déplier la barre (icône seule) */
function BoutonReplier() {
  const { state, toggleSidebar } = useSidebar()
  const replie = state === 'collapsed'
  const libelle = replie ? 'Déplier le menu' : 'Replier le menu'
  const Icone = replie ? CaretDoubleRightIcon : CaretDoubleLeftIcon
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          aria-label={libelle}
          aria-expanded={!replie}
          className="size-10 shrink-0 rounded-full text-sidebar-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground aria-expanded:bg-transparent aria-expanded:text-sidebar-muted-foreground aria-expanded:hover:bg-sidebar-accent aria-expanded:hover:text-sidebar-accent-foreground"
        >
          {/* Seule icône en graisse « bold » : un chevron « fill » est trop massif */}
          <Icone aria-hidden="true" weight="bold" />
        </Button>
      </TooltipTrigger>
      <TooltipContent side="right">{libelle}</TooltipContent>
    </Tooltip>
  )
}

/** Date du jour, sous le logo (masquée quand la barre est repliée) */
function DateDuJour() {
  const aujourdHui = useAujourdhui()
  return (
    <p className="px-1 text-sm text-sidebar-muted-foreground first-letter:uppercase group-data-[collapsible=icon]:hidden">
      <time dateTime={jourISO(aujourdHui)}>{dateCourte(aujourdHui)}</time>
    </p>
  )
}

/** Pastille « X jours actifs d'affilée » (masquée s'il n'y a pas de série en cours : pas de culpabilisation) */
function PastilleSerie({ jours }: { jours: number }) {
  const { state } = useSidebar()
  if (jours < 1) return null
  const texte = `${jours} ${jours > 1 ? 'jours actifs' : 'jour actif'} d’affilée`
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <p
          tabIndex={state === 'collapsed' ? 0 : -1}
          className="flex h-9 items-center gap-2 rounded-full bg-sidebar-accent px-3 text-xs font-medium text-sidebar-foreground group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
        >
          <FireIcon size={16} aria-hidden="true" className="shrink-0 text-orange" />
          <span className="truncate group-data-[collapsible=icon]:sr-only">{texte}</span>
        </p>
      </TooltipTrigger>
      <TooltipContent side="right" hidden={state !== 'collapsed'}>
        {texte}
      </TooltipContent>
    </Tooltip>
  )
}

export default function BarreLaterale({ joursActifs }: { joursActifs: number }) {
  const admin = useEstAdministrateur()
  const profil = useProfil()
  return (
    <Sidebar collapsible="icon" variant="floating" className="z-20">
      <SidebarHeader className="gap-4 p-4 pt-5">
        {/* Logo à gauche, double chevron à droite ; empilés quand la barre est repliée */}
        <div className="flex items-center justify-between gap-2 group-data-[collapsible=icon]:flex-col">
          <Logo surFondSombre />
          <BoutonReplier />
        </div>
        <DateDuJour />
        <PastilleSerie jours={joursActifs} />
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup className="px-3 pt-2">
          <nav aria-label="Navigation principale">
            <SidebarMenu className="gap-1">
              {NAVIGATION.map((entree) => (
                <EntreeMenu key={entree.chemin} {...entree} />
              ))}
              {/* Section « Examen » (F8) : seulement pour un administrateur, vérifié par la base */}
              {admin && <EntreeMenu {...ENTREE_ADMIN} />}
            </SidebarMenu>
          </nav>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-3 pb-5">
        <SidebarMenu>
          {/* Compte démo, en développement seulement : remise à zéro avant la soutenance (F6) */}
          {import.meta.env.DEV && profil.est_demo && <BoutonDonneesDemo classes={CLASSES_ENTREE} />}
          <EntreeMenu libelle="Aide" chemin="/aide" icone={QuestionIcon} />
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
