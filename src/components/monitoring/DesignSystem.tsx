import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import {
  ArchiveIcon,
  ArrowCircleDownIcon,
  ArrowCircleRightIcon,
  ArrowDownIcon,
  ArrowSquareOutIcon,
  ArrowUpIcon,
  BriefcaseIcon,
  BuildingsIcon,
  CalendarCheckIcon,
  CalendarDotsIcon,
  CalendarIcon,
  CalendarPlusIcon,
  CaretDoubleLeftIcon,
  CaretDoubleRightIcon,
  CaretDownIcon,
  CaretLeftIcon,
  CaretRightIcon,
  CaretUpIcon,
  CheckCircleIcon,
  CheckIcon,
  CheckSquareIcon,
  CircleDashedIcon,
  ClockIcon,
  CoinsIcon,
  CopyIcon,
  DatabaseIcon,
  DotsThreeIcon,
  DotsThreeOutlineIcon,
  EnvelopeIcon,
  FileTextIcon,
  FireIcon,
  GearSixIcon,
  HandCoinsIcon,
  HandshakeIcon,
  InfoIcon,
  KanbanIcon,
  LinkedinLogoIcon,
  LinkSimpleIcon,
  LockSimpleIcon,
  MagnifyingGlassIcon,
  MapPinIcon,
  MinusCircleIcon,
  NoteIcon,
  PaperPlaneTiltIcon,
  PencilIcon,
  PhoneIcon,
  PlusIcon,
  ProjectorScreenChartIcon,
  QuestionIcon,
  SealCheckIcon,
  SidebarIcon,
  SignOutIcon,
  SparkleIcon,
  SpeedometerIcon,
  StarIcon,
  TrashIcon,
  TrophyIcon,
  UserCirclePlusIcon,
  UserIcon,
  UserPlusIcon,
  UsersThreeIcon,
  VideoCameraIcon,
  WarningIcon,
  XCircleIcon,
  XIcon,
  type Icon,
  type IconWeight,
} from '@phosphor-icons/react'

import Alerte from '@/components/commun/Alerte'
import BadgeCible from '@/components/commun/BadgeCible'
import Bloc from '@/components/commun/Bloc'
import Champ from '@/components/commun/Champ'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import Score from '@/components/commun/Score'
import { BarreDeuxParties } from '@/components/fiche-prospect/DetailScore'
import { Progression } from '@/components/parcours/CadreParcours'
import { Barre } from '@/components/tableau-de-bord/MaProgression'
import { COULEURS_ETAPE, COULEURS_NIVEAU_SCORE, COULEURS_TYPE_ACTION } from '@/lib/couleurs'
import { idErreur } from '@/lib/formulaire'
import { cn } from '@/lib/utils'
import { libelleScore, niveauScore } from '@/lib/score'
import type { SiteStatut, TypeAction, TypeCible } from '@/types/database'
import { LIBELLES_ETAPE, LIBELLES_SITE_STATUT, LIBELLES_TYPE_ACTION, ORDRE_ETAPES } from '@/types/libelles'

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

/** Étiquettes fortes : couleur vive + texte foncé, pour un tag posé sur le fond gris d'une tâche (etiquetteForte) */
const PAIRES_FORTES: { fond: string; texte: string; nom: string; role: string }[] = [
  { fond: 'bg-bleu', texte: 'text-foreground', nom: 'Bleu vif', role: 'Tag Premier contact' },
  { fond: 'bg-orange', texte: 'text-foreground', nom: 'Orange vif', role: 'Tag Relance' },
  { fond: 'bg-rose', texte: 'text-foreground', nom: 'Rose vif', role: 'Tags Réponse, Rendez-vous à préparer, Document promis' },
  { fond: 'bg-sidebar', texte: 'text-sidebar-foreground', nom: 'Violet nuit', role: 'Tag Proposition (texte blanc)' },
  { fond: 'bg-gris', texte: 'text-foreground', nom: 'Gris vif', role: 'Tag Autre' },
  { fond: 'bg-vert', texte: 'text-foreground', nom: 'Vert vif', role: 'Même règle, aucune tâche verte pour l’instant' },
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

function Etiquette({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn('mb-2 text-xs font-semibold text-muted-foreground', className)}>{children}</p>
}

/* ---------- Typographie : styles mesurés dans le navigateur ---------- */

const NOMS_POIDS: Record<string, string> = { '400': 'Regular', '500': 'Medium', '600': 'SemiBold', '700': 'Bold' }

interface StyleTexte {
  balise: string
  role: string
  classes: string
  exemple: string
}

/** Un style de texte : son rôle, un exemple avec les vraies classes, puis police, graisse, taille et interligne lus sur l'exemple */
/** Fond réellement visible derrière un élément : le premier fond non transparent en remontant les parents */
function fondVisible(el: Element) {
  for (let e: Element | null = el; e; e = e.parentElement) {
    const fond = getComputedStyle(e).backgroundColor
    if (fond && fond !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(fond)) return fond
  }
  return 'rgb(255, 255, 255)'
}

/** Contraste d'un style de texte et seuil AA (WCAG : 3 : 1 pour un grand texte, 24 px ou 18,7 px en gras ; sinon 4,5 : 1) */
interface ContrasteTexte {
  ratio: number
  seuil: number
}

function SpecTypo({ balise, role, classes, exemple }: StyleTexte) {
  const ref = useRef<HTMLParagraphElement>(null)
  const [spec, setSpec] = useState<string>()
  const [mesure, setMesure] = useState<ContrasteTexte>()

  useLayoutEffect(() => {
    const mesurer = () => {
      if (!ref.current) return
      const s = getComputedStyle(ref.current)
      const famille = s.fontFamily.split(',')[0].replace(/["']/g, '')
      const poids = `${NOMS_POIDS[s.fontWeight] ?? ''} ${s.fontWeight}`.trim()
      const taille = Math.round(parseFloat(s.fontSize))
      const interligne = s.lineHeight === 'normal' ? '–' : `${Math.round(parseFloat(s.lineHeight))} px`
      setSpec(`${famille} · ${poids} · ${taille} px / ${interligne}`)
      const taillePx = parseFloat(s.fontSize)
      const grand = taillePx >= 24 || (taillePx >= 18.66 && Number(s.fontWeight) >= 700)
      setMesure({ ratio: contraste(s.color, fondVisible(ref.current)), seuil: grand ? 3 : 4.5 })
    }
    mesurer()
    // Le titre de page change de taille sur téléphone : on relit les valeurs au redimensionnement
    window.addEventListener('resize', mesurer)
    return () => window.removeEventListener('resize', mesurer)
  }, [])

  return (
    <li className="border-b border-border py-3 first:pt-0 last:border-0 last:pb-0">
      <p className="flex items-baseline gap-2 text-xs">
        <span className="shrink-0 rounded-full bg-background px-2 py-0.5 font-semibold">{balise}</span>
        <span className="text-muted-foreground">{role}</span>
      </p>
      <p ref={ref} className={cn('mt-1.5 truncate', classes)}>
        {exemple}
      </p>
      {spec && <p className="mt-1 text-xs text-muted-foreground tabular-nums">{spec}</p>}
      {mesure && <NiveauAA {...mesure} grand={mesure.seuil === 3} />}
    </li>
  )
}

/** « 15,8 : 1 · AA », en vert avec une coche, ou « sous AA » en rouge avec une croix : jamais la couleur seule */
function NiveauAA({ ratio, seuil, grand }: ContrasteTexte & { grand: boolean }) {
  const aa = ratio >= seuil
  return (
    <p className={cn('mt-0.5 inline-flex items-center gap-1 text-xs font-semibold', aa ? 'text-success' : 'text-destructive')}>
      {aa ? <CheckCircleIcon aria-hidden="true" size={14} /> : <XCircleIcon aria-hidden="true" size={14} />}
      {ratio.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} : 1 · {aa ? 'AA' : 'sous AA'}
      {grand && <span className="font-normal text-muted-foreground"> (grand texte, seuil 3 : 1)</span>}
    </p>
  )
}

const TITRES: StyleTexte[] = [
  { balise: 'H1', role: 'Titre de page (22 px sur téléphone)', classes: 'font-heading text-2xl font-bold tracking-tight md:text-3xl', exemple: 'Opportunités' },
  { balise: 'H1', role: 'Bandeau d’accueil du tableau de bord', classes: 'font-heading text-2xl font-semibold tracking-tight', exemple: 'Bonjour Camille' },
  { balise: 'H2', role: 'Titre de bloc et de fenêtre', classes: 'font-heading text-base font-semibold', exemple: 'À faire aujourd’hui' },
  { balise: 'H3', role: 'Rubrique d’un bloc ou d’une fenêtre, colonne et carte du kanban', classes: 'font-heading text-sm font-semibold', exemple: 'En discussion' },
  { balise: 'H4', role: 'Sous-groupe dans une rubrique', classes: 'text-xs font-semibold text-muted-foreground', exemple: 'Sur l’entreprise' },
]

const TEXTES: StyleTexte[] = [
  { balise: 'Texte', role: 'Texte courant', classes: 'text-sm', exemple: 'Rencontré Julie, gérante de la boulangerie à Montauban.' },
  { balise: 'Texte', role: 'Texte appuyé (nom, montant dans une ligne)', classes: 'text-sm font-semibold', exemple: 'Boulangerie Martin · 1 500 €' },
  { balise: 'Bouton', role: 'Libellé des boutons', classes: 'text-sm font-medium', exemple: 'Ouvrir la fiche' },
  { balise: 'Petit', role: 'Dates, aides, légendes, sources', classes: 'text-xs text-muted-foreground', exemple: 'Il y a 3 jours · Source : INSEE (base Sirene)' },
  { balise: 'Étiquette', role: 'Tags, compteurs, pastilles', classes: 'text-xs font-semibold', exemple: 'Relance' },
  { balise: 'Chiffre', role: 'Chiffre clé', classes: 'font-heading text-xl font-semibold tracking-tight', exemple: '12 400 €' },
]

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz'

/** Spécimen d'une police : nom, rôle, alphabet et graisses chargées */
function SpecimenPolice({ nom, role, classe, graisses }: { nom: string; role: string; classe: string; graisses: [string, string][] }) {
  return (
    <div className="rounded-carte bg-background p-4">
      <p className="text-xs text-muted-foreground">{role}</p>
      <p className={cn('mt-1 text-2xl font-semibold', classe)}>{nom}</p>
      <p className={cn('mt-2 text-base break-all', classe)}>{ALPHABET}</p>
      <p className={cn('text-base break-all', classe)}>{ALPHABET.toUpperCase()}</p>
      <p className={cn('text-base', classe)}>0123456789 € « » ’ é è à ç</p>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
        {graisses.map(([poids, libelle]) => (
          <li key={poids} className={cn('text-sm', classe, poids)}>
            {libelle}
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ---------- Icônes ---------- */

interface Pictogramme {
  Icone: Icon
  nom: string
  usage: string
  graisse?: IconWeight
  classe?: string
}

const ICONES: { groupe: string; liste: Pictogramme[] }[] = [
  {
    groupe: 'Navigation',
    liste: [
      { Icone: ProjectorScreenChartIcon, nom: 'ProjectorScreenChart', usage: 'Tableau de bord' },
      { Icone: KanbanIcon, nom: 'Kanban', usage: 'Opportunités' },
      { Icone: UsersThreeIcon, nom: 'UsersThree', usage: 'Prospects' },
      { Icone: CalendarCheckIcon, nom: 'CalendarCheck', usage: 'Rendez-vous' },
      { Icone: GearSixIcon, nom: 'GearSix', usage: 'Paramètres' },
      { Icone: SpeedometerIcon, nom: 'Speedometer', usage: 'Monitoring' },
      { Icone: QuestionIcon, nom: 'Question', usage: 'Aide, critère inconnu' },
      { Icone: CaretDoubleLeftIcon, nom: 'CaretDoubleLeft', usage: 'Replier le menu (bold)', graisse: 'bold' },
      { Icone: CaretDoubleRightIcon, nom: 'CaretDoubleRight', usage: 'Déplier le menu (bold)', graisse: 'bold' },
      { Icone: SidebarIcon, nom: 'Sidebar', usage: 'Menu (composant shadcn)' },
      { Icone: MagnifyingGlassIcon, nom: 'MagnifyingGlass', usage: 'Recherche' },
      { Icone: SignOutIcon, nom: 'SignOut', usage: 'Se déconnecter' },
      { Icone: DatabaseIcon, nom: 'Database', usage: 'Données de démo' },
    ],
  },
  {
    groupe: 'Actions',
    liste: [
      { Icone: SparkleIcon, nom: 'Sparkle', usage: 'IA' },
      { Icone: DotsThreeOutlineIcon, nom: 'DotsThreeOutline', usage: 'Menu « ⋯ »' },
      { Icone: DotsThreeIcon, nom: 'DotsThree', usage: 'Fil d’Ariane replié' },
      { Icone: PlusIcon, nom: 'Plus', usage: 'Ajouter' },
      { Icone: PencilIcon, nom: 'Pencil', usage: 'Modifier' },
      { Icone: TrashIcon, nom: 'Trash', usage: 'Supprimer' },
      { Icone: ArchiveIcon, nom: 'Archive', usage: 'Archiver' },
      { Icone: CopyIcon, nom: 'Copy', usage: 'Copier' },
      { Icone: CheckIcon, nom: 'Check', usage: 'Copié, case cochée' },
      { Icone: XIcon, nom: 'X', usage: 'Retirer un choix' },
      { Icone: ArrowUpIcon, nom: 'ArrowUp', usage: 'Monter une offre' },
      { Icone: ArrowDownIcon, nom: 'ArrowDown', usage: 'Descendre une offre' },
      { Icone: ArrowCircleRightIcon, nom: 'ArrowCircleRight', usage: 'Voir le brouillon' },
      { Icone: ArrowCircleDownIcon, nom: 'ArrowCircleDown', usage: 'Voir plus, déplier' },
      { Icone: ArrowSquareOutIcon, nom: 'ArrowSquareOut', usage: 'Ouvrir un lien' },
      { Icone: PaperPlaneTiltIcon, nom: 'PaperPlaneTilt', usage: 'Marquer comme envoyé' },
      { Icone: CheckSquareIcon, nom: 'CheckSquare', usage: 'Marquer comme fait' },
      { Icone: CalendarPlusIcon, nom: 'CalendarPlus', usage: 'Programmer une relance' },
      { Icone: UserPlusIcon, nom: 'UserPlus', usage: 'Ajouter un contact' },
      { Icone: UserCirclePlusIcon, nom: 'UserCirclePlus', usage: 'Prospect ajouté' },
    ],
  },
  {
    groupe: 'Échanges et coordonnées (16 px dans une ligne)',
    liste: [
      { Icone: EnvelopeIcon, nom: 'Envelope', usage: 'Email' },
      { Icone: PhoneIcon, nom: 'Phone', usage: 'Téléphone, appel' },
      { Icone: VideoCameraIcon, nom: 'VideoCamera', usage: 'Visio' },
      { Icone: CalendarIcon, nom: 'Calendar', usage: 'Rendez-vous sur place' },
      { Icone: HandshakeIcon, nom: 'Handshake', usage: 'Rencontre' },
      { Icone: NoteIcon, nom: 'Note', usage: 'Note' },
      { Icone: FileTextIcon, nom: 'FileText', usage: 'Document' },
      { Icone: LinkSimpleIcon, nom: 'LinkSimple', usage: 'Lien (regular)', graisse: 'regular' },
      { Icone: LinkedinLogoIcon, nom: 'LinkedinLogo', usage: 'LinkedIn' },
      { Icone: MapPinIcon, nom: 'MapPin', usage: 'Ville, adresse' },
      { Icone: BuildingsIcon, nom: 'Buildings', usage: 'Entreprise' },
      { Icone: UserIcon, nom: 'User', usage: 'Contact (recherche)' },
      { Icone: LockSimpleIcon, nom: 'LockSimple', usage: 'Note privée' },
    ],
  },
  {
    groupe: 'États et repères',
    liste: [
      { Icone: CalendarDotsIcon, nom: 'CalendarDots', usage: 'Aujourd’hui' },
      { Icone: WarningIcon, nom: 'Warning', usage: 'En retard, alerte', classe: 'text-destructive' },
      { Icone: InfoIcon, nom: 'Info', usage: 'Alerte d’information' },
      { Icone: CheckCircleIcon, nom: 'CheckCircle', usage: 'Validation, critère rempli', classe: 'text-success' },
      { Icone: XCircleIcon, nom: 'XCircle', usage: 'Action annulée' },
      { Icone: MinusCircleIcon, nom: 'MinusCircle', usage: 'Critère non rempli' },
      { Icone: CircleDashedIcon, nom: 'CircleDashed', usage: 'Critère neutre' },
      { Icone: ClockIcon, nom: 'Clock', usage: 'Heure, dernière activité' },
      { Icone: FireIcon, nom: 'Fire', usage: 'Jours d’affilée', classe: 'text-orange' },
      { Icone: StarIcon, nom: 'Star', usage: 'Prioritaire', classe: 'text-etoile' },
      { Icone: TrophyIcon, nom: 'Trophy', usage: 'Meilleure semaine' },
      { Icone: BriefcaseIcon, nom: 'Briefcase', usage: 'Opportunités en cours' },
      { Icone: CoinsIcon, nom: 'Coins', usage: 'Montant en jeu' },
      { Icone: SealCheckIcon, nom: 'SealCheck', usage: 'Signés ce mois' },
      { Icone: HandCoinsIcon, nom: 'HandCoins', usage: 'Montant signé ce mois' },
    ],
  },
  {
    groupe: 'Contrôles',
    liste: [
      { Icone: CaretDownIcon, nom: 'CaretDown', usage: 'Liste déroulante' },
      { Icone: CaretUpIcon, nom: 'CaretUp', usage: 'Liste déroulante' },
      { Icone: CaretLeftIcon, nom: 'CaretLeft', usage: 'Précédent, retour' },
      { Icone: CaretRightIcon, nom: 'CaretRight', usage: 'Suivant, fil d’Ariane' },
    ],
  },
]

export default function DesignSystem() {
  const [radio, setRadio] = useState('hebdo')
  const [site, setSite] = useState<SiteStatut>('a_verifier')
  const nbIcones = ICONES.reduce((n, g) => n + g.liste.length, 0)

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
        <ul className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
          {PAIRES.map((p) => (
            <Echantillon key={p.nom} {...p} />
          ))}
        </ul>
        <Etiquette>Étiquettes fortes : couleur vive et texte foncé, pour les tags des tâches posés sur le fond gris</Etiquette>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {PAIRES_FORTES.map((p) => (
            <Echantillon key={p.nom} {...p} />
          ))}
        </ul>
      </Section>

      <Section
        id="ds-typo"
        titre="Typographie"
        intro="Poppins pour les titres, DM Sans pour le texte. Texte courant à 13 px, jamais moins de 12 px. Police, graisse, taille, interligne et contraste sont lus dans le navigateur sur chaque exemple, sur le fond blanc des blocs (AA : 4,5 : 1, ou 3 : 1 pour un grand texte)."
      >
        <div className="grid gap-6 lg:grid-cols-[6fr_5fr_5fr] lg:divide-x lg:divide-border">
          <div className="min-w-0 lg:pr-6">
            <Etiquette>Titres</Etiquette>
            <ul>
              {TITRES.map((t) => (
                <SpecTypo key={t.role} {...t} />
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted-foreground">H5 et H6 ne sont pas utilisés : l’échelle s’arrête au H4.</p>
          </div>
          <div className="min-w-0 lg:px-6">
            <Etiquette>Texte</Etiquette>
            <ul>
              {TEXTES.map((t) => (
                <SpecTypo key={t.role} {...t} />
              ))}
            </ul>
          </div>
          <div className="flex min-w-0 flex-col gap-4 lg:pl-6">
            <Etiquette className="mb-0">Polices</Etiquette>
            <SpecimenPolice
              nom="Poppins"
              role="Titres et chiffres clés"
              classe="font-heading"
              graisses={[
                ['font-medium', 'Medium 500'],
                ['font-semibold', 'SemiBold 600'],
                ['font-bold', 'Bold 700'],
              ]}
            />
            <SpecimenPolice
              nom="DM Sans"
              role="Texte, boutons, champs"
              classe="font-sans"
              graisses={[
                ['font-normal', 'Regular 400'],
                ['font-medium', 'Medium 500'],
                ['font-semibold', 'SemiBold 600'],
                ['font-bold', 'Bold 700'],
              ]}
            />
          </div>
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
        intro="Type de cible, étapes du kanban, types de tâches et niveaux de score : toujours une couleur avec son libellé."
      >
        <div className="grid gap-6 md:grid-cols-2 md:divide-x md:divide-border">
          <div className="min-w-0 md:pr-6">
            <Etiquette>Types de cible</Etiquette>
            <div className="mb-5 flex flex-wrap gap-2">
              {(['tpe_pme', 'porteur_projet', 'agence', 'esn'] as TypeCible[]).map((t) => (
                <BadgeCible key={t} type={t} />
              ))}
            </div>
            <Etiquette>Étapes du kanban (en-têtes de colonne, en pastel)</Etiquette>
            <div className="flex flex-wrap gap-2">
              {ORDRE_ETAPES.map((e) => (
                <span key={e} className={cn('rounded-full px-3 py-1 text-xs font-semibold', COULEURS_ETAPE[e].etiquette)}>
                  {LIBELLES_ETAPE[e]}
                </span>
              ))}
            </div>
          </div>
          <div className="min-w-0 md:pl-6">
            <Etiquette>Tâches de « À faire aujourd’hui » : tag fort et bordure gauche</Etiquette>
            <div className="mb-5 grid gap-2 sm:grid-cols-2">
              {(['premier_contact', 'relance', 'reponse', 'proposition'] as TypeAction[]).map((t) => (
                <div
                  key={t}
                  className={cn('flex items-center gap-2 rounded-carte border-l-4 bg-background px-3 py-2', COULEURS_TYPE_ACTION[t].bordure)}
                >
                  <span className={cn('shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold', COULEURS_TYPE_ACTION[t].etiquetteForte)}>
                    {LIBELLES_TYPE_ACTION[t]}
                  </span>
                  <span className="truncate text-sm">Boulangerie Martin</span>
                </div>
              ))}
            </div>
            <Etiquette>Score de la fiche : pastille selon la tranche</Etiquette>
            <div className="flex flex-wrap gap-2">
              {[62, 41, 22].map((score) => (
                <span key={score} className={cn('rounded-full px-3 py-1 text-xs font-semibold', COULEURS_NIVEAU_SCORE[niveauScore(score)])}>
                  {score} / 100 · {libelleScore(score)}
                </span>
              ))}
            </div>
          </div>
        </div>
      </Section>

      <Section
        id="ds-formulaires"
        titre="Champs de formulaire"
        intro="Chaque champ a un libellé visible et 40 px de haut. Une erreur est dite en texte rouge sous le champ, reliée à lui (aria-describedby), jamais par la couleur seule."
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
            <Champ id="ds-select" libelle="Site web (liste déroulante)">
              <Select value={site} onValueChange={(v) => setSite(v as SiteStatut)}>
                <SelectTrigger id="ds-select" className="h-10! w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(LIBELLES_SITE_STATUT) as SiteStatut[]).map((s) => (
                    <SelectItem key={s} value={s} className="min-h-10">
                      {LIBELLES_SITE_STATUT[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Champ>
          </div>
          <div className="flex flex-col gap-4">
            <div className="flex min-h-10 items-center gap-3">
              <Checkbox id="ds-case" defaultChecked />
              <Label htmlFor="ds-case" className="font-normal">
                Note privée (jamais envoyée à l’IA)
              </Label>
            </div>
            <RadioGroup value={radio} onValueChange={setRadio} aria-label="Rythme" className="flex flex-wrap gap-x-6">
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
            <p className="rounded-carte bg-surface-neutre p-3 text-sm">
              Encart de formulaire (gris neutre) : message de l’IA, fiche rattachée, recherche d’entreprise, notes.
            </p>
          </div>
        </div>
      </Section>

      <Section
        id="ds-alertes"
        titre="Messages d’alerte"
        intro="Toujours un encart sur fond pâle, avec une icône et un texte, par le composant Alerte : trois genres, jamais de couleur au cas par cas."
      >
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <Etiquette>Bloquant (rouge)</Etiquette>
            <Alerte genre="bloquant" titre="Phrase trop vague :">
              l’IA n’a pas trouvé de prospect. Précisez un nom ou une entreprise.
            </Alerte>
          </div>
          <div>
            <Etiquette>Information (jaune-orangé)</Etiquette>
            <Alerte genre="information" titre="Doublon possible :">
              « Biotiful Pain » existe déjà. Vérifiez avant de valider.
            </Alerte>
          </div>
          <div>
            <Etiquette>Validation (vert)</Etiquette>
            <Alerte genre="validation" titre="Enregistré :">
              la fiche et la prochaine action sont créées.
            </Alerte>
          </div>
        </div>
        <Etiquette className="mt-6">Hors encart : « En retard », en texte rouge sans fond</Etiquette>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
          <p className="inline-flex items-center gap-1.5 text-sm text-destructive">
            <WarningIcon aria-hidden="true" size={16} />
            En retard de 2 jours
          </p>
        </div>
      </Section>

      <Section
        id="ds-progression"
        titre="Barres de progression"
        intro="Dégradé violet → rose. La barre est décorative : le texte ou le chiffre à côté porte toujours l’information."
      >
        <div className="grid gap-x-10 gap-y-8 md:grid-cols-2">
          <div>
            <Etiquette>Étapes du parcours de démarrage</Etiquette>
            <Progression etape={2} />
          </div>
          <div>
            <Etiquette>Ma progression : cette semaine</Etiquette>
            <p className="text-sm">
              <span className="font-heading text-xl font-semibold">3</span>
              <span className="text-muted-foreground"> / 5 actions faites</span>
            </p>
            <Barre valeur={3} max={5} />
          </div>
          <div>
            <Etiquette>Score d’une carte du kanban (normal, puis provisoire)</Etiquette>
            <div className="flex flex-col gap-4">
              <Score score={48} raison="Sites web · 1 à 9 salariés · besoin exprimé" />
              <Score score={26} raison="Sites web · effectif inconnu" criteresConnus={{ connus: 2, total: 5 }} />
            </div>
          </div>
          <div>
            <Etiquette>Détail du score (fiche) : profil sur 60, échanges sur 40</Etiquette>
            <BarreDeuxParties profil={42} echanges={10} />
          </div>
        </div>
      </Section>

      <Section
        id="ds-icones"
        titre="Icônes"
        intro={`Phosphor uniquement : les ${nbIcones} icônes de l’application. Graisse fill et 20 px par défaut, 16 px dans une ligne de texte. Exceptions : le lien en regular, le chevron du menu en bold, l’étoile « prioritaire » en jaune.`}
      >
        <div className="flex flex-col gap-6">
          {ICONES.map((g) => (
            <div key={g.groupe}>
              <Etiquette>{g.groupe}</Etiquette>
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
                {g.liste.map(({ Icone, nom, usage, graisse, classe }) => (
                  <li key={nom} className="flex flex-col items-center gap-1 rounded-carte bg-background px-2 py-3 text-center">
                    <Icone aria-hidden="true" weight={graisse} className={classe} />
                    <span className="text-xs font-semibold break-all">{nom}</span>
                    <span className="text-xs text-muted-foreground">{usage}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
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
