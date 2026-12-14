import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

import FenetreAjoutProspect from '@/components/commun/FenetreAjoutProspect'

const Contexte = createContext<() => void>(() => {})

/** Ouvre la fenêtre « Ajouter un prospect » (barre du haut, « + Ajouter une opportunité » du kanban…) */
export function useAjoutProspect(): () => void {
  return useContext(Contexte)
}

/** Vrai quand la touche est tapée dans un champ : la touche N y écrit un « n », elle n'ouvre rien */
function dansUnChamp(cible: EventTarget | null): boolean {
  if (!(cible instanceof HTMLElement)) return false
  return cible.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(cible.tagName)
}

/**
 * Fenêtre « Ajouter un prospect » commune à toutes les pages connectées, et raccourci clavier N pour l'ouvrir
 * (sauf dans un champ texte, avec une touche de modification, ou quand une autre fenêtre est déjà ouverte).
 */
export function AjoutProspectProvider({ children }: { children: ReactNode }) {
  const [ouverte, setOuverte] = useState(false)

  useEffect(() => {
    function touche(evenement: KeyboardEvent) {
      if (evenement.key !== 'n' && evenement.key !== 'N') return
      if (evenement.ctrlKey || evenement.metaKey || evenement.altKey || evenement.repeat) return
      if (dansUnChamp(evenement.target) || document.querySelector('[role="dialog"], [role="alertdialog"]')) return
      evenement.preventDefault()
      setOuverte(true)
    }
    document.addEventListener('keydown', touche)
    return () => document.removeEventListener('keydown', touche)
  }, [])

  return (
    <Contexte.Provider value={() => setOuverte(true)}>
      {children}
      <FenetreAjoutProspect ouverte={ouverte} onFermer={() => setOuverte(false)} />
    </Contexte.Provider>
  )
}
