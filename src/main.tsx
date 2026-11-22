import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { IconContext } from '@phosphor-icons/react'

import { TooltipProvider } from '@/components/ui/tooltip'
import { router } from '@/router'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* Réglages par défaut des icônes Phosphor : 20 px, graisse regular */}
    <IconContext.Provider value={{ size: 20, weight: 'regular' }}>
      <TooltipProvider delayDuration={200}>
        <RouterProvider router={router} />
      </TooltipProvider>
    </IconContext.Provider>
  </StrictMode>,
)
