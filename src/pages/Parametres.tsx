import { useCallback, useState } from 'react'

import { useCriteres } from '@/hooks/useCriteres'
import { useOffres } from '@/hooks/useOffres'
import { useProfil, useProfilCharge } from '@/hooks/useProfil'
import Bloc from '@/components/commun/Bloc'
import EnTetePage from '@/components/commun/EnTetePage'
import BlocClientIdeal from '@/components/parametres/BlocClientIdeal'
import BlocCompteDemo from '@/components/parametres/BlocCompteDemo'
import BlocOffres from '@/components/parametres/BlocOffres'
import BlocProfil from '@/components/parametres/BlocProfil'
import BlocRythme from '@/components/parametres/BlocRythme'
import LigneCritere from '@/components/commun/LigneCritere'

/**
 * Paramètres : offres, client idéal par offre, zone (commune à toutes les offres), rythme et profil.
 * Chaque changement est enregistré tout de suite ; le score des cartes est recalculé automatiquement.
 */
export default function Parametres() {
  const offres = useOffres()
  const criteres = useCriteres()
  const profil = useProfil()
  const profilCharge = useProfilCharge()
  const [annonce, setAnnonce] = useState('')
  // Un message identique répété doit quand même être annoncé : on vide d'abord la zone
  const annoncer = useCallback((message: string) => {
    setAnnonce('')
    requestAnimationFrame(() => setAnnonce(message))
  }, [])

  return (
    <>
      <EnTetePage
        titre="Paramètres"
        description="Vos offres, votre client idéal et votre rythme. Chaque changement est enregistré tout de suite."
      />
      <p aria-live="polite" className="sr-only">
        {annonce}
      </p>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-2">
          <BlocOffres offres={offres} annoncer={annoncer} />
          <BlocClientIdeal offres={offres} criteres={criteres} annoncer={annoncer} />
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <Bloc id="bloc-zone" titre="Zone de prospection">
            <p className="-mt-2 mb-4 text-sm text-muted-foreground">Commune à toutes vos offres.</p>
            <LigneCritere offreId={null} critere="zone" criteres={criteres} annoncer={annoncer} />
          </Bloc>
          {profilCharge && (
            <>
              <BlocRythme profil={profil} annoncer={annoncer} />
              <BlocProfil profil={profil} annoncer={annoncer} />
              {import.meta.env.DEV && profil.est_demo && <BlocCompteDemo />}
            </>
          )}
        </div>
      </div>
    </>
  )
}
