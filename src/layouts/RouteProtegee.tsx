import { Navigate, Outlet, useLocation } from 'react-router'

import { useProfil, useProfilCharge } from '@/hooks/useProfil'
import { useSession } from '@/hooks/useSession'

/**
 * Laisse passer seulement une personne connectée ; sinon, page de connexion (puis retour à la page demandée).
 * Tant que le parcours de démarrage n'est pas terminé, toutes les pages mènent à /bienvenue.
 */
export default function RouteProtegee() {
  const session = useSession()
  const profil = useProfil()
  const profilCharge = useProfilCharge()
  const ici = useLocation()

  // On attend le profil pour savoir si le parcours est terminé
  if (session === undefined || (session && !profilCharge)) {
    return (
      <p role="status" className="grid min-h-svh place-items-center bg-background text-sm text-muted-foreground">
        Chargement…
      </p>
    )
  }
  if (!session) {
    return <Navigate to="/connexion" replace state={{ depuis: ici.pathname + ici.search }} />
  }
  if (!profil.parcours_termine && ici.pathname !== '/bienvenue') {
    return <Navigate to="/bienvenue" replace />
  }
  return <Outlet />
}
