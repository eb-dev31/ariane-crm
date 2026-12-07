import { useState } from 'react'

import { Input } from '@/components/ui/input'
import { modifierProfil } from '@/hooks/useProfil'
import { idErreur } from '@/lib/formulaire'
import type { Profil } from '@/types/database'
import Bloc from '@/components/commun/Bloc'
import Champ from '@/components/commun/Champ'

interface BlocProfilProps {
  profil: Profil
  annoncer: (message: string) => void
}

/**
 * Prénom et nom (« Bonjour Elise » sur le tableau de bord, « Elise B » dans le menu profil).
 * Enregistrés en quittant le champ, comme le reste de la page.
 */
export default function BlocProfil({ profil, annoncer }: BlocProfilProps) {
  const [prenom, setPrenom] = useState(profil.prenom)
  const [nom, setNom] = useState(profil.nom)
  const [erreur, setErreur] = useState('')

  function enregistrer(champ: 'prenom' | 'nom', valeur: string) {
    const propre = valeur.trim()
    if (champ === 'prenom' && !propre) {
      setErreur('Votre prénom sert à vous saluer sur le tableau de bord.')
      return
    }
    if (champ === 'prenom') setErreur('')
    if (propre === profil[champ]) return
    void modifierProfil({ [champ]: propre })
    annoncer(champ === 'prenom' ? 'Prénom enregistré.' : 'Nom enregistré.')
  }

  return (
    <Bloc id="bloc-profil" titre="Votre profil">
      <div className="grid gap-4">
        <Champ id="profil-prenom" libelle="Prénom" erreur={erreur}>
          <Input
            id="profil-prenom"
            value={prenom}
            onChange={(e) => setPrenom(e.target.value)}
            onBlur={() => enregistrer('prenom', prenom)}
            onKeyDown={(e) => e.key === 'Enter' && enregistrer('prenom', prenom)}
            autoComplete="given-name"
            aria-invalid={!!erreur}
            aria-describedby={erreur ? idErreur('profil-prenom') : undefined}
            className="h-10"
          />
        </Champ>
        <Champ id="profil-nom" libelle="Nom">
          <Input
            id="profil-nom"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            onBlur={() => enregistrer('nom', nom)}
            onKeyDown={(e) => e.key === 'Enter' && enregistrer('nom', nom)}
            autoComplete="family-name"
            className="h-10"
          />
        </Champ>
      </div>
    </Bloc>
  )
}
