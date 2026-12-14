import { useId, useMemo, useState, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router'
import { BuildingsIcon, MagnifyingGlassIcon, UserIcon } from '@phosphor-icons/react'

import { Input } from '@/components/ui/input'
import { tables } from '@/data/memoire'
import { useTable } from '@/hooks/useTable'
import { nomContact } from '@/lib/format'
import { cn } from '@/lib/utils'

const NB_RESULTATS_MAX = 8

/** Pour comparer sans tenir compte des accents, de la casse ni des espaces en trop */
function cle(texte: string | null | undefined): string {
  return (texte ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

interface Resultat {
  id: string
  genre: 'entreprise' | 'contact'
  libelle: string
  detail: string | null
  chemin: string
}

/**
 * Recherche simple dans la barre du haut : nom d'entreprise (nom affiché ou raison sociale) et nom de contact.
 * Les données sont déjà chargées dans l'application : on filtre sur place, sans appel au serveur.
 * Liste de résultats au clavier (flèches, Entrée, Échap) ; un résultat ouvre la fiche.
 */
export default function RechercheGlobale() {
  const entreprises = useTable(tables.entreprises)
  const contacts = useTable(tables.contacts)
  const postes = useTable(tables.postes)
  const naviguer = useNavigate()
  const idListe = useId()
  const [texte, setTexte] = useState('')
  const [ouverte, setOuverte] = useState(false)
  const [actif, setActif] = useState(0)

  const resultats = useMemo((): Resultat[] => {
    const cherche = cle(texte)
    if (cherche.length < 2) return []
    const trouveesEntreprises: Resultat[] = entreprises
      .filter((e) => !e.archivee_le && (cle(e.nom).includes(cherche) || cle(e.raison_sociale).includes(cherche)))
      .map((e) => ({
        id: e.id,
        genre: 'entreprise',
        libelle: e.nom,
        detail: e.ville,
        chemin: `/prospects/${e.id}`,
      }))
    const trouvesContacts: Resultat[] = contacts
      .filter((c) => !c.pseudonymise_le)
      .filter(
        (c) =>
          cle(`${c.prenom ?? ''} ${c.nom ?? ''}`).includes(cherche) ||
          cle(`${c.nom ?? ''} ${c.prenom ?? ''}`).includes(cherche),
      )
      .flatMap((c): Resultat[] => {
        const poste = postes.find((p) => p.contact_id === c.id && p.statut === 'actif')
        const entreprise = poste ? entreprises.find((e) => e.id === poste.entreprise_id) : undefined
        // Contact d'une entreprise archivée : sa fiche n'existe plus
        if (poste && (!entreprise || entreprise.archivee_le)) return []
        return [
          {
            id: c.id,
            genre: 'contact',
            libelle: nomContact(c),
            detail: entreprise ? `chez ${entreprise.nom}` : 'Porteur de projet',
            chemin: entreprise ? `/prospects/${entreprise.id}` : `/prospects/contact/${c.id}`,
          },
        ]
      })
    return [...trouveesEntreprises, ...trouvesContacts].slice(0, NB_RESULTATS_MAX)
  }, [texte, entreprises, contacts, postes])

  const listeVisible = ouverte && texte.trim().length >= 2
  const index = Math.min(actif, Math.max(resultats.length - 1, 0))

  function ouvrir(resultat: Resultat) {
    setTexte('')
    setOuverte(false)
    naviguer(resultat.chemin)
  }

  function clavier(evenement: KeyboardEvent<HTMLInputElement>) {
    if (evenement.key === 'ArrowDown' || evenement.key === 'ArrowUp') {
      evenement.preventDefault()
      setOuverte(true)
      if (resultats.length === 0) return
      const pas = evenement.key === 'ArrowDown' ? 1 : -1
      setActif((index + pas + resultats.length) % resultats.length)
    } else if (evenement.key === 'Enter') {
      if (listeVisible && resultats[index]) {
        evenement.preventDefault()
        ouvrir(resultats[index])
      }
    } else if (evenement.key === 'Escape') {
      if (listeVisible) {
        evenement.preventDefault()
        setOuverte(false)
      } else setTexte('')
    }
  }

  return (
    <search className="relative hidden min-w-0 flex-1 lg:block">
      <label htmlFor="recherche-globale" className="sr-only">
        Rechercher un prospect ou une entreprise
      </label>
      <MagnifyingGlassIcon
        aria-hidden="true"
        size={18}
        className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        id="recherche-globale"
        type="search"
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={listeVisible}
        aria-controls={idListe}
        aria-activedescendant={listeVisible && resultats[index] ? `${idListe}-${index}` : undefined}
        value={texte}
        onChange={(e) => {
          setTexte(e.target.value)
          setActif(0)
          setOuverte(true)
        }}
        onFocus={() => setOuverte(true)}
        // Laisse le temps au clic sur un résultat d'aboutir
        onBlur={() => setTimeout(() => setOuverte(false), 150)}
        onKeyDown={clavier}
        placeholder="Rechercher un prospect, une entreprise…"
        className="h-11 rounded-full border-transparent bg-card pl-10 shadow-xs"
      />
      <div
        className={cn(
          'absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-lg bg-card p-2 shadow-lg',
          !listeVisible && 'hidden',
        )}
      >
        <ul id={idListe} role="listbox" aria-label="Résultats de la recherche">
          {resultats.map((r, i) => {
            const Icone = r.genre === 'entreprise' ? BuildingsIcon : UserIcon
            return (
              <li
                key={`${r.genre}-${r.id}`}
                id={`${idListe}-${i}`}
                role="option"
                aria-selected={i === index}
                // mousedown plutôt que click : le champ ne perd pas le focus avant la navigation
                onMouseDown={(e) => {
                  e.preventDefault()
                  ouvrir(r)
                }}
                onMouseEnter={() => setActif(i)}
                className={cn(
                  'flex min-h-10 cursor-pointer items-center gap-3 rounded-carte px-3 py-2 text-sm',
                  i === index && 'bg-accent',
                )}
              >
                <Icone aria-hidden="true" size={18} className="shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1 truncate font-medium">{r.libelle}</span>
                {r.detail && <span className="shrink-0 truncate text-xs text-muted-foreground">{r.detail}</span>}
              </li>
            )
          })}
        </ul>
        {resultats.length === 0 && (
          <p role="status" className="px-3 py-2 text-sm text-muted-foreground">
            Aucun prospect ne correspond à « {texte.trim()} ».
          </p>
        )}
      </div>
    </search>
  )
}
