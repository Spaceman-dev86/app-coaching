-- =============================================================================
-- TRANCHE 17c — soft_delete_client_diy_session (SECURITY DEFINER)
-- Prérequis : 17b_client_diy_soft_delete_rls
-- =============================================================================
-- Soft-delete via UPDATE échoue en RLS authentifié (« new row violates »)
-- même avec WITH CHECK (true) — SELECT policy deleted_at IS NULL + PostgREST.
-- Même pattern que soft_delete_chat_message.
-- =============================================================================

create or replace function public.soft_delete_client_diy_session(p_draft_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_client_id uuid;
begin
  select d.client_id
    into v_client_id
  from public.client_diy_sessions d
  where d.id = p_draft_id
    and d.deleted_at is null;

  if v_client_id is null then
    raise exception 'draft not found';
  end if;

  if not public.is_my_client_row(v_client_id) then
    raise exception 'not allowed';
  end if;

  update public.client_diy_sessions
  set deleted_at = now(),
      updated_at = now()
  where id = p_draft_id
    and deleted_at is null;
end;
$$;

revoke all on function public.soft_delete_client_diy_session(uuid) from public;
grant execute on function public.soft_delete_client_diy_session(uuid) to authenticated;

insert into public.schema_migrations_trainly (id)
values ('17c_client_diy_soft_delete_rpc')
on conflict (id) do nothing;
