import EcranAVenir from '@/components/commun/EcranAVenir'
import EnTetePage from '@/components/commun/EnTetePage'
import { reglages } from '@/data/demo'

export default function TableauDeBord() {
  return (
    <>
      <EnTetePage
        titre={`Bonjour ${reglages.prenom_affiche ?? ''}`.trim()}
        description="Vos actions du jour, vos pistes en attente et votre progression."
      />
      <EcranAVenir texte="Le tableau de bord arrive à l’étape 2." />
    </>
  )
}
