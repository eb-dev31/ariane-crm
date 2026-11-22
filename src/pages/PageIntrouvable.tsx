import { Link } from 'react-router'
import PageCentree from '@/components/commun/PageCentree'
import { Button } from '@/components/ui/button'

export default function PageIntrouvable() {
  return (
    <PageCentree titre="Page introuvable">
      <p>Cette adresse ne correspond à aucune page d’Ariane.</p>
      <Button asChild variant="outline" className="mt-6 h-10">
        <Link to="/tableau-de-bord">Retour au tableau de bord</Link>
      </Button>
    </PageCentree>
  )
}
