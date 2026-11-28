import { Navigate, Outlet, useLocation } from 'react-router'

import { useSession } from '@/hooks/useSession'

/** Laisse passer seulement une personne connectée ; sinon, page de connexion (puis retour à la page demandée) */
export default function RouteProtegee() {
  const session = useSession()
  const ici = useLocation()

  if (session === undefined) {
    return (
      <p role="status" className="grid min-h-svh place-items-center bg-background text-sm text-muted-foreground">
        Chargement…
      </p>
    )
  }
  if (!session) {
    return <Navigate to="/connexion" replace state={{ depuis: ici.pathname + ici.search }} />
  }
  return <Outlet />
}
