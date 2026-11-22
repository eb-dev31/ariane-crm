import { NavLink, useMatch } from 'react-router'
import { CaretDoubleLeftIcon, CaretDoubleRightIcon, FireIcon, QuestionIcon } from '@phosphor-icons/react'

import Logo from '@/components/commun/Logo'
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
import { NAVIGATION, type EntreeNavigation } from '@/layouts/navigation'

/** Classes communes aux entrées de menu : 40 px de haut, icône 20 px, carré de 40 px quand la barre est repliée */
const CLASSES_ENTREE =
  'h-10 gap-3 text-[0.9375rem] [&_svg]:size-5 group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:p-2.5! data-active:font-semibold data-active:text-foreground'

function EntreeMenu({ libelle, chemin, icone: Icone }: EntreeNavigation) {
  const actif = useMatch({ path: chemin, end: false }) !== null
  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild isActive={actif} tooltip={libelle} className={CLASSES_ENTREE}>
        <NavLink to={chemin}>
          <Icone weight={actif ? 'fill' : 'regular'} aria-hidden="true" />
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
          className="size-10 shrink-0 text-muted-foreground"
        >
          <Icone aria-hidden="true" />
        </Button>
      </TooltipTrigger>
      <TooltipContent side="right">{libelle}</TooltipContent>
    </Tooltip>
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
          className="flex h-9 items-center gap-2 rounded-md bg-secondary px-2.5 text-xs font-medium text-secondary-foreground group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
        >
          <FireIcon weight="fill" size={16} aria-hidden="true" className="shrink-0 text-accent-text" />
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
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="gap-3 p-3">
        {/* Logo à gauche, double chevron à droite ; empilés quand la barre est repliée */}
        <div className="flex items-center justify-between gap-2 group-data-[collapsible=icon]:flex-col">
          <Logo />
          <BoutonReplier />
        </div>
        <PastilleSerie jours={joursActifs} />
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup className="px-3">
          <nav aria-label="Navigation principale">
            <SidebarMenu className="gap-1">
              {NAVIGATION.map((entree) => (
                <EntreeMenu key={entree.chemin} {...entree} />
              ))}
            </SidebarMenu>
          </nav>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-3">
        <SidebarMenu>
          <EntreeMenu libelle="Aide" chemin="/aide" icone={QuestionIcon} />
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
