import { useState } from 'react'

import Bloc from '@/components/commun/Bloc'
import DialogueConfirmation from '@/components/commun/DialogueConfirmation'
import { Button } from '@/components/ui/button'
import { reinitialiserCompteDemo } from '@/data/donneesTest'

/**
 * Remise à zéro du compte démo (PRD F6), à faire avant la soutenance. Affiché seulement en développement
 * (npm run dev) et sur le compte démo : le jury, sur la version en ligne, ne le voit jamais.
 */
export default function BlocCompteDemo() {
  const [confirmation, setConfirmation] = useState(false)
  const [etat, setEtat] = useState<'repos' | 'en_cours' | 'erreur'>('repos')
  const [message, setMessage] = useState('')

  async function reinitialiser() {
    setConfirmation(false)
    setEtat('en_cours')
    setMessage('Remise à zéro en cours…')
    try {
      await reinitialiserCompteDemo()
      // Tout l'affichage (profil, tables en mémoire) repart du jeu fictif tout neuf
      window.location.reload()
    } catch (e) {
      setEtat('erreur')
      setMessage(e instanceof Error ? e.message : 'La remise à zéro a échoué.')
    }
  }

  return (
    <Bloc id="bloc-compte-demo" titre="Compte démo">
      <p className="-mt-2 mb-4 text-sm text-muted-foreground">
        Efface toutes les données de ce compte et recharge le jeu fictif, avec des dates recalées sur aujourd’hui. Visible
        en développement seulement.
      </p>
      <Button size="sm" variant="outline" className="self-start" disabled={etat === 'en_cours'} onClick={() => setConfirmation(true)}>
        {etat === 'en_cours' ? 'Remise à zéro…' : 'Réinitialiser les données de démo'}
      </Button>
      <p aria-live="polite" className={etat === 'erreur' ? 'mt-2 text-sm text-destructive' : 'mt-2 text-sm text-muted-foreground'}>
        {message}
      </p>
      <DialogueConfirmation
        ouvert={confirmation}
        titre="Réinitialiser le compte démo ?"
        description="Toutes les données de ce compte seront remplacées par le jeu fictif de départ."
        action="Réinitialiser"
        onAnnuler={() => setConfirmation(false)}
        onConfirmer={() => void reinitialiser()}
      />
    </Bloc>
  )
}
