import { createClient } from '@supabase/supabase-js'

import type { Database } from '@/types/supabase'

/*
 * Client Supabase unique de l'application, typé avec le schéma (src/types/supabase.ts).
 * La clé « anon » est publique : ce sont les règles RLS de la base qui protègent les données.
 * La clé service_role et la clé de l'IA ne vont jamais ici (secrets des Edge Functions uniquement).
 */
const url = import.meta.env.VITE_SUPABASE_URL
const cleAnon = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !cleAnon) {
  throw new Error('VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY doivent être renseignées dans .env.local.')
}

export const supabase = createClient<Database>(url, cleAnon)
