import { useEffect, type CSSProperties } from 'react'
import { Outlet, useMatches } from 'react-router'

import BarreDuHaut from '@/components/layout/BarreDuHaut'
import BarreLaterale from '@/components/layout/BarreLaterale'
import NavigationMobile from '@/components/layout/NavigationMobile'
import { SidebarProvider } from '@/components/ui/sidebar'
import { actions, echanges, reglages } from '@/data/demo'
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
  const infos = useInfosRoute()
  const nom = reglages.nom_affiche ?? reglages.prenom_affiche ?? 'Vous'
  const joursActifs = joursActifsDAffilee(echanges, actions)

  useEffect(() => {
    document.title = `${infos.titre} · Ariane`
  }, [infos.titre])

  return (
    <SidebarProvider style={{ '--sidebar-width': '14rem', '--sidebar-width-icon': '4rem' } as CSSProperties}>
      <a
        href="#contenu"
        className="sr-only z-50 rounded-md bg-card px-4 py-2 shadow-md focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Aller au contenu
      </a>
      <BarreLaterale joursActifs={joursActifs} />
      <div className="flex min-w-0 flex-1 flex-col">
        <BarreDuHaut infos={infos} nom={nom} notificationsNonLues={0} />
        <main id="contenu" tabIndex={-1} className="flex-1 px-4 py-6 pb-24 outline-none md:px-8 md:py-8">
          <Outlet />
        </main>
      </div>
      <NavigationMobile />
    </SidebarProvider>
  )
}
