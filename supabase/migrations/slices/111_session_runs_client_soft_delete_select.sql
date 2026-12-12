-- Soft-delete client session_runs : PostgREST re-SELECT après UPDATE.
-- SELECT ne doit plus exiger deleted_at IS NULL (sinon « new row violates RLS »).
-- Les queries app filtrent déjà .is('deleted_at', null).

drop policy if exists "session_runs_client_select" on public.session_runs;
create policy "session_runs_client_select"
on public.session_runs for select to authenticated
using (public.is_my_client_row(client_id));

drop policy if exists "session_runs_client_update" on public.session_runs;
create policy "session_runs_client_update"
on public.session_runs for update to authenticated
using (public.is_my_client_row(client_id) and deleted_at is null)
with check (public.is_my_client_row(client_id));

insert into public.schema_migrations_trainly (id)
values ('111_session_runs_client_soft_delete_select')
on conflict (id) do nothing;
