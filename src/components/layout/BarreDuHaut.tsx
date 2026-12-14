
import { Link } from 'react-router'
import { SparkleIcon } from '@phosphor-icons/react'

import Logo from '@/components/commun/Logo'
import MenuProfil from '@/components/layout/MenuProfil'
import RechercheGlobale from '@/components/layout/RechercheGlobale'
import { useAjoutProspect } from '@/hooks/useAjoutProspect'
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

interface BarreDuHautProps {
  infos: InfosRoute
  nom: string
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

/**
 * Ajout d'un prospect en une phrase depuis n'importe quelle page (raccourci : touche N).
 * Exception à la règle « boutons en texte seul » : l'icône IA, comme « Préparer un message ».
 */
function BoutonAjouterProspect() {
  const ajouter = useAjoutProspect()
  return (
    <Button
      onClick={ajouter}
      aria-keyshortcuts="N"
      title="Raccourci : touche N"
      className="h-10 shrink-0 gap-1.5 rounded-full px-4 max-sm:w-10 max-sm:px-0"
    >
      <SparkleIcon aria-hidden="true" size={16} />
      <span className="max-sm:sr-only">Ajouter un prospect</span>
    </Button>
  )
}

/**
 * Barre du haut, tout à la même hauteur (40 px) : fil d'Ariane, recherche (toute la largeur libre),
 * « Ajouter un prospect », compte. La date du jour est dans la barre latérale.
 */
export default function BarreDuHaut({ infos, nom }: BarreDuHautProps) {
  return (
    <header className="sticky top-0 z-10 flex h-20 shrink-0 items-center gap-4 bg-background/85 px-4 backdrop-blur-md md:px-8 lg:gap-6">
      {/* Téléphone : logo à la place du fil d'Ariane */}
      <div className="md:hidden">
        <Logo />
      </div>

      <FilDAriane infos={infos} />
      <RechercheGlobale />

      <div className="ml-auto flex shrink-0 items-center gap-3 lg:ml-0">
        <BoutonAjouterProspect />
        <MenuProfil nom={nom} />
      </div>
    </header>
  )
}
