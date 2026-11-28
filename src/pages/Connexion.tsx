import { useEffect, useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'

import Champ from '@/components/commun/Champ'
import PageCentree from '@/components/commun/PageCentree'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useSession } from '@/hooks/useSession'
import { idErreur } from '@/lib/formulaire'
import { supabase } from '@/lib/supabase'

/** Message compréhensible à partir de l'erreur renvoyée par Supabase Auth */
function messageErreur(code: string | undefined): string {
  if (code === 'invalid_credentials') return 'Email ou mot de passe incorrect.'
  if (code === 'email_not_confirmed') return 'Votre email n’est pas encore confirmé.'
  if (code === 'over_request_rate_limit') return 'Trop de tentatives. Réessayez dans quelques minutes.'
  return 'La connexion n’a pas abouti. Vérifiez votre connexion internet et réessayez.'
}

/** Connexion par email et mot de passe (Supabase Auth) */
export default function Connexion() {
  const session = useSession()
  const naviguer = useNavigate()
  const depuis = (useLocation().state as { depuis?: string } | null)?.depuis ?? '/tableau-de-bord'

  const [email, setEmail] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [erreur, setErreur] = useState('')
  const [envoi, setEnvoi] = useState(false)

  useEffect(() => {
    document.title = 'Connexion · Ariane'
  }, [])

  // Déjà connecté : on va directement à la page demandée
  if (session) return <Navigate to={depuis} replace />

  async function seConnecter(evenement: FormEvent) {
    evenement.preventDefault()
    if (!email.trim() || !motDePasse) {
      setErreur('Indiquez votre email et votre mot de passe.')
      return
    }
    setEnvoi(true)
    setErreur('')
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: motDePasse })
    setEnvoi(false)
    if (error) {
      setErreur(messageErreur(error.code))
      return
    }
    naviguer(depuis, { replace: true })
  }

  return (
    <PageCentree titre="Connexion">
      <p>Retrouvez vos actions du jour et vos opportunités.</p>
      <form onSubmit={seConnecter} noValidate className="mt-6 grid gap-4 text-foreground">
        <Champ id="connexion-email" libelle="Email">
          <Input
            id="connexion-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={!!erreur}
            aria-describedby={erreur ? idErreur('connexion-mot-de-passe') : undefined}
            className="h-11"
          />
        </Champ>
        <Champ id="connexion-mot-de-passe" libelle="Mot de passe" erreur={erreur}>
          <Input
            id="connexion-mot-de-passe"
            type="password"
            autoComplete="current-password"
            value={motDePasse}
            onChange={(e) => setMotDePasse(e.target.value)}
            aria-invalid={!!erreur}
            aria-describedby={erreur ? idErreur('connexion-mot-de-passe') : undefined}
            className="h-11"
          />
        </Champ>
        <Button type="submit" className="mt-2 h-11 w-full font-semibold" disabled={envoi}>
          {envoi ? 'Connexion…' : 'Se connecter'}
        </Button>
        <p aria-live="polite" className="sr-only">
          {envoi ? 'Connexion en cours.' : ''}
        </p>
      </form>
    </PageCentree>
  )
}
