-- Client lit les blocs publiés plateforme + ceux de son coach (picker DIY)

drop policy if exists "block_library_select" on public.block_library;
create policy "block_library_select"
on public.block_library for select to authenticated
using (
  deleted_at is null
  and (
    public.is_platform_admin()
    or coach_id = auth.uid()
    or (
      status = 'published'
      and (
        coach_id is null
        or exists (
          select 1 from public.clients c
          where c.user_id = auth.uid()
            and c.coach_id = block_library.coach_id
            and c.deleted_at is null
        )
      )
    )
  )
);

drop policy if exists "block_library_exercises_select" on public.block_library_exercises;
create policy "block_library_exercises_select"
on public.block_library_exercises for select to authenticated
using (
  exists (
    select 1 from public.block_library b
    where b.id = block_id
      and b.deleted_at is null
      and (
        public.is_platform_admin()
        or b.coach_id = auth.uid()
        or (
          b.status = 'published'
          and (
            b.coach_id is null
            or exists (
              select 1 from public.clients c
              where c.user_id = auth.uid()
                and c.coach_id = b.coach_id
                and c.deleted_at is null
            )
          )
        )
      )
  )
);

insert into public.schema_migrations_trainly (id)
values ('112_block_library_client_select')
on conflict (id) do nothing;
