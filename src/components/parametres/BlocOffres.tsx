import { MAX_OFFRES } from '@/hooks/useParametres'
import type { Offre } from '@/types/database'
import Bloc from '@/components/commun/Bloc'
import ListeOffres from '@/components/commun/ListeOffres'

interface BlocOffresProps {
  offres: Offre[]
  annoncer: (message: string) => void
}

/** Les offres de l'utilisateur : 1 à 5, chacune avec un nom court et une phrase (envoyée à l'IA) */
export default function BlocOffres({ offres, annoncer }: BlocOffresProps) {
  return (
    <Bloc id="bloc-offres" titre="Vos offres" aDroite={<span className="text-sm text-muted-foreground">{offres.length} / {MAX_OFFRES}</span>}>
      <p className="-mt-2 mb-4 text-sm text-muted-foreground">
        Chaque carte est rattachée à une offre. Ariane s’en sert pour calculer le score et préparer vos messages.
      </p>
      <ListeOffres offres={offres} annoncer={annoncer} />
    </Bloc>
  )
}
