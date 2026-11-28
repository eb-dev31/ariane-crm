-- La fonction de création du profil ne doit être appelée que par le trigger d'inscription,
-- jamais directement par l'API (alerte du Security Advisor Supabase).
revoke execute on function public.creer_profil() from public, anon, authenticated;
