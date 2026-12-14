import { useEffect, useState, type CSSProperties } from 'react'
import { Outlet, useMatches } from 'react-router'

import BandeauErreur from '@/components/layout/BandeauErreur'
import BarreDuHaut from '@/components/layout/BarreDuHaut'
import BarreLaterale from '@/components/layout/BarreLaterale'
import NavigationMobile from '@/components/layout/NavigationMobile'
import { SidebarProvider } from '@/components/ui/sidebar'
import { tables } from '@/data/memoire'
import { AjoutProspectProvider } from '@/hooks/useAjoutProspect'
import type { DefinirInfosPage } from '@/hooks/useInfosPage'
import { nomAffiche, useProfil } from '@/hooks/useProfil'
import { useRecalculScores } from '@/hooks/useRecalculScores'
import { useTable } from '@/hooks/useTable'
import { joursActifsDAffilee } from '@/lib/progression'
import type { InfosRoute } from './navigation'

/** Récupère les infos (titre, parent) de la route affichée */
function useInfosRoute(): InfosRoute {
  const matches = useMatches()
  const derniere = [...matches].reverse().find((m) => (m.handle as InfosRoute | undefined)?.titre)
  return (derniere?.handle as InfosRoute | undefined) ?? { titre: 'Ariane' }
}

/** Structure commune des écrans connectés : barre latérale + barre du haut + contenu */
export default function AppLayout() {
  const infosRoute = useInfosRoute()
  // Une page peut remplacer le titre de sa route (ex. nom de l'entreprise sur la fiche prospect)
  const [infosPage, setInfosPage] = useState<InfosRoute | null>(null)
  const infos = infosPage ?? infosRoute

  // Scores des cartes toujours à jour (offres, critères, fiches, signaux)
  useRecalculScores()
  const nom = nomAffiche(useProfil())
  const joursActifs = joursActifsDAffilee(useTable(tables.echanges), useTable(tables.actions))

  useEffect(() => {
    document.title = `${infos.titre} · Ariane`
  }, [infos.titre])

  return (
    <AjoutProspectProvider>
      <SidebarProvider style={{ '--sidebar-width': '16rem', '--sidebar-width-icon': '4.25rem' } as CSSProperties}>
        <a
          href="#contenu"
          className="sr-only z-50 rounded-md bg-card px-4 py-2 shadow-md focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Aller au contenu
        </a>
        <BarreLaterale joursActifs={joursActifs} />
        <div className="flex min-w-0 flex-1 flex-col">
          <BarreDuHaut infos={infos} nom={nom} notificationsNonLues={0} />
          <main id="contenu" tabIndex={-1} className="flex-1 px-4 pt-2 pb-24 outline-none md:px-8 md:pt-2 md:pb-8">
            <BandeauErreur />
            <Outlet context={setInfosPage satisfies DefinirInfosPage} />
          </main>
        </div>
        <NavigationMobile />
      </SidebarProvider>
    </AjoutProspectProvider>
  )
}
