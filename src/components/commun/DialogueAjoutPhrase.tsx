import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { PlusIcon, SparkleIcon, TrashIcon } from '@phosphor-icons/react'

import { Button } from '@/components/ui/button'
import Alerte from '@/components/commun/Alerte'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import ContenuDialogue, { PiedDialogue } from '@/components/commun/ContenuDialogue'
import Champ from '@/components/commun/Champ'
import AnimationIA from '@/components/commun/AnimationIA'
import RechercheEntreprise from '@/components/commun/RechercheEntreprise'
import { tables } from '@/data/memoire'
import { enregistrerFiche, type FicheValidee } from '@/hooks/ajoutProspect'
import type { ChampsEntreprise } from '@/hooks/useFicheProspect'
import { useCriteres } from '@/hooks/useCriteres'
import { useOffres } from '@/hooks/useOffres'
import { useProfil } from '@/hooks/useProfil'
import { useTable } from '@/hooks/useTable'
import { jourISO } from '@/lib/dates'
import { DEPARTEMENTS, libelleDepartement, nomDepartement } from '@/lib/departements'
import { idErreur } from '@/lib/formulaire'
import { analyserPhrase, type PropositionIA } from '@/lib/ia'
import { doublonsPossibles } from '@/lib/noms-entreprise'
import { useDoublonsContactBase, useDoublonsEntrepriseBase } from '@/hooks/useDoublonsBase'
import { ETAPES_EN_JEU } from '@/lib/opportunites'
import { dateSelonRythme } from '@/lib/prochaine-seance'
import {
  communesDuNom,
  enCasseTitre,
  type CommuneTrouvee,
  type ResultatEntreprise,
} from '@/lib/recherche-entreprises'
import { LIBELLES_SIGNAL, POINTS_PAR_SIGNAL } from '@/lib/score'
import type {
  CanalContact,
  Etape,
  SignalPotentiel,
  SiteStatut,
  TypeAction,
  TypeCible,
  TypeEchange,
} from '@/types/database'
import {
  LIBELLES_ETAPE,
  LIBELLES_SITE_STATUT,
  LIBELLES_TYPE_ACTION,
  LIBELLES_TYPE_CIBLE,
  LIBELLES_TYPE_ECHANGE,
  libelleEffectif,
} from '@/types/libelles'

interface DialogueAjoutPhraseProps {
  /** La phrase envoyée ; null = fenêtre fermée */
  phrase: string | null
  onFermer: () => void
  /** Fiche enregistrée : son nom et son adresse */
  onEnregistree: (nom: string, chemin: string) => void
}

type Etat =
  | { genre: 'analyse' }
  | {
      genre: 'formulaire'
      proposition: PropositionIA | null
      message: string | null
    }

/**
 * Ajout en une phrase (F1) : la phrase part à l'IA, qui propose une fiche ; l'utilisateur la vérifie et la valide.
 * Rien n'est enregistré avant « Valider ». Si l'IA échoue ou manque d'informations : formulaire vide, phrase gardée en note.
 */
export default function DialogueAjoutPhrase({ phrase, onFermer, onEnregistree }: DialogueAjoutPhraseProps) {
  const [etat, setEtat] = useState<Etat>({ genre: 'analyse' })
  // Numéro de la demande en cours : une réponse arrivée après « Annuler » est ignorée
  const demande = useRef(0)

  useEffect(() => {
    if (phrase === null) return
    const numero = ++demande.current
    setEtat({ genre: 'analyse' })
    analyserPhrase(phrase)
      .then(({ proposition }) => {
        if (numero !== demande.current) return
        setEtat(
          proposition.suffisant
            ? { genre: 'formulaire', proposition, message: null }
            : {
                genre: 'formulaire',
                proposition: null,
                message:
                  'Pas assez d’informations pour préparer une fiche : complétez-la vous-même. Votre phrase est gardée en note.',
              },
        )
      })
      .catch(() => {
        if (numero !== demande.current) return
        setEtat({
          genre: 'formulaire',
          proposition: null,
          message: 'L’IA n’a pas pu préparer la fiche. Remplissez-la vous-même : votre phrase est gardée en note.',
        })
      })
  }, [phrase])

  function fermer() {
    demande.current++
    onFermer()
  }

  return (
    <Dialog open={phrase !== null} onOpenChange={(o) => !o && fermer()}>
      {/* Petite fenêtre pendant que l'IA travaille, grande pour vérifier la fiche */}
      <ContenuDialogue taille={etat.genre === 'analyse' ? 's' : 'l'}>
        {phrase !== null && etat.genre === 'analyse' && (
          <div className="grid gap-4">
            <DialogHeader>
              <DialogTitle className="text-center">L’IA prépare la fiche</DialogTitle>
              <DialogDescription className="line-clamp-3 text-center">« {phrase} »</DialogDescription>
            </DialogHeader>
            <AnimationIA />
            <p role="status" className="sr-only">
              L’IA prépare la fiche, quelques secondes.
            </p>
            <PiedDialogue>
              <Button type="button" size="sm" variant="outline" onClick={fermer}>
                Annuler
              </Button>
            </PiedDialogue>
          </div>
        )}
        {phrase !== null && etat.genre === 'formulaire' && (
          <Formulaire
            phrase={phrase}
            proposition={etat.proposition}
            message={etat.message}
            onAnnuler={fermer}
            onEnregistree={onEnregistree}
          />
        )}
      </ContenuDialogue>
    </Dialog>
  )
}

/* ---------- Formulaire de validation ---------- */

const vide = (v: string) => v.trim() || null

/** Données officielles de l'entreprise choisie dans la base Sirene, sans champ à l'écran */
type Officiel = Pick<
  ChampsEntreprise,
  | 'siret'
  | 'adresse'
  | 'code_postal'
  | 'departement'
  | 'secteur_code'
  | 'secteur_libelle'
  | 'effectif'
  | 'date_creation'
  | 'nb_etablissements'
  | 'raison_sociale'
  | 'est_siege'
  | 'ville_siege'
>

const CANAUX: Record<CanalContact, string> = {
  telephone: 'Téléphone',
  email: 'Email',
  rencontre: 'Rencontre',
  autre: 'Autre',
}

interface FormulaireProps {
  phrase: string
  proposition: PropositionIA | null
  message: string | null
  onAnnuler: () => void
  onEnregistree: (nom: string, chemin: string) => void
}

function Formulaire({ phrase, proposition: p, message, onAnnuler, onEnregistree }: FormulaireProps) {
  const profil = useProfil()
  const offres = useOffres()
  const criteres = useCriteres()
  const entreprises = useTable(tables.entreprises)
  const contacts = useTable(tables.contacts)
  const postes = useTable(tables.postes)
  const refus = useTable(tables.nePlusContacter)
  const aujourdhui = jourISO(new Date())

  // Entreprise
  const [existanteId, setExistanteId] = useState<string | null>(null)
  const [nom, setNom] = useState(p?.entreprise.nom ?? '')
  const [ville, setVille] = useState(p?.entreprise.ville ?? '')
  const [typeCible, setTypeCible] = useState<TypeCible | ''>(p?.entreprise.type_cible ?? '')
  const [siteStatut, setSiteStatut] = useState<SiteStatut>(p?.entreprise.site_statut ?? 'a_verifier')
  const [siteWeb, setSiteWeb] = useState(p?.entreprise.site_web ?? '')
  const [officiel, setOfficiel] = useState<Officiel | null>(null)

  // Département sans données officielles : déduit de la ville (API des communes), à vérifier
  const [departement, setDepartement] = useState('')
  /** true : pré-rempli d'après la ville, l'utilisateur ne l'a pas encore confirmé */
  const [departementDeduit, setDepartementDeduit] = useState(false)
  /** Plusieurs communes portent le nom de la ville : l'utilisateur choisit */
  const [homonymes, setHomonymes] = useState<CommuneTrouvee[]>([])
  const [communeChoisie, setCommuneChoisie] = useState('')
  /** Département choisi à la main : la ville ne le remplace plus */
  const departementManuel = useRef(false)

  // Contact
  const [prenom, setPrenom] = useState(p?.contact.prenom ?? '')
  const [nomContact, setNomContact] = useState(p?.contact.nom ?? '')
  const [fonction, setFonction] = useState(p?.contact.fonction ?? '')
  const [email, setEmail] = useState(p?.contact.email ?? '')
  const [telephone, setTelephone] = useState(p?.contact.telephone ?? '')
  // Fiche existante : un contact de l'entreprise ('aucun' : personne en particulier), ou un nouveau contact
  const [contactChoisi, setContactChoisi] = useState('aucun')
  const [nouveauContact, setNouveauContact] = useState(true)
  /** Le contact choisi est celui de la phrase (proposé par l'IA) */
  const [contactDevine, setContactDevine] = useState(false)

  // Carte
  const offreProposee = offres.find((o) => o.id === p?.opportunite.offre_id) ?? null
  const [offreId, setOffreId] = useState(offreProposee?.id ?? 'aucune')
  const [titre, setTitre] = useState(offreProposee?.nom ?? '')
  const [montant, setMontant] = useState(p?.opportunite.montant ? String(p.opportunite.montant) : '')
  const aEuUnEchange = !!p?.echange && p.echange.type !== 'note'
  const [etape, setEtape] = useState<Etape>(aEuUnEchange ? 'contacte' : 'a_contacter')

  // Échange
  const [avecEchange, setAvecEchange] = useState(!!p?.echange)
  const [typeEchange, setTypeEchange] = useState<TypeEchange>(p?.echange?.type ?? 'rencontre')
  const [dateEchange, setDateEchange] = useState(p?.echange?.date ?? aujourdhui)
  const [resume, setResume] = useState(p?.echange?.resume ?? '')
  // Potentiel : coché par l'utilisateur seulement, jamais pré-coché par l'IA
  const [signaux, setSignaux] = useState<SignalPotentiel[]>([])

  // Prochaine action : la date de la phrase, sinon une date selon le rythme (règle, pas IA)
  const typeActionInitial: TypeAction = p?.action?.type ?? (aEuUnEchange ? 'relance' : 'premier_contact')
  const [typeAction, setTypeAction] = useState<TypeAction>(typeActionInitial)
  // Date changée à la main par l'utilisateur ; tant qu'elle est vide, la date proposée suit le type d'action et l'échange
  const [dateSaisie, setDateSaisie] = useState<string | null>(p?.action?.date ?? null)
  const dateSelonLeRythme = dateSaisie === null
  // Une relance part de la date de l'échange (pas de la saisie) : « rencontrée lundi » + 7 jours
  const dateAction =
    dateSaisie ?? dateSelonRythme(typeAction, profil, new Date(), avecEchange && dateEchange ? dateEchange : null)
  const setDateAction = setDateSaisie
  const [contexte, setContexte] = useState(p?.action?.contexte ?? '')

  // Notes « À savoir » ; sans proposition, la phrase est gardée en note privée (rien n'a été trié)
  const [notes, setNotes] = useState(p ? p.notes : [{ texte: phrase, privee: true }])

  const [erreurs, setErreurs] = useState<{
    general?: string
    action?: string
    site?: string
    refus?: string
  }>({})

  // Départements de prospection : ils limitent la recherche quand la ville n'est pas connue
  const departements = useMemo(
    () => [...new Set(criteres.filter((c) => c.critere === 'zone' && c.offre_id === null).map((c) => c.valeur.trim()))],
    [criteres],
  )

  /* Département déduit de la ville quand l'entreprise n'est pas trouvée dans la base Sirene */
  useEffect(() => {
    if (officiel || existanteId || departementManuel.current) return
    const nomVille = ville.trim()
    let annule = false
    const minuteur = setTimeout(() => {
      if (!nomVille) {
        setHomonymes([])
        setDepartement('')
        setDepartementDeduit(false)
        return
      }
      communesDuNom(nomVille)
        .then((communes) => {
          if (annule) return
          // Plusieurs communes : on ne présélectionne que si une seule est dans la zone de prospection
          const dansLaZone = communes.filter((c) => departements.includes(c.departement))
          const commune = communes.length === 1 ? communes[0] : dansLaZone.length === 1 ? dansLaZone[0] : null
          setHomonymes(communes.length > 1 ? communes : [])
          setCommuneChoisie(commune?.code ?? '')
          setDepartement(commune?.departement ?? '')
          setDepartementDeduit(!!commune)
        })
        // API indisponible : le département reste à choisir à la main
        .catch(() => {})
    }, 400)
    return () => {
      annule = true
      clearTimeout(minuteur)
    }
  }, [ville, officiel, existanteId, departements])

  function choisirCommune(code: string) {
    const commune = homonymes.find((c) => c.code === code)
    if (!commune) return
    setCommuneChoisie(code)
    setDepartement(commune.departement)
    setDepartementDeduit(false)
  }

  function choisirDepartement(code: string) {
    departementManuel.current = true
    setDepartement(code)
    setDepartementDeduit(false)
    setHomonymes([])
  }

  /* Doublons possibles : entreprise (nom, raison sociale, SIRET), ou personne (prénom + nom, ou email) */
  const entrepriseExistante = existanteId ? entreprises.find((e) => e.id === existanteId) : undefined
  const minuscules = (v: string | null) => (v ?? '').trim().toLowerCase()

  /** Contacts actuels d'une entreprise, avec leur fonction */
  function contactsDe(entrepriseId: string) {
    return postes
      .filter((po) => po.entreprise_id === entrepriseId && po.statut === 'actif')
      .map((po) => ({ contact: contacts.find((c) => c.id === po.contact_id), fonction: po.fonction }))
      .filter((x): x is { contact: (typeof contacts)[number]; fonction: string | null } =>
        !!x.contact && !x.contact.pseudonymise_le,
      )
  }
  const contactsEntreprise = existanteId ? contactsDe(existanteId) : []
  // Sur une fiche existante sans aucun contact, le mini-formulaire s'affiche directement
  const formulaireContact = !existanteId || nouveauContact || contactsEntreprise.length === 0

  /**
   * Rattache la saisie à une fiche existante. Contact présélectionné : celui de la phrase s'il est déjà dans
   * l'entreprise ; sinon, si la phrase nomme quelqu'un d'autre, le mini-formulaire « Nouveau contact » pré-rempli ;
   * sinon, le contact principal de la carte en cours.
   */
  function rattacher(entrepriseId: string) {
    setExistanteId(entrepriseId)
    const liste = contactsDe(entrepriseId)
    const devine = prenom.trim()
      ? liste.find(
          ({ contact: c }) =>
            minuscules(c.prenom) === minuscules(prenom) && (!nomContact.trim() || minuscules(c.nom) === minuscules(nomContact)),
        )
      : undefined
    const principal = tables.opportunites
      .lire()
      .find((o) => o.entreprise_id === entrepriseId && !o.archivee_le && o.contact_id)?.contact_id
    if (devine) {
      setContactChoisi(devine.contact.id)
      setNouveauContact(false)
      setContactDevine(true)
    } else if (prenom.trim() || nomContact.trim()) {
      setContactChoisi('aucun')
      setNouveauContact(true)
      setContactDevine(false)
    } else {
      setContactChoisi(principal && liste.some((x) => x.contact.id === principal) ? principal : 'aucun')
      setNouveauContact(false)
      setContactDevine(false)
    }
  }

  function detacher() {
    setExistanteId(null)
    setNouveauContact(true)
    setContactDevine(false)
  }
  // Doublons tolérants aux fautes de frappe, calculés par la base (« Bioiful Pain » → « Biotiful Pain »)
  const idsEntreprisesProches = useDoublonsEntrepriseBase({
    nom,
    raisonSociale: officiel?.raison_sociale,
    siret: officiel?.siret,
    actif: !existanteId,
  })
  const idsContactsProches = useDoublonsContactBase({ prenom, nom: nomContact, email, actif: !existanteId })
  const doublonsEntreprise = useMemo(() => {
    if (existanteId || !nom.trim()) return []
    const parMots = doublonsPossibles(
      {
        nom,
        raison_sociale: officiel?.raison_sociale ?? null,
        siret: officiel?.siret ?? null,
      },
      entreprises,
    )
    const parBase = entreprises.filter((e) => idsEntreprisesProches.includes(e.id) && !parMots.includes(e))
    return [...parMots, ...parBase]
  }, [existanteId, nom, officiel, entreprises, idsEntreprisesProches])
  const doublonsContact = useMemo(() => {
    if (existanteId) return []
    return contacts
      .filter((c) => !c.pseudonymise_le)
      .filter(
        (c) =>
          idsContactsProches.includes(c.id) ||
          (email.trim() && minuscules(c.email) === minuscules(email)) ||
          (prenom.trim() &&
            nomContact.trim() &&
            minuscules(c.prenom) === minuscules(prenom) &&
            minuscules(c.nom) === minuscules(nomContact)),
      )
      .map((c) => {
        const poste = postes.find((po) => po.contact_id === c.id && po.statut === 'actif')
        return {
          contact: c,
          entreprise: poste ? entreprises.find((e) => e.id === poste.entreprise_id) : undefined,
        }
      })
      .filter(({ entreprise }) => !doublonsEntreprise.some((d) => d.id === entreprise?.id))
  }, [existanteId, contacts, postes, entreprises, email, prenom, nomContact, doublonsEntreprise, idsContactsProches])

  /* Ne plus contacter : même prénom et nom, pas encore débloqué → alerte bloquante */
  const refusBloquant = refus.find(
    (r) =>
      formulaireContact &&
      !r.debloque_le &&
      prenom.trim() &&
      minuscules(r.prenom) === minuscules(prenom) &&
      minuscules(r.nom) === minuscules(nomContact),
  )
  const nomEntreprise = entrepriseExistante?.nom ?? nom
  const refusDansEntreprise =
    !refusBloquant && nomEntreprise.trim()
      ? refus.find((r) => !r.debloque_le && minuscules(r.entreprise_nom) === minuscules(nomEntreprise))
      : undefined
  const [canal, setCanal] = useState<CanalContact>('telephone')
  const [contexteDeblocage, setContexteDeblocage] = useState('')

  function debloquer() {
    if (!refusBloquant) return
    if (!contexteDeblocage.trim()) {
      setErreurs((e) => ({
        ...e,
        refus: 'Indiquez le contexte : pourquoi cette personne peut être recontactée.',
      }))
      return
    }
    tables.nePlusContacter.modifier(refusBloquant.id, {
      debloque_le: new Date().toISOString(),
      canal_deblocage: canal,
      contexte_deblocage: contexteDeblocage.trim(),
    })
    setErreurs((e) => ({ ...e, refus: undefined }))
  }

  function changerOffre(id: string) {
    const avant = offres.find((o) => o.id === offreId)
    const apres = offres.find((o) => o.id === id)
    // Le titre suit l'offre tant que l'utilisateur ne l'a pas réécrit
    if (!titre.trim() || titre === avant?.nom) setTitre(apres?.nom ?? '')
    setOffreId(id)
  }

  function choisir({ donnees: d, enseignes }: ResultatEntreprise) {
    if (!nom.trim()) setNom(enCasseTitre(enseignes[0] ?? d.raison_sociale) ?? '')
    if (d.ville) setVille(d.ville)
    setOfficiel({
      siret: d.siret,
      adresse: enCasseTitre(d.adresse),
      code_postal: d.code_postal,
      departement: d.departement,
      secteur_code: d.secteur_code,
      secteur_libelle: d.secteur_libelle,
      effectif: d.effectif,
      date_creation: d.date_creation,
      nb_etablissements: d.nb_etablissements,
      raison_sociale: d.raison_sociale || null,
      est_siege: d.est_siege,
      ville_siege: d.ville_siege,
    })
  }

  function valider(evenement: FormEvent) {
    evenement.preventDefault()
    const avecContact = formulaireContact && [prenom, nomContact, fonction, email, telephone].some((v) => v.trim())
    const avecEntreprise = !!existanteId || !!nom.trim()
    const nouvelles = {
      general:
        !avecEntreprise && !(prenom.trim() || nomContact.trim())
          ? 'Indiquez au moins le nom d’une entreprise ou d’une personne.'
          : undefined,
      action: !dateAction ? 'Choisissez une date pour la prochaine action.' : undefined,
      site: siteStatut === 'renseigne' && !siteWeb.trim() ? 'Indiquez l’adresse du site.' : undefined,
      refus: refusBloquant
        ? 'Cette personne a demandé à ne plus être contactée : débloquez-la d’abord, ou annulez.'
        : undefined,
    }
    setErreurs(nouvelles)
    const premiere = nouvelles.refus
      ? 'refus-contexte'
      : nouvelles.general
        ? 'ajout-entreprise-nom'
        : nouvelles.site
          ? 'ajout-site'
          : nouvelles.action
            ? 'ajout-action-date'
            : null
    if (premiere) {
      document.getElementById(premiere)?.focus()
      return
    }

    const montantNombre = Number(montant.replace(/\s/g, '').replace(',', '.'))
    const offre = offres.find((o) => o.id === offreId) ?? null
    const fiche: FicheValidee = {
      phrase,
      entreprise: existanteId
        ? {
            genre: 'existante',
            id: existanteId,
            // « À vérifier » = rien d'appris : on ne touche pas au site déjà connu
            site:
              siteStatut === 'a_verifier'
                ? null
                : { site_statut: siteStatut, site_web: siteStatut === 'renseigne' ? vide(siteWeb) : null },
          }
        : nom.trim()
          ? {
              genre: 'nouvelle',
              champs: {
                nom: nom.trim(),
                ville: vide(ville),
                type_cible: typeCible || null,
                site_statut: siteStatut,
                site_web: siteStatut === 'renseigne' ? vide(siteWeb) : null,
                auto_completee: !!officiel,
                siret: officiel?.siret && /^\d{14}$/.test(officiel.siret) ? officiel.siret : null,
                adresse: officiel?.adresse ?? null,
                code_postal: officiel?.code_postal ?? null,
                departement: officiel?.departement ?? vide(departement),
                secteur_code: officiel?.secteur_code ?? null,
                secteur_libelle: officiel?.secteur_libelle ?? null,
                effectif: officiel?.effectif ?? null,
                date_creation: officiel?.date_creation ?? null,
                nb_etablissements: officiel?.nb_etablissements ?? null,
                raison_sociale: officiel?.raison_sociale ?? null,
                est_siege: officiel?.est_siege ?? null,
                ville_siege: officiel?.ville_siege ?? null,
              },
            }
          : { genre: 'aucune' },
      contact: avecContact
        ? {
            genre: 'nouveau',
            champs: {
              prenom: vide(prenom),
              nom: vide(nomContact),
              fonction: vide(fonction),
              email: vide(email),
              telephone: vide(telephone),
            },
          }
        : !formulaireContact && contactChoisi !== 'aucun'
          ? { genre: 'existant', id: contactChoisi }
          : null,
      carte: {
        titre: titre.trim() || offre?.nom || 'Projet à préciser',
        offre_id: offre?.id ?? null,
        montant: montant.trim() && montantNombre > 0 ? Math.round(montantNombre) : null,
        etape,
      },
      echange: avecEchange
        ? {
            type: typeEchange,
            date: dateEchange || aujourdhui,
            resume: resume.trim(),
          }
        : null,
      signaux: avecEchange ? signaux : [],
      action: { type: typeAction, date: dateAction, contexte: vide(contexte) },
      notes: notes.filter((n) => n.texte.trim()).map((n) => ({ texte: n.texte.trim(), privee: n.privee })),
    }
    const chemin = enregistrerFiche(fiche)
    const libelle = entrepriseExistante?.nom ?? (nom.trim() || [prenom, nomContact].filter((v) => v.trim()).join(' '))
    onEnregistree(libelle, chemin)
  }

  /** Statut du site (et son adresse), pour une nouvelle entreprise comme pour une fiche existante */
  const champsSite = (
    <>
      <Champ id="ajout-statut-site" libelle="Site web">
        <Select value={siteStatut} onValueChange={(v) => setSiteStatut(v as SiteStatut)}>
          <SelectTrigger id="ajout-statut-site" className="h-10! w-full">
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
      {siteStatut === 'renseigne' && (
        <Champ id="ajout-site" libelle="Adresse du site" erreur={erreurs.site} className="sm:col-span-2">
          <Input
            id="ajout-site"
            value={siteWeb}
            onChange={(e) => setSiteWeb(e.target.value)}
            aria-invalid={!!erreurs.site}
            aria-describedby={erreurs.site ? idErreur('ajout-site') : undefined}
            className="h-10"
          />
        </Champ>
      )}
    </>
  )

  return (
    <form onSubmit={valider} noValidate className="grid gap-6">
      <DialogHeader>
        <DialogTitle>Vérifier la fiche proposée</DialogTitle>
        <DialogDescription>« {phrase} »</DialogDescription>
      </DialogHeader>

      {/* IA en échec ou phrase trop vague : alerte bloquante (rouge) ; sinon encart neutre de l'IA */}
      {message ? (
        <Alerte genre="bloquant" role="alert">
          {message}
        </Alerte>
      ) : (
        <p role="status" className="flex items-start gap-2 rounded-carte bg-surface-neutre p-3 text-sm">
          <SparkleIcon aria-hidden="true" className="mt-0.5 shrink-0 text-ia" />
          Fiche proposée par l’IA à partir de votre phrase. Vérifiez-la : rien n’est enregistré avant « Valider ».
        </p>
      )}

      {erreurs.general && (
        <p role="alert" className="text-sm text-destructive">
          {erreurs.general}
        </p>
      )}

      {/* ---- Entreprise ---- */}
      <section aria-labelledby="ajout-titre-entreprise" className="grid gap-4">
        <h3 id="ajout-titre-entreprise" className="font-heading text-base font-semibold">
          Entreprise
        </h3>

        {entrepriseExistante ? (
          <div className="flex flex-wrap items-center gap-3 rounded-carte bg-surface-neutre p-3 text-sm">
            <span>
              Ajouté à la fiche existante : <span className="font-medium">{entrepriseExistante.nom}</span>
              {entrepriseExistante.ville && ` (${entrepriseExistante.ville})`}
            </span>
            <Button type="button" size="sm" variant="outline" onClick={detacher}>
              Créer une nouvelle entreprise
            </Button>
          </div>
        ) : null}
        {/* Fiche existante : le statut du site repéré dans la phrase reste visible et s'enregistre sur l'entreprise */}
        {entrepriseExistante && <div className="grid gap-4 sm:grid-cols-2">{champsSite}</div>}
        {entrepriseExistante ? null : (
          <>
            {[
              ...doublonsEntreprise.map((e) => ({
                id: e.id,
                libelle: `${e.nom}${e.ville ? ` (${e.ville})` : ''}`,
              })),
              ...doublonsContact
                .filter((d) => d.entreprise)
                .map((d) => ({
                  id: d.entreprise!.id,
                  libelle: `${[d.contact.prenom, d.contact.nom].filter(Boolean).join(' ')}, chez ${d.entreprise!.nom}`,
                })),
            ].map((d) => (
              <Alerte
                key={d.id}
                genre="information"
                role="alert"
                titre="Doublon possible :"
                actions={
                  <>
                    <Button asChild size="sm" variant="outline">
                      <Link to={`/prospects/${d.id}`} target="_blank" rel="noopener">
                        Voir la fiche
                      </Link>
                    </Button>
                    <Button type="button" size="sm" onClick={() => rattacher(d.id)}>
                      Ajouter à cette fiche
                    </Button>
                  </>
                }
              >
                <span className="font-medium">{d.libelle}</span>
              </Alerte>
            ))}

            <RechercheEntreprise
              nomInitial={nom}
              villeInitiale={ville}
              departements={departements}
              onChoisir={choisir}
              onAucune={() => setOfficiel(null)}
              rechercheAuto={!!p && !!nom.trim()}
            />

            {officiel && (
              <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1 rounded-md bg-ia/10 px-2 py-0.5 font-medium text-ia">
                  <SparkleIcon aria-hidden="true" size={14} />
                  Auto-complété
                </span>
                <span>
                  {[officiel.raison_sociale, officiel.secteur_libelle, libelleEffectif(officiel.effectif)]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
                <span>Source : INSEE (base Sirene)</span>
              </p>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <Champ id="ajout-entreprise-nom" libelle="Nom de l’entreprise">
                <Input
                  id="ajout-entreprise-nom"
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  aria-describedby="ajout-entreprise-aide"
                  className="h-10"
                />
                <p id="ajout-entreprise-aide" className="text-xs text-muted-foreground">
                  Vide : la fiche sera celle de la personne (porteur de projet sans entreprise).
                </p>
              </Champ>
              <Champ id="ajout-entreprise-ville" libelle="Ville">
                <Input
                  id="ajout-entreprise-ville"
                  value={ville}
                  onChange={(e) => setVille(e.target.value)}
                  className="h-10"
                />
              </Champ>
              {!officiel && (
                <ChampDepartement
                  departement={departement}
                  deduit={departementDeduit}
                  ville={ville}
                  homonymes={homonymes}
                  communeChoisie={communeChoisie}
                  onChoisirCommune={choisirCommune}
                  onChoisirDepartement={choisirDepartement}
                />
              )}
              <Champ id="ajout-entreprise-type" libelle="Type de cible">
                <Select value={typeCible} onValueChange={(v) => setTypeCible(v as TypeCible)}>
                  <SelectTrigger id="ajout-entreprise-type" className="h-10! w-full">
                    <SelectValue placeholder="Choisir" />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(LIBELLES_TYPE_CIBLE) as TypeCible[]).map((t) => (
                      <SelectItem key={t} value={t} className="min-h-10">
                        {LIBELLES_TYPE_CIBLE[t]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Champ>
              {champsSite}
            </div>
          </>
        )}
      </section>

      {/* ---- Contact ---- */}
      <section aria-labelledby="ajout-titre-contact" className="grid gap-4">
        <h3 id="ajout-titre-contact" className="font-heading text-base font-semibold">
          Contact
        </h3>
        {refusBloquant && (
          <Alerte
            genre="bloquant"
            role="alert"
            titre={
              <>
                {refusBloquant.prenom} {refusBloquant.nom} a demandé à ne plus être contacté·e
                {refusBloquant.contexte_refus && ` (${refusBloquant.contexte_refus})`}.
              </>
            }
          >
            <div className="mt-2 grid gap-3">
            <p>Vous ne pouvez l’ajouter que si cette personne vous a recontacté·e. Le déblocage est noté.</p>
            <div className="grid gap-3 sm:grid-cols-[12rem_minmax(0,1fr)]">
              <Champ id="refus-canal" libelle="Canal">
                <Select value={canal} onValueChange={(v) => setCanal(v as CanalContact)}>
                  <SelectTrigger id="refus-canal" className="h-10! w-full bg-card">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(CANAUX) as CanalContact[]).map((c) => (
                      <SelectItem key={c} value={c} className="min-h-10">
                        {CANAUX[c]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Champ>
              <Champ id="refus-contexte" libelle="Contexte" erreur={erreurs.refus}>
                <Input
                  id="refus-contexte"
                  value={contexteDeblocage}
                  onChange={(e) => setContexteDeblocage(e.target.value)}
                  placeholder="Ex. : me rappelle pour un nouveau projet"
                  aria-invalid={!!erreurs.refus}
                  aria-describedby={erreurs.refus ? idErreur('refus-contexte') : undefined}
                  className="h-10 bg-card"
                />
              </Champ>
            </div>
            <Button type="button" size="sm" variant="outline" className="justify-self-start" onClick={debloquer}>
              Débloquer
            </Button>
            </div>
          </Alerte>
        )}
        {refusDansEntreprise && (
          <Alerte genre="information" titre="Pour information :">
            {refusDansEntreprise.prenom} {refusDansEntreprise.nom}, de cette entreprise, a demandé à ne plus être
            contacté·e.
          </Alerte>
        )}
        {doublonsContact
          .filter((d) => !d.entreprise)
          .map((d) => (
            <Alerte key={d.contact.id} genre="information" titre="Doublon possible :">
              {[d.contact.prenom, d.contact.nom].filter(Boolean).join(' ')} est déjà dans vos contacts.{' '}
              <Link to={`/prospects/contact/${d.contact.id}`} target="_blank" rel="noopener" className="underline">
                Voir la fiche
              </Link>
            </Alerte>
          ))}
        {existanteId && contactsEntreprise.length > 0 && !nouveauContact && (
          <div className="grid gap-3">
            <Champ id="ajout-contact-existant" libelle={`Contact chez ${entrepriseExistante?.nom ?? 'cette entreprise'}`}>
              <Select
                value={contactChoisi}
                onValueChange={(v) => {
                  setContactChoisi(v)
                  setContactDevine(false)
                }}
              >
                <SelectTrigger
                  id="ajout-contact-existant"
                  className="h-10! w-full sm:max-w-md"
                  aria-describedby={contactDevine ? 'ajout-contact-devine' : undefined}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {contactsEntreprise.map(({ contact: c, fonction: f }) => (
                    <SelectItem key={c.id} value={c.id} className="min-h-10">
                      {[c.prenom, c.nom].filter(Boolean).join(' ') || 'Sans nom'}
                      {f && <span className="text-muted-foreground"> · {f}</span>}
                    </SelectItem>
                  ))}
                  <SelectItem value="aucun" className="min-h-10">
                    Personne en particulier
                  </SelectItem>
                </SelectContent>
              </Select>
              {contactDevine && (
                <p id="ajout-contact-devine" className="flex items-center gap-1 text-xs text-muted-foreground">
                  <SparkleIcon aria-hidden="true" size={14} className="text-ia" />
                  Proposé d’après votre phrase.
                </p>
              )}
            </Champ>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="justify-self-start"
              onClick={() => {
                setNouveauContact(true)
                setContactDevine(false)
                setTimeout(() => document.getElementById('ajout-prenom')?.focus())
              }}
            >
              Nouveau contact
            </Button>
          </div>
        )}
        {formulaireContact && (
          <>
            {existanteId && contactsEntreprise.length > 0 && (
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <span className="text-muted-foreground">Nouveau contact chez {entrepriseExistante?.nom}.</span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setNouveauContact(false)
                    setTimeout(() => document.getElementById('ajout-contact-existant')?.focus())
                  }}
                >
                  Choisir un contact existant
                </Button>
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-3">
              <Champ id="ajout-prenom" libelle="Prénom">
                <Input id="ajout-prenom" value={prenom} onChange={(e) => setPrenom(e.target.value)} className="h-10" />
              </Champ>
              <Champ id="ajout-nom" libelle="Nom">
                <Input id="ajout-nom" value={nomContact} onChange={(e) => setNomContact(e.target.value)} className="h-10" />
              </Champ>
              <Champ id="ajout-fonction" libelle="Fonction">
                <Input
                  id="ajout-fonction"
                  value={fonction}
                  onChange={(e) => setFonction(e.target.value)}
                  className="h-10"
                />
              </Champ>
              <Champ id="ajout-email" libelle="Email">
                <Input
                  id="ajout-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-10"
                />
              </Champ>
              <Champ id="ajout-telephone" libelle="Téléphone">
                <Input
                  id="ajout-telephone"
                  type="tel"
                  value={telephone}
                  onChange={(e) => setTelephone(e.target.value)}
                  className="h-10"
                />
              </Champ>
            </div>
          </>
        )}
      </section>

      {/* ---- Opportunité ---- */}
      <section aria-labelledby="ajout-titre-carte" className="grid gap-4">
        <h3 id="ajout-titre-carte" className="font-heading text-base font-semibold">
          Opportunité
        </h3>
        {entrepriseExistante && (
          <p className="text-sm text-muted-foreground">
            Si cette entreprise a déjà une opportunité en cours, l’échange et l’action y sont ajoutés.
          </p>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Champ id="ajout-offre" libelle="Offre">
            <Select value={offreId} onValueChange={changerOffre}>
              <SelectTrigger id="ajout-offre" className="h-10! w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="aucune" className="min-h-10">
                  Aucune pour l’instant
                </SelectItem>
                {offres.map((o) => (
                  <SelectItem key={o.id} value={o.id} className="min-h-10">
                    {o.nom}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Champ>
          <Champ id="ajout-titre" libelle="Titre">
            <Input
              id="ajout-titre"
              value={titre}
              onChange={(e) => setTitre(e.target.value)}
              placeholder="Ex. : Site vitrine"
              className="h-10"
            />
          </Champ>
          <Champ id="ajout-montant" libelle="Montant estimé (€)">
            <Input
              id="ajout-montant"
              inputMode="decimal"
              value={montant}
              onChange={(e) => setMontant(e.target.value)}
              placeholder="Seulement s’il a été évoqué"
              className="h-10"
            />
          </Champ>
          <Champ id="ajout-etape" libelle="Étape">
            <Select value={etape} onValueChange={(v) => setEtape(v as Etape)}>
              <SelectTrigger id="ajout-etape" className="h-10! w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ETAPES_EN_JEU.map((e) => (
                  <SelectItem key={e} value={e} className="min-h-10">
                    {LIBELLES_ETAPE[e]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Champ>
        </div>
      </section>

      {/* ---- Échange ---- */}
      {p?.echange && (
        <section aria-labelledby="ajout-titre-echange" className="grid gap-4">
          <h3 id="ajout-titre-echange" className="font-heading text-base font-semibold">
            Échange
          </h3>
          <div className="flex min-h-10 items-center gap-3">
            <Checkbox
              id="ajout-avec-echange"
              checked={avecEchange}
              onCheckedChange={(v) => setAvecEchange(v === true)}
            />
            <Label htmlFor="ajout-avec-echange" className="cursor-pointer">
              Noter cet échange dans l’historique
            </Label>
          </div>
          {avecEchange && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Champ id="ajout-echange-type" libelle="Type">
                <Select value={typeEchange} onValueChange={(v) => setTypeEchange(v as TypeEchange)}>
                  <SelectTrigger id="ajout-echange-type" className="h-10! w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(LIBELLES_TYPE_ECHANGE) as TypeEchange[]).map((t) => (
                      <SelectItem key={t} value={t} className="min-h-10">
                        {LIBELLES_TYPE_ECHANGE[t]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Champ>
              <Champ id="ajout-echange-date" libelle="Date">
                <Input
                  id="ajout-echange-date"
                  type="date"
                  max={aujourdhui}
                  value={dateEchange}
                  onChange={(e) => setDateEchange(e.target.value)}
                  className="h-10"
                />
              </Champ>
              <Champ id="ajout-resume" libelle="Résumé" className="sm:col-span-2">
                <Textarea id="ajout-resume" value={resume} onChange={(e) => setResume(e.target.value)} rows={3} />
              </Champ>
            </div>
          )}
        </section>
      )}

      {/* ---- Potentiel : seulement si l'échange est gardé, coché par l'utilisateur ---- */}
      {p?.echange && avecEchange && (
        <fieldset className="grid gap-1">
          <legend className="font-heading text-base font-semibold">Potentiel</legend>
          <p className="text-xs text-muted-foreground">
            Ce que cet échange vous a appris · +{POINTS_PAR_SIGNAL} points de score par signal coché
          </p>
          <div className="mt-1 grid sm:grid-cols-2">
            {(Object.keys(LIBELLES_SIGNAL) as SignalPotentiel[]).map((signal) => (
              <div key={signal} className="flex min-h-10 items-center gap-3">
                <Checkbox
                  id={`ajout-signal-${signal}`}
                  checked={signaux.includes(signal)}
                  onCheckedChange={(coche) =>
                    setSignaux(coche === true ? [...signaux, signal] : signaux.filter((s) => s !== signal))
                  }
                />
                <Label htmlFor={`ajout-signal-${signal}`} className="cursor-pointer font-normal">
                  {LIBELLES_SIGNAL[signal]}
                </Label>
              </div>
            ))}
          </div>
        </fieldset>
      )}

      {/* ---- Prochaine action ---- */}
      <section aria-labelledby="ajout-titre-action" className="grid gap-4">
        <h3 id="ajout-titre-action" className="font-heading text-base font-semibold">
          Prochaine action
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Champ id="ajout-action-type" libelle="Type">
            <Select value={typeAction} onValueChange={(v) => setTypeAction(v as TypeAction)}>
              <SelectTrigger id="ajout-action-type" className="h-10! w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(LIBELLES_TYPE_ACTION) as TypeAction[]).map((t) => (
                  <SelectItem key={t} value={t} className="min-h-10">
                    {LIBELLES_TYPE_ACTION[t]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Champ>
          <Champ id="ajout-action-date" libelle="Date" erreur={erreurs.action}>
            <Input
              id="ajout-action-date"
              type="date"
              min={aujourdhui}
              value={dateAction}
              onChange={(e) => setDateAction(e.target.value)}
              aria-invalid={!!erreurs.action}
              aria-describedby={
                [erreurs.action && idErreur('ajout-action-date'), dateSelonLeRythme && 'ajout-action-date-aide']
                  .filter(Boolean)
                  .join(' ') || undefined
              }
              className="h-10"
            />
            {dateSelonLeRythme && (
              <p id="ajout-action-date-aide" className="text-xs text-muted-foreground">
                {typeAction === 'relance'
                  ? `Pas de date dans votre phrase : proposée selon votre rythme, ${profil.delai_relance} jours après l’échange.`
                  : 'Pas de date dans votre phrase : proposée selon votre rythme.'}
              </p>
            )}
          </Champ>
          <Champ id="ajout-contexte" libelle="Quoi faire" className="sm:col-span-2">
            <Input
              id="ajout-contexte"
              value={contexte}
              onChange={(e) => setContexte(e.target.value)}
              placeholder="Ex. : Rappeler pour le site du printemps"
              className="h-10"
            />
          </Champ>
        </div>
      </section>

      {/* ---- À savoir ---- */}
      <section aria-labelledby="ajout-titre-notes" className="grid gap-3">
        <h3 id="ajout-titre-notes" className="font-heading text-base font-semibold">
          À savoir
        </h3>
        {notes.length === 0 && <p className="text-sm text-muted-foreground">Aucune note.</p>}
        <ul className="grid gap-3">
          {notes.map((note, i) => (
            <li key={i} className="grid gap-2 rounded-carte bg-surface-neutre p-3">
              <Label htmlFor={`ajout-note-${i}`} className="sr-only">
                Note {i + 1}
              </Label>
              <Textarea
                id={`ajout-note-${i}`}
                value={note.texte}
                rows={2}
                onChange={(e) => setNotes(notes.map((n, j) => (j === i ? { ...n, texte: e.target.value } : n)))}
                className="bg-card"
              />
              <div className="flex flex-wrap items-center gap-3">
                <Checkbox
                  id={`ajout-note-privee-${i}`}
                  checked={note.privee}
                  onCheckedChange={(v) => setNotes(notes.map((n, j) => (j === i ? { ...n, privee: v === true } : n)))}
                />
                <Label htmlFor={`ajout-note-privee-${i}`} className="cursor-pointer">
                  Privée : jamais envoyée à l’IA
                </Label>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="ml-auto size-10 rounded-full"
                  aria-label={`Retirer la note ${i + 1}`}
                  onClick={() => setNotes(notes.filter((_, j) => j !== i))}
                >
                  <TrashIcon aria-hidden="true" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
        <Button
          type="button"
          size="sm"
          variant="pointille"
          className="justify-self-start"
          onClick={() => setNotes([...notes, { texte: '', privee: false }])}
        >
          <PlusIcon aria-hidden="true" size={12} />
          Ajouter une note
        </Button>
      </section>

      <PiedDialogue>
        <Button type="button" size="sm" variant="outline" onClick={onAnnuler}>
          Annuler
        </Button>
        <Button type="submit" size="sm" className="font-semibold">
          Valider
        </Button>
      </PiedDialogue>
    </form>
  )
}

/* ---------- Département déduit de la ville ---------- */

interface ChampDepartementProps {
  departement: string
  /** Pré-rempli d'après la ville, pas encore confirmé */
  deduit: boolean
  ville: string
  /** Communes qui portent le nom de la ville (plus d'une) */
  homonymes: CommuneTrouvee[]
  communeChoisie: string
  onChoisirCommune: (code: string) => void
  onChoisirDepartement: (code: string) => void
}

/**
 * Département d'une entreprise absente de la base Sirene : déduit de la ville avec l'API des communes,
 * signalé « à vérifier » ; si plusieurs communes portent ce nom, l'utilisateur choisit la bonne.
 */
function ChampDepartement({
  departement,
  deduit,
  ville,
  homonymes,
  communeChoisie,
  onChoisirCommune,
  onChoisirDepartement,
}: ChampDepartementProps) {
  return (
    <>
      <Champ id="ajout-departement" libelle="Département">
        <Select value={departement} onValueChange={onChoisirDepartement}>
          <SelectTrigger
            id="ajout-departement"
            className="h-10! w-full"
            aria-describedby={deduit ? 'ajout-departement-aide' : undefined}
          >
            <SelectValue placeholder="Choisir" />
          </SelectTrigger>
          <SelectContent>
            {DEPARTEMENTS.map(([code]) => (
              <SelectItem key={code} value={code} className="min-h-10">
                {libelleDepartement(code)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {deduit && (
          <Alerte id="ajout-departement-aide" genre="information" className="p-2">
            Déduit de la ville, à vérifier.
          </Alerte>
        )}
      </Champ>
      {homonymes.length > 1 && (
        <fieldset className="grid gap-1 sm:col-span-2">
          <legend className="text-sm font-medium">
            {homonymes.length} communes s’appellent {ville.trim()} : laquelle ?
          </legend>
          <RadioGroup
            value={communeChoisie}
            onValueChange={onChoisirCommune}
            className="mt-1 grid gap-x-5 gap-y-0 sm:grid-cols-2"
          >
            {homonymes.map((c) => (
              <Label
                key={c.code}
                htmlFor={`ajout-commune-${c.code}`}
                className="flex min-h-10 cursor-pointer items-center gap-3 font-normal"
              >
                <RadioGroupItem id={`ajout-commune-${c.code}`} value={c.code} />
                {c.nom} · {nomDepartement(c.departement)} ({c.departement})
              </Label>
            ))}
          </RadioGroup>
        </fieldset>
      )}
    </>
  )
}
