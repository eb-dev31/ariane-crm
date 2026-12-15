import { useEffect, useState, type CSSProperties } from 'react'
import { SparkleIcon } from '@phosphor-icons/react'

/** Ce que « fait » l'IA, affiché tour à tour pendant l'attente (2 à 6 s en général) */
const ETAPES = ['Je lis votre phrase…', 'Je repère le contact et l’entreprise…', 'Je prépare la fiche…', 'Encore un instant…']

/** Trois étincelles sur des orbites de tailles et de vitesses différentes */
const ORBITES = [
  { taille: 'size-28', duree: '3.2s', delai: '0s', icone: 18, classe: 'text-violet' },
  { taille: 'size-36', duree: '4.6s', delai: '0.4s', icone: 14, classe: 'text-rose' },
  { taille: 'size-24', duree: '2.4s', delai: '0.8s', icone: 12, classe: 'text-orange' },
]

/**
 * Attente pendant que l'IA prépare la fiche : une bulle au dégradé du logo qui respire, des étincelles en orbite et
 * une phrase qui change. Purement décoratif (aria-hidden) : le texte d'état pour les lecteurs d'écran est à part.
 * Les animations s'arrêtent si le système demande moins de mouvement (animations.css).
 */
export default function AnimationIA() {
  const [etape, setEtape] = useState(0)
  useEffect(() => {
    const minuteur = setInterval(() => setEtape((e) => Math.min(e + 1, ETAPES.length - 1)), 1600)
    return () => clearInterval(minuteur)
  }, [])

  return (
    <div aria-hidden="true" className="flex flex-col items-center gap-5 py-4">
      <div className="relative grid size-36 place-items-center">
        <span className="ia-halo absolute size-20 rounded-full bg-linear-to-br from-violet via-rose to-orange" />
        <span className="ia-bulle relative grid size-20 place-items-center rounded-full bg-linear-to-br from-violet via-rose to-orange shadow-lg">
          <SparkleIcon size={36} className="text-primary-foreground" />
        </span>
        {ORBITES.map((o) => (
          <span
            key={o.duree}
            className={`ia-orbite absolute ${o.taille}`}
            style={{ '--duree': o.duree } as CSSProperties}
          >
            {/* Position et animation sur deux éléments : sinon l'animation écraserait le centrage */}
            <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
              <SparkleIcon
                size={o.icone}
                className={`ia-etincelle block ${o.classe}`}
                style={{ '--delai': o.delai } as CSSProperties}
              />
            </span>
          </span>
        ))}
      </div>
      <p key={etape} className="ia-message text-sm font-medium">
        {ETAPES[etape]}
      </p>
    </div>
  )
}
