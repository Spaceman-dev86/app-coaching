-- Re-coche Charge additionnelle pour équipement chargé :
-- types / libellés Barre, Haltères, Poulie, Machine (+ noms smith/cable/kettle).
-- Corrige le trop large unset de 114 (crunch/rowing BW) qui avait décoché des machines/haltères.

update public.exercise_library e
set tracks_external_load = true
where e.deleted_at is null
  and e.tracks_external_load = false
  and (
    exists (
      select 1
      from public.exercise_types t
      where t.id = e.exercise_type_id
        and lower(t.label) ~ '(barre|halter|haltère|poulie|machine)'
    )
    or lower(coalesce(e.exercise_type, '')) ~ '(barre|halter|haltère|poulie|machine)'
    or lower(coalesce(e.name, '')) ~ '(barre|halter|haltère|poulie|machine|smith|cable|câble|kettle|dumbbell)'
  );
