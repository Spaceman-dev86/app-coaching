-- =============================================================================
-- TRANCHE 15b — favoris session_run (historique séances)
-- Prérequis : 15_client_favorites
-- =============================================================================

alter table public.client_favorites
  drop constraint if exists client_favorites_target_type_check;

alter table public.client_favorites
  add constraint client_favorites_target_type_check
  check (target_type in ('exercise', 'block', 'session_run'));

comment on table public.client_favorites is
  'Favoris historique : exercise · block · session_run (uuid run)';

insert into public.schema_migrations_trainly (id)
values ('15b_client_favorites_session_run')
on conflict (id) do nothing;
