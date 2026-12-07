-- =============================================================================
-- TRANCHE 108 — Sport optionnel sur session_library (filtre picker admin)
-- =============================================================================

alter table public.session_library
  add column if not exists sport_id uuid references public.sports(id) on delete set null;

comment on column public.session_library.sport_id is
  'Sport déclaré optionnel (picker / intention) — distinct de l’héritage items.';

create index if not exists session_library_sport_idx
  on public.session_library (sport_id)
  where deleted_at is null and sport_id is not null;
