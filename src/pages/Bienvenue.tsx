import { useEffect } from 'react'
import PageCentree from '@/components/commun/PageCentree'

export default function Bienvenue() {
  useEffect(() => {
    document.title = 'Bienvenue · Ariane'
  }, [])
  return (
    <PageCentree titre="Bienvenue">
      <p>Le parcours de démarrage en 4 étapes arrive à l’étape 2.</p>
    </PageCentree>
  )
}
