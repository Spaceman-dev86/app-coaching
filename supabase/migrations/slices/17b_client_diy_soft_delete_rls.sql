-- =============================================================================
-- TRANCHE 17b — Soft-delete client_diy_sessions (RLS)
-- Prérequis : 17_client_diy_sessions
-- =============================================================================
-- Bug : policy ALL `using (… and deleted_at is null)` empêchait l’UPDATE
-- soft-delete (0 row, silencieux). Split select/insert/update/delete.
-- =============================================================================

drop policy if exists "client_diy_sessions_client_all" on public.client_diy_sessions;

create policy "client_diy_sessions_client_select"
on public.client_diy_sessions for select to authenticated
using (public.is_my_client_row(client_id) and deleted_at is null);

create policy "client_diy_sessions_client_insert"
on public.client_diy_sessions for insert to authenticated
with check (
  public.is_my_client_row(client_id)
  and coach_id = (
    select c.coach_id from public.clients c where c.id = client_id
  )
);

-- UPDATE : pas de sous-select clients dans WITH CHECK (échoue au soft-delete).
-- Ownership = is_my_client_row (SECURITY DEFINER) suffit.
create policy "client_diy_sessions_client_update"
on public.client_diy_sessions for update to authenticated
using (public.is_my_client_row(client_id))
with check (public.is_my_client_row(client_id));

create policy "client_diy_sessions_client_delete"
on public.client_diy_sessions for delete to authenticated
using (public.is_my_client_row(client_id));

insert into public.schema_migrations_trainly (id)
values ('17b_client_diy_soft_delete_rls')
on conflict (id) do nothing;
