-- Administrators may explicitly erase survey responses, not users or survey configuration.
create or replace function public.reset_survey_responses(confirmation text)
returns integer language plpgsql security definer set search_path = '' as $$
declare removed integer;
begin
  if auth.uid() is null or not exists(select 1 from public.survey_admins where user_id = auth.uid()) then
    raise exception 'Access denied' using errcode = '42501';
  end if;
  if confirmation is distinct from 'حذف همه پاسخ‌ها' then
    raise exception 'Confirmation does not match' using errcode = '22023';
  end if;
  delete from public.responses;
  get diagnostics removed = row_count;
  return removed;
end;
$$;
revoke all on function public.reset_survey_responses(text) from public, anon;
grant execute on function public.reset_survey_responses(text) to authenticated;
