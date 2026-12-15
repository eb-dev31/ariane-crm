import { useState } from 'react'
import { DatabaseIcon } from '@phosphor-icons/react'

import DialogueConfirmation from '@/components/commun/DialogueConfirmation'
import { SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar'
import { reinitialiserCompteDemo } from '@/data/donneesTest'

/**
 * « Remplir avec les données de démo » (PRD F6), en bas de la barre latérale, au-dessus d'Aide : efface les données du
 * compte démo et recharge le jeu fictif. Affiché seulement en développement (npm run dev) et sur le compte démo :
 * sur la version en ligne, le jury ne le voit jamais. La base refuse de toute façon l'opération à un autre compte.
 */
export default function BoutonDonneesDemo({ classes }: { classes: string }) {
  const [confirmation, setConfirmation] = useState(false)
  const [enCours, setEnCours] = useState(false)
  const [erreur, setErreur] = useState('')

  async function remplir() {
    setConfirmation(false)
    setEnCours(true)
    setErreur('')
    try {
      await reinitialiserCompteDemo()
      // Tout l'affichage (profil, tables en mémoire) repart du jeu fictif tout neuf
      window.location.reload()
    } catch (e) {
      setEnCours(false)
      setErreur(e instanceof Error ? e.message : 'Le remplissage a échoué.')
    }
  }

  const libelle = enCours ? 'Remplissage…' : 'Remplir avec les données de démo'
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        tooltip={libelle}
        disabled={enCours}
        onClick={() => setConfirmation(true)}
        // Libellé sur deux lignes plutôt que coupé
        className={`${classes} h-auto min-h-11 py-1 leading-tight [&>span:last-child]:whitespace-normal`}
      >
        <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full text-sidebar-muted-foreground">
          <DatabaseIcon />
        </span>
        <span>{libelle}</span>
      </SidebarMenuButton>
      <p role="status" className={erreur ? 'px-3 pt-1 text-xs text-sidebar-foreground' : 'sr-only'}>
        {erreur || (enCours ? 'Remplissage du compte démo en cours…' : '')}
      </p>
      <DialogueConfirmation
        ouvert={confirmation}
        titre="Remplir avec les données de démo ?"
        description="Toutes les données de ce compte démo seront remplacées par le jeu fictif de départ, avec des dates recalées sur aujourd’hui."
        action="Remplir"
        onAnnuler={() => setConfirmation(false)}
        onConfirmer={() => void remplir()}
      />
    </SidebarMenuItem>
  )
}
