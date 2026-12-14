
import { Link } from 'react-router'
import { BellIcon, SparkleIcon } from '@phosphor-icons/react'

import Logo from '@/components/commun/Logo'
import MenuProfil from '@/components/layout/MenuProfil'
import RechercheGlobale from '@/components/layout/RechercheGlobale'
import { useAjoutProspect } from '@/hooks/useAjoutProspect'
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

/**
 * Ajout d'un prospect en une phrase depuis n'importe quelle page (raccourci : touche N).
 * Exception à la règle « boutons en texte seul » : l'icône IA, comme « Préparer un message ».
 */
function BoutonAjouterProspect() {
  const ajouter = useAjoutProspect()
  return (
    <Button size="sm" onClick={ajouter} aria-keyshortcuts="N" title="Raccourci : touche N" className="shrink-0 gap-1.5">
      <SparkleIcon aria-hidden="true" size={16} />
      <span className="max-sm:sr-only">Ajouter un prospect</span>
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
      {/* La recherche prend toute la largeur libre jusqu'au bouton d'ajout */}
      <RechercheGlobale />

      <div className="ml-auto flex shrink-0 items-center gap-2 lg:ml-0">
        <BoutonAjouterProspect />
        <p className="mr-2 hidden text-sm whitespace-nowrap text-muted-foreground sm:block">
          <time dateTime={jourISO(aujourdHui)}>{dateCourte(aujourdHui)}</time>
        </p>
        <BoutonNotifications nonLues={notificationsNonLues} />
        <MenuProfil nom={nom} />
      </div>
    </header>
  )
}
