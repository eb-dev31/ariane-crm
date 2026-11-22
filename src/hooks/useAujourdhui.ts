import { useState } from 'react'

/** Date du jour, figée à l'ouverture de l'écran (pas de temps réel) */
export function useAujourdhui(): Date {
  const [aujourdHui] = useState(() => new Date())
  return aujourdHui
}
