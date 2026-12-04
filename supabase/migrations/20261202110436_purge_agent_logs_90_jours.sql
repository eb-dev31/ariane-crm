create extension if not exists pg_cron;

select cron.schedule(
  'purge_agent_logs_90_jours',
  '0 3 * * *',
  $$delete from public.agent_logs where created_at < now() - interval '90 days'$$
);
