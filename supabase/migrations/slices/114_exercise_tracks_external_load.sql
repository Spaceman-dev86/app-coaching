-- Charge additionnelle (tracks_external_load) sur exercise_library.
-- Si true : le client peut / doit saisir la charge en fin de série même sans Rx coach.

alter table public.exercise_library
  add column if not exists tracks_external_load boolean not null default false;

comment on column public.exercise_library.tracks_external_load is
  'Si true, le client saisit la charge utilisée en séance (même sans Rx load coach).';

-- Backfill : types musculation / force / hypertrophie / strength (+ legacy text).
update public.exercise_library e
set tracks_external_load = true
where e.tracks_external_load = false
  and (
    exists (
      select 1
      from public.exercise_types t
      where t.id = e.exercise_type_id
        and (
          lower(t.label) ~ '(muscul|force|hypertroph|strength|halter|powerlifting|bodybuilding)'
        )
    )
    or (
      e.exercise_type is not null
      and lower(e.exercise_type) ~ '(muscul|force|hypertroph|strength|halter|powerlifting|bodybuilding)'
    )
  );

-- Complément utile : exos avec groupe musculaire (catalogue force) hors cardio / mobilité / étirement.
update public.exercise_library e
set tracks_external_load = true
where e.tracks_external_load = false
  and e.muscle_group is not null
  and trim(e.muscle_group) <> ''
  and not (
    lower(coalesce(e.name, '')) ~ '(planche|gainage|burpee|jumping|etirement|étirement|stretch|yoga|mobilite|mobilité|course|rowing|velo|vélo|cardio|pompe|traction|crunch|mountain.?climber)'
  );

-- Affinage : cardio / BW typiques — ne pas toucher barre/haltère/poulie/machine.
update public.exercise_library e
set tracks_external_load = false
where e.tracks_external_load
  and lower(coalesce(e.name, '')) ~ '(assault|corde.?a.?sauter|corde à sauter|box.?jump|jumping|burpee|ski.?erg|air.?bike|velo|vélo|course a pied|course à pied|treadmill|elliptique|gainage|planche|(^| )pompe|(^| )traction|(^| )crunch($| )|mountain.?climber)'
  and not (
    exists (
      select 1 from public.exercise_types t
      where t.id = e.exercise_type_id
        and lower(t.label) ~ '(barre|halter|haltère|poulie|machine)'
    )
    or lower(coalesce(e.exercise_type, '')) ~ '(barre|halter|haltère|poulie|machine)'
    or lower(coalesce(e.name, '')) ~ '(barre|halter|haltère|poulie|machine|smith|cable|câble|kettle)'
  );
