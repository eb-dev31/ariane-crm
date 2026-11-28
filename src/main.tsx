import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { IconContext } from '@phosphor-icons/react'

import { TooltipProvider } from '@/components/ui/tooltip'
import { FournisseurSession } from '@/hooks/useSession'
import { router } from '@/router'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* Réglages par défaut des icônes Phosphor : 20 px, graisse fill */}
    <IconContext.Provider value={{ size: 20, weight: 'fill' }}>
      <TooltipProvider delayDuration={200}>
        <FournisseurSession>
          <RouterProvider router={router} />
        </FournisseurSession>
      </TooltipProvider>
    </IconContext.Provider>
  </StrictMode>,
)
