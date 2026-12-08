import type { Critere, Offre } from '@/types/database'
import Bloc from '@/components/commun/Bloc'
import OngletsClientIdeal from '@/components/commun/OngletsClientIdeal'

interface BlocClientIdealProps {
  offres: Offre[]
  criteres: Critere[]
  annoncer: (message: string) => void
}

/** Client idéal, une offre par onglet : sa cible (type de client, besoin repéré), puis les critères pour affiner */
export default function BlocClientIdeal({ offres, criteres, annoncer }: BlocClientIdealProps) {
  return (
    <Bloc id="bloc-client-ideal" titre="Client idéal">
      <p className="-mt-2 mb-2 text-sm text-muted-foreground">
        Pour chaque offre, les clients qui vous correspondent le mieux. Une valeur cochée rapporte tous les points du
        critère ; ajoutez l’étoile à celles que vous visez en priorité (bonus de 10 points).
      </p>
      <OngletsClientIdeal offres={offres} criteres={criteres} annoncer={annoncer} complet />
    </Bloc>
  )
}
