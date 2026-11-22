import { useEffect } from 'react'
import { Link, NavLink, Outlet, useMatch, useMatches } from 'react-router'
import { BellIcon, MagnifyingGlassIcon, SidebarSimpleIcon } from '@phosphor-icons/react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  useSidebar,
} from '@/components/ui/sidebar'
import { reglages } from '@/data/demo'
import { NAVIGATION, type EntreeNavigation, type InfosRoute } from './navigation'

const PRENOM = reglages.prenom_affiche ?? 'Vous'
const INITIALES = PRENOM.slice(0, 2).toUpperCase()

/** Récupère les infos (titre, parent) de la route affichée */
function useInfosRoute(): InfosRoute {
  const matches = useMatches()
  const derniere = [...matches].reverse().find((m) => (m.handle as InfosRoute | undefined)?.titre)
  return (derniere?.handle as InfosRoute | undefined) ?? { titre: 'Ariane' }
}

function Logo() {
  return (
    <Link
      to="/tableau-de-bord"
      className="flex items-center gap-2.5 rounded-md"
      aria-label="Ariane, retour au tableau de bord"
    >
      <span
        aria-hidden="true"
        className="grid size-9 shrink-0 place-items-center rounded-md bg-primary text-lg font-bold text-primary-foreground"
      >
        A
      </span>
      <span className="text-lg font-bold tracking-tight group-data-[collapsible=icon]:hidden">Ariane</span>
    </Link>
  )
}

function BoutonReplier() {
  const { state, toggleSidebar } = useSidebar()
  const replie = state === 'collapsed'
  const libelle = replie ? 'Déplier le menu' : 'Replier le menu'
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton
          onClick={toggleSidebar}
          tooltip={libelle}
          aria-label={libelle}
          aria-expanded={!replie}
          variant="outline"
          className="h-10 text-muted-foreground [&_svg]:size-5 group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:p-2.5!"
        >
          <SidebarSimpleIcon aria-hidden="true" />
          <span>{libelle}</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

function EntreeMenu({ entree: { libelle, chemin, icone: Icone } }: { entree: EntreeNavigation }) {
  const actif = useMatch({ path: chemin, end: false }) !== null
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        isActive={actif}
        tooltip={libelle}
        className="h-10 gap-3 text-[0.9375rem] [&_svg]:size-5 group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:p-2.5! data-active:font-semibold"
      >
        <NavLink to={chemin}>
          <Icone weight={actif ? 'fill' : 'regular'} aria-hidden="true" />
          <span>{libelle}</span>
        </NavLink>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}

function BarreLaterale() {
  return (
    <Sidebar collapsible="icon" aria-label="Menu principal">
      <SidebarHeader className="gap-4 p-3">
        <div className="flex h-10 items-center px-0.5 group-data-[collapsible=icon]:px-0.5">
          <Logo />
        </div>
        <BoutonReplier />
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup className="px-3">
          <nav aria-label="Navigation principale">
            <SidebarMenu className="gap-1">
              {NAVIGATION.map((entree) => (
                <EntreeMenu key={entree.chemin} entree={entree} />
              ))}
            </SidebarMenu>
          </nav>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-3">
        <div className="flex items-center gap-3 rounded-md p-1 group-data-[collapsible=icon]:p-0">
          <span
            aria-hidden="true"
            className="grid size-9 shrink-0 place-items-center rounded-md bg-secondary text-sm font-semibold text-secondary-foreground"
          >
            {INITIALES}
          </span>
          <div className="min-w-0 group-data-[collapsible=icon]:sr-only">
            <p className="truncate text-sm font-semibold">{PRENOM}</p>
            <p className="truncate text-xs text-muted-foreground">Freelance web</p>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}

function BarreDuHaut({ infos }: { infos: InfosRoute }) {
  return (
    <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-4 border-b border-border bg-card px-4 md:px-8">
      {/* Téléphone : logo à la place du fil d'Ariane */}
      <div className="md:hidden">
        <Logo />
      </div>

      <Breadcrumb className="hidden md:block">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/tableau-de-bord">Ariane</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          {infos.parent && (
            <>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link to={infos.parent.chemin}>{infos.parent.libelle}</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
            </>
          )}
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="font-semibold">{infos.titre}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <search className="relative hidden w-full max-w-sm lg:block">
        <label htmlFor="recherche-globale" className="sr-only">
          Rechercher un prospect ou une entreprise
        </label>
        <MagnifyingGlassIcon
          aria-hidden="true"
          size={18}
          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          id="recherche-globale"
          type="search"
          placeholder="Rechercher un prospect, une entreprise…"
          className="h-10 border-transparent bg-muted pl-9"
        />
      </search>

      <div className="ml-auto flex items-center gap-2">
        <Button variant="ghost" size="icon-lg" className="size-10" aria-label="Notifications">
          <BellIcon aria-hidden="true" />
        </Button>
        <Link
          to="/parametres"
          aria-label={`Votre compte (${PRENOM}) : paramètres`}
          className="grid size-10 place-items-center rounded-full bg-foreground text-sm font-semibold text-background"
        >
          <span aria-hidden="true">{INITIALES}</span>
        </Link>
      </div>
    </header>
  )
}

/** Barre de navigation en bas d'écran, sur téléphone */
function NavigationMobile() {
  return (
    <nav
      aria-label="Navigation principale"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-5">
        {NAVIGATION.map(({ libelle, chemin, icone: Icone }) => (
          <li key={chemin}>
            <NavLink
              to={chemin}
              className={({ isActive }) =>
                `flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 text-xs ${
                  isActive ? 'font-semibold text-foreground' : 'text-muted-foreground'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icone weight={isActive ? 'fill' : 'regular'} aria-hidden="true" size={22} />
                  <span className="max-w-full truncate">{libelle}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default function AppLayout() {
  const infos = useInfosRoute()

  useEffect(() => {
    document.title = `${infos.titre} · Ariane`
  }, [infos.titre])

  return (
    <SidebarProvider style={{ '--sidebar-width-icon': '4rem' } as React.CSSProperties}>
      <a
        href="#contenu"
        className="sr-only z-50 rounded-md bg-card px-4 py-2 shadow-md focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Aller au contenu
      </a>
      <BarreLaterale />
      <div className="flex min-w-0 flex-1 flex-col">
        <BarreDuHaut infos={infos} />
        <main id="contenu" tabIndex={-1} className="flex-1 px-4 py-6 pb-24 outline-none md:px-8 md:py-8">
          <Outlet />
        </main>
      </div>
      <NavigationMobile />
    </SidebarProvider>
  )
}
