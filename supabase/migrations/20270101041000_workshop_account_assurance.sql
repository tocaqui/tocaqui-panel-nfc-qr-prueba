-- This assertion is accessible only by the verified accountLogin Edge Function.
-- The caller must first validate the original JWT with GoTrue (auth.getUser).
begin;
create or replace function public.tocaqui_workshop_account_assurance(
  p_owner uuid, p_session uuid, p_aal text
) returns boolean
language sql
security definer
set search_path = ''
stable
as $$
  select exists (
    select 1 from auth.sessions s
    where s.id = p_session and s.user_id = p_owner
      and (s.not_after is null or s.not_after > pg_catalog.now())
      and p_aal in ('aal1', 'aal2')
      and (
        not exists (
          select 1 from auth.mfa_factors f
          where f.user_id = p_owner and f.status::text = 'verified'
            and f.factor_type::text = 'totp'
        )
        or (p_aal = 'aal2' and s.aal::text = 'aal2')
      )
  );
$$;
revoke all on function public.tocaqui_workshop_account_assurance(uuid,uuid,text) from public, anon, authenticated;
grant execute on function public.tocaqui_workshop_account_assurance(uuid,uuid,text) to service_role;
commit;
