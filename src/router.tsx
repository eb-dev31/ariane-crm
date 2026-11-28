import { createBrowserRouter, Navigate } from 'react-router'

import AppLayout from '@/layouts/AppLayout'
import type { InfosRoute } from '@/layouts/navigation'
import RouteProtegee from '@/layouts/RouteProtegee'
import Bienvenue from '@/pages/Bienvenue'
import Aide from '@/pages/Aide'
import Connexion from '@/pages/Connexion'
import FicheProspect from '@/pages/FicheProspect'
import Opportunites from '@/pages/Opportunites'
import PageIntrouvable from '@/pages/PageIntrouvable'
import Parametres from '@/pages/Parametres'
import Prospects from '@/pages/Prospects'
import RendezVous from '@/pages/RendezVous'
import TableauDeBord from '@/pages/TableauDeBord'

const infos = (i: InfosRoute) => i

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/tableau-de-bord" replace /> },
  { path: '/connexion', element: <Connexion /> },
  {
    // Tout le reste demande d'être connecté
    element: <RouteProtegee />,
    children: [
      { path: '/bienvenue', element: <Bienvenue /> },
      {
        element: <AppLayout />,
        children: [
          { path: '/tableau-de-bord', element: <TableauDeBord />, handle: infos({ titre: 'Tableau de bord' }) },
          { path: '/opportunites', element: <Opportunites />, handle: infos({ titre: 'Opportunités' }) },
          { path: '/prospects', element: <Prospects />, handle: infos({ titre: 'Prospects' }) },
          {
            path: '/prospects/:id',
            element: <FicheProspect genre="entreprise" />,
            handle: infos({ titre: 'Fiche prospect', parent: { libelle: 'Prospects', chemin: '/prospects' } }),
          },
          {
            // Porteur de projet sans entreprise : même page, fiche du contact
            path: '/prospects/contact/:id',
            element: <FicheProspect genre="contact" />,
            handle: infos({ titre: 'Fiche prospect', parent: { libelle: 'Prospects', chemin: '/prospects' } }),
          },
          { path: '/rendez-vous', element: <RendezVous />, handle: infos({ titre: 'Rendez-vous' }) },
          { path: '/parametres', element: <Parametres />, handle: infos({ titre: 'Paramètres' }) },
          { path: '/aide', element: <Aide />, handle: infos({ titre: 'Aide' }) },
        ],
      },
    ],
  },
  { path: '*', element: <PageIntrouvable /> },
])
