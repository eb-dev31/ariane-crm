import { createBrowserRouter, Navigate } from 'react-router'

import AppLayout from '@/layouts/AppLayout'
import type { InfosRoute } from '@/layouts/navigation'
import Bienvenue from '@/pages/Bienvenue'
import Calendrier from '@/pages/Calendrier'
import Connexion from '@/pages/Connexion'
import FicheProspect from '@/pages/FicheProspect'
import Opportunites from '@/pages/Opportunites'
import PageIntrouvable from '@/pages/PageIntrouvable'
import Parametres from '@/pages/Parametres'
import Prospects from '@/pages/Prospects'
import TableauDeBord from '@/pages/TableauDeBord'

const infos = (i: InfosRoute) => i

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/tableau-de-bord" replace /> },
  { path: '/connexion', element: <Connexion /> },
  { path: '/bienvenue', element: <Bienvenue /> },
  {
    element: <AppLayout />,
    children: [
      { path: '/tableau-de-bord', element: <TableauDeBord />, handle: infos({ titre: 'Tableau de bord' }) },
      { path: '/opportunites', element: <Opportunites />, handle: infos({ titre: 'Opportunités' }) },
      { path: '/prospects', element: <Prospects />, handle: infos({ titre: 'Prospects' }) },
      {
        path: '/prospects/:id',
        element: <FicheProspect />,
        handle: infos({ titre: 'Fiche prospect', parent: { libelle: 'Prospects', chemin: '/prospects' } }),
      },
      { path: '/calendrier', element: <Calendrier />, handle: infos({ titre: 'Calendrier' }) },
      { path: '/parametres', element: <Parametres />, handle: infos({ titre: 'Paramètres' }) },
    ],
  },
  { path: '*', element: <PageIntrouvable /> },
])
