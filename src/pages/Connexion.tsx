import { useEffect } from 'react'
import PageCentree from '@/components/commun/PageCentree'

export default function Connexion() {
  useEffect(() => {
    document.title = 'Connexion · Ariane'
  }, [])
  return (
    <PageCentree titre="Connexion">
      <p>La connexion par email et mot de passe arrive à l’étape 3 (Supabase).</p>
    </PageCentree>
  )
}
