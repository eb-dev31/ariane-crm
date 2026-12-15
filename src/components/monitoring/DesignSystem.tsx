import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { CheckCircleIcon, SparkleIcon, WarningIcon, XCircleIcon } from '@phosphor-icons/react'

import Alerte from '@/components/commun/Alerte'
import BadgeCible from '@/components/commun/BadgeCible'
import Bloc from '@/components/commun/Bloc'
import Champ from '@/components/commun/Champ'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { COULEURS_ETAPE, COULEURS_TYPE_ACTION } from '@/lib/couleurs'
import { idErreur } from '@/lib/formulaire'
import { cn } from '@/lib/utils'
import type { TypeAction, TypeCible } from '@/types/database'
import { LIBELLES_ETAPE, LIBELLES_TYPE_ACTION, ORDRE_ETAPES } from '@/types/libelles'

/*
 * Design System (PRD F8, onglet de Monitoring) : construit avec les vrais composants et les vraies variables du thème
 * (src/index.css), pas avec des captures. Les contrastes sont mesurés dans le navigateur, sur les couleurs affichées.
 */

/* ---------- Mesure du contraste (WCAG 2) ---------- */

/** Couleur CSS calculée (oklch, rgb…) → [r, g, b] en sRGB, en la peignant sur un canvas de 1 px */
function versRgb(couleur: string): [number, number, number] {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.fillStyle = couleur
  ctx.fillRect(0, 0, 1, 1)
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
  return [r, g, b]
}

function luminance([r, g, b]: [number, number, number]) {
  const canal = (c: number) => {
    const v = c / 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(b)
}

function contraste(texte: string, fond: string) {
  const [a, b] = [luminance(versRgb(texte)), luminance(versRgb(fond))]
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

/** Échantillon texte sur fond, avec son contraste mesuré et le niveau atteint (AA : 4,5 pour le texte courant) */
function Echantillon({ fond, texte, nom, role }: { fond: string; texte: string; nom: string; role: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [ratio, setRatio] = useState<number>()

  useLayoutEffect(() => {
    if (!ref.current) return
    const style = getComputedStyle(ref.current)
    setRatio(contraste(style.color, style.backgroundColor))
  }, [])

  const aa = ratio !== undefined && ratio >= 4.5
  return (
    <li className="flex flex-col overflow-hidden rounded-carte border border-border">
      <div ref={ref} className={cn('flex h-16 items-center px-3 text-sm font-semibold', fond, texte)}>
        Aa · {nom}
      </div>
      <div className="flex flex-1 flex-col gap-0.5 bg-card px-3 py-2 text-xs">
        <span className="text-muted-foreground">{role}</span>
        <code className="text-[0.7rem] break-all text-muted-foreground">
          {fond} {texte}
        </code>
        {ratio !== undefined && (
          <span className={cn('inline-flex items-center gap-1 font-semibold', aa ? 'text-success' : 'text-destructive')}>
            {aa ? <CheckCircleIcon aria-hidden="true" size={14} /> : <XCircleIcon aria-hidden="true" size={14} />}
            {ratio.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} : 1 · {aa ? 'AA' : 'sous AA'}
          </span>
        )}
      </div>
    </li>
  )
}

const PAIRES: { fond: string; texte: string; nom: string; role: string }[] = [
  { fond: 'bg-primary', texte: 'text-primary-foreground', nom: 'Violet vif', role: 'Boutons et liens d’action' },
  { fond: 'bg-sidebar', texte: 'text-sidebar-foreground', nom: 'Violet nuit', role: 'Barre latérale, violet décoratif' },
  { fond: 'bg-background', texte: 'text-foreground', nom: 'Fond de page', role: 'Texte courant' },
  { fond: 'bg-card', texte: 'text-muted-foreground', nom: 'Texte secondaire', role: 'Aides, dates, légendes' },
  { fond: 'bg-card', texte: 'text-accent-text', nom: 'Accent', role: 'Texte ou icône accent (framboise)' },
  { fond: 'bg-card', texte: 'text-destructive', nom: 'Danger', role: 'En retard, erreurs (avec icône)' },
  { fond: 'bg-success-bg', texte: 'text-success', nom: 'Succès', role: 'Signé, objectif atteint' },
  { fond: 'bg-warning-bg', texte: 'text-warning', nom: 'Attention', role: 'Relance proche, score moyen' },
  { fond: 'bg-violet-pastel', texte: 'text-violet-texte', nom: 'Violet', role: 'Proposition envoyée, notes privées' },
  { fond: 'bg-rose-pastel', texte: 'text-rose-texte', nom: 'Rose', role: 'En discussion, réponse' },
  { fond: 'bg-orange-pastel', texte: 'text-orange-texte', nom: 'Orange', role: 'Contacté, relance' },
  { fond: 'bg-bleu-pastel', texte: 'text-bleu-texte', nom: 'Bleu', role: 'À contacter, premier contact' },
  { fond: 'bg-vert-pastel', texte: 'text-vert-texte', nom: 'Vert', role: 'Signé, bon score' },
  { fond: 'bg-gris-pastel', texte: 'text-gris-texte', nom: 'Gris', role: 'Pas pour cette fois' },
]

const FAMILLES = ['violet', 'rose', 'orange', 'bleu', 'vert', 'gris'] as const
/** Classes écrites en entier pour que Tailwind les génère */
const TONS: Record<(typeof FAMILLES)[number], [string, string, string]> = {
  violet: ['bg-violet', 'bg-violet-pastel', 'bg-violet-texte'],
  rose: ['bg-rose', 'bg-rose-pastel', 'bg-rose-texte'],
  orange: ['bg-orange', 'bg-orange-pastel', 'bg-orange-texte'],
  bleu: ['bg-bleu', 'bg-bleu-pastel', 'bg-bleu-texte'],
  vert: ['bg-vert', 'bg-vert-pastel', 'bg-vert-texte'],
  gris: ['bg-gris', 'bg-gris-pastel', 'bg-gris-texte'],
}

function Section({ id, titre, intro, children }: { id: string; titre: string; intro: string; children: ReactNode }) {
  return (
    <Bloc id={id} titre={titre}>
      <p className="-mt-2 mb-4 text-sm text-muted-foreground">{intro}</p>
      {children}
    </Bloc>
  )
}

function Etiquette({ children }: { children: ReactNode }) {
  return <p className="mb-2 text-xs font-semibold text-muted-foreground">{children}</p>
}

export default function DesignSystem() {
  const [radio, setRadio] = useState('hebdo')

  return (
    <div className="flex flex-col gap-6">
      <Section
        id="ds-couleurs"
        titre="Couleurs et contrastes"
        intro="Six familles en trois tons (vif pour les points et barres, pastel pour les fonds, texte pour lire sur le pastel). La couleur est réservée aux choses à faire et aux étapes, et n’est jamais la seule information. Contrastes mesurés en direct : AA demande 4,5 : 1 pour le texte courant."
      >
        <Etiquette>Familles : vif · pastel · texte</Etiquette>
        <ul className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {FAMILLES.map((f) => (
            <li key={f}>
              <div className="flex h-10 overflow-hidden rounded-carte" aria-hidden="true">
                {TONS[f].map((classe) => (
                  <span key={classe} className={cn('flex-1', classe)} />
                ))}
              </div>
              <p className="mt-1 text-sm capitalize">{f}</p>
            </li>
          ))}
        </ul>
        <Etiquette>Paires texte sur fond utilisées dans l’interface</Etiquette>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
          {PAIRES.map((p) => (
            <Echantillon key={p.nom} {...p} />
          ))}
        </ul>
      </Section>

      <Section
        id="ds-typo"
        titre="Typographie"
        intro="Poppins pour les titres, DM Sans pour le texte. Texte courant à 13 px, jamais moins de 12 px."
      >
        <div className="flex flex-col gap-3">
          <p className="font-heading text-3xl font-bold tracking-tight">Titre de page · Poppins 30</p>
          <p className="font-heading text-base font-semibold">Titre de bloc · Poppins 16</p>
          <p className="text-sm">Texte courant · DM Sans 13 : Rencontré Julie, gérante de la boulangerie à Montauban.</p>
          <p className="text-xs text-muted-foreground">Petit texte · DM Sans 12 : dates, aides, légendes.</p>
        </div>
      </Section>

      <Section
        id="ds-boutons"
        titre="Boutons"
        intro="Petits, texte seul, arrondis. Un bouton plein par bloc ou par ligne. Zone cliquable de 40 px de haut, focus visible au clavier (essayez avec Tab)."
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm">Principal</Button>
          <Button size="sm" variant="outline">
            Secondaire
          </Button>
          <Button size="sm" disabled>
            Bloqué
          </Button>
          <Button size="sm" variant="pointille">
            <span aria-hidden="true">+</span> Ajouter
          </Button>
          <Button size="sm" variant="link">
            <span>Lien d’action</span>
          </Button>
          <Button size="sm" className="font-semibold">
            <SparkleIcon aria-hidden="true" size={16} />
            Préparer un message
          </Button>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Seule exception aux boutons sans icône : les actions d’IA, avec l’étoile Sparkle.
        </p>
      </Section>

      <Section
        id="ds-tags"
        titre="Étiquettes, étapes et tâches"
        intro="Type de cible, étapes du kanban et types de tâches : toujours une couleur avec son libellé."
      >
        <Etiquette>Types de cible</Etiquette>
        <div className="mb-5 flex flex-wrap gap-2">
          {(['tpe_pme', 'porteur_projet', 'agence', 'esn'] as TypeCible[]).map((t) => (
            <BadgeCible key={t} type={t} />
          ))}
        </div>
        <Etiquette>Étapes du kanban (en-têtes de colonne)</Etiquette>
        <div className="mb-5 flex flex-wrap gap-2">
          {ORDRE_ETAPES.map((e) => (
            <span key={e} className={cn('rounded-full px-3 py-1 text-xs font-semibold', COULEURS_ETAPE[e].etiquette)}>
              {LIBELLES_ETAPE[e]}
            </span>
          ))}
        </div>
        <Etiquette>Tâches de « À faire aujourd’hui » : tag et bordure gauche</Etiquette>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {(['premier_contact', 'relance', 'reponse', 'proposition'] as TypeAction[]).map((t) => (
            <div
              key={t}
              className={cn('flex items-center gap-2 rounded-carte border-l-4 bg-background px-3 py-2', COULEURS_TYPE_ACTION[t].bordure)}
            >
              <span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', COULEURS_TYPE_ACTION[t].etiquetteForte)}>
                {LIBELLES_TYPE_ACTION[t]}
              </span>
              <span className="text-sm">Boulangerie Martin</span>
            </div>
          ))}
        </div>
      </Section>

      <Section
        id="ds-formulaires"
        titre="Champs et messages"
        intro="Chaque champ a un libellé visible. Une erreur est dite en texte, reliée au champ (aria-describedby), jamais par la couleur seule."
      >
        <div className="grid gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-4">
            <Champ id="ds-champ" libelle="Nom de l’entreprise">
              <Input id="ds-champ" placeholder="Ex. : Boulangerie Martin" className="h-10" />
            </Champ>
            <Champ id="ds-champ-erreur" libelle="Email" erreur="Cet email ne semble pas valide.">
              <Input
                id="ds-champ-erreur"
                defaultValue="julie@"
                aria-invalid
                aria-describedby={idErreur('ds-champ-erreur')}
                className="h-10"
              />
            </Champ>
          </div>
          <div className="flex flex-col gap-4">
            <div className="flex min-h-10 items-center gap-3">
              <Checkbox id="ds-case" defaultChecked />
              <Label htmlFor="ds-case" className="font-normal">
                Note privée (jamais envoyée à l’IA)
              </Label>
            </div>
            <RadioGroup value={radio} onValueChange={setRadio} aria-label="Rythme" className="flex gap-6">
              {[
                ['quotidien', 'Chaque jour'],
                ['hebdo', '1 à 2 fois par semaine'],
              ].map(([v, l]) => (
                <Label key={v} htmlFor={`ds-radio-${v}`} className="flex min-h-10 cursor-pointer items-center gap-2.5 font-normal">
                  <RadioGroupItem id={`ds-radio-${v}`} value={v} />
                  {l}
                </Label>
              ))}
            </RadioGroup>
            <p className="inline-flex items-center gap-1.5 text-sm text-destructive">
              <WarningIcon aria-hidden="true" size={16} />
              En retard de 2 jours
            </p>
            <p className="rounded-carte bg-surface-neutre p-3 text-sm">
              Encart de formulaire (gris neutre) : message de l’IA, fiche rattachée.
            </p>
            <Alerte genre="bloquant" titre="Alerte bloquante :">
              une action est empêchée ou a échoué.
            </Alerte>
            <Alerte genre="information" titre="Pour information :">
              à vérifier, sans bloquer (doublon possible…).
            </Alerte>
            <Alerte genre="validation" titre="Validation :">
              l’action a réussi.
            </Alerte>
          </div>
        </div>
      </Section>

      <Section
        id="ds-accessibilite"
        titre="Choix d’accessibilité"
        intro="Appliqués dès la construction, pas ajoutés à la fin."
      >
        <ul className="grid gap-2 text-sm sm:grid-cols-2">
          {[
            'HTML sémantique d’abord (boutons, titres, listes, tableaux) ; ARIA seulement si nécessaire.',
            'Contraste AA minimum, mesuré ci-dessus ; texte de 12 px minimum.',
            'Aucune information par la couleur seule : libellé, chiffre ou icône en plus.',
            'Focus visible sur tout élément interactif ; zones cliquables de 40 px de haut.',
            'Glisser-déposer du kanban doublé par le menu « ⋯ › Déplacer vers… ».',
            'Graphiques doublés d’un tableau pour les lecteurs d’écran ; chargements annoncés (aria-live).',
            'Animations coupées si le système demande moins de mouvement (prefers-reduced-motion).',
            'Boutons icônes toujours nommés (aria-label) ; icônes décoratives masquées.',
          ].map((r) => (
            <li key={r} className="flex gap-2">
              <CheckCircleIcon aria-hidden="true" size={16} className="mt-0.5 shrink-0 text-violet-texte" />
              {r}
            </li>
          ))}
        </ul>
      </Section>
    </div>
  )
}
