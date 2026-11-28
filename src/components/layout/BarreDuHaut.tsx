
import { Link } from 'react-router'
import { BellIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'

import Logo from '@/components/commun/Logo'
import MenuProfil from '@/components/layout/MenuProfil'
import { useAujourdhui } from '@/hooks/useAujourdhui'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { InfosRoute } from '@/layouts/navigation'
import { dateCourte, jourISO } from '@/lib/dates'

interface BarreDuHautProps {
  infos: InfosRoute
  nom: string
  notificationsNonLues: number
}

function FilDAriane({ infos }: { infos: InfosRoute }) {
  return (
    <Breadcrumb className="hidden shrink-0 md:block">
      <BreadcrumbList>
        {infos.parent && (
          <>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to={infos.parent.chemin}>{infos.parent.libelle}</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
          </>
        )}
        <BreadcrumbItem>
          <BreadcrumbPage className="font-semibold">{infos.titre}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}

function Recherche() {
  return (
    <search className="relative hidden w-full max-w-sm lg:block">
      <label htmlFor="recherche-globale" className="sr-only">
        Rechercher un prospect ou une entreprise
      </label>
      <MagnifyingGlassIcon
        aria-hidden="true"
        size={18}
        className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        id="recherche-globale"
        type="search"
        placeholder="Rechercher un prospect, une entreprise…"
        className="h-11 rounded-full border-transparent bg-card pl-10 shadow-xs"
      />
    </search>
  )
}

function BoutonNotifications({ nonLues }: { nonLues: number }) {
  const libelle = nonLues > 0 ? `Notifications (${nonLues} non lues)` : 'Notifications'
  return (
    <Button variant="ghost" size="icon" className="relative size-11 rounded-full bg-card shadow-xs hover:bg-accent" aria-label={libelle}>
      <BellIcon aria-hidden="true" />
      {nonLues > 0 && (
        <span aria-hidden="true" className="absolute top-2 right-2.5 size-2 rounded-full bg-rose" />
      )}
    </Button>
  )
}

export default function BarreDuHaut({ infos, nom, notificationsNonLues }: BarreDuHautProps) {

  const aujourdHui = useAujourdhui()
  return (
    <header className="sticky top-0 z-10 flex h-20 shrink-0 items-center gap-6 bg-background/85 px-4 backdrop-blur-md md:px-8">
      {/* Téléphone : logo à la place du fil d'Ariane */}
      <div className="md:hidden">
        <Logo />
      </div>

      <FilDAriane infos={infos} />
      <Recherche />

      <div className="ml-auto flex items-center gap-2">
        <p className="mr-2 hidden text-sm whitespace-nowrap text-muted-foreground sm:block">
          <time dateTime={jourISO(aujourdHui)}>{dateCourte(aujourdHui)}</time>
        </p>
        <BoutonNotifications nonLues={notificationsNonLues} />
        <MenuProfil nom={nom} />
      </div>
    </header>
  )
}
