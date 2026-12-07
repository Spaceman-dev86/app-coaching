-- =============================================================================
-- TRANCHE 110 — Restaurer l’unité plateforme `tempo` (soft-delete accidentel)
-- Sans elle, SESSION_EXERCISE_RX_KEYS n’affiche plus Tempo dans le program builder.
-- =============================================================================

update public.units
set
  deleted_at = null,
  updated_at = now()
where coach_id is null
  and lower(trim(key)) = 'tempo'
  and deleted_at is not null;
