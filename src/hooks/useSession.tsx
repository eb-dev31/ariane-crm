import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'

import { supabase } from '@/lib/supabase'

interface EtatSession {
  /** undefined : on vérifie encore ; null : personne n'est connecté */
  session: Session | null | undefined
}

const ContexteSession = createContext<EtatSession>({ session: undefined })

/** Suit la session Supabase (connexion, déconnexion, renouvellement du jeton) pour toute l'application */
export function FournisseurSession({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_evenement, nouvelle) => setSession(nouvelle))
    return () => data.subscription.unsubscribe()
  }, [])

  return <ContexteSession.Provider value={{ session }}>{children}</ContexteSession.Provider>
}

export function useSession() {
  return useContext(ContexteSession).session
}
