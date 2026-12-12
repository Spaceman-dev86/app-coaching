-- Client lit les unités plateforme + celles de son coach (RX DIY / blocs)

drop policy if exists "units_select" on public.units;
create policy "units_select"
on public.units for select to authenticated
using (
  deleted_at is null
  and (
    public.is_platform_admin()
    or coach_id is null
    or coach_id = auth.uid()
    or exists (
      select 1 from public.clients c
      where c.user_id = auth.uid()
        and c.coach_id = units.coach_id
        and c.deleted_at is null
    )
  )
);

insert into public.schema_migrations_trainly (id)
values ('113_units_client_select')
on conflict (id) do nothing;
