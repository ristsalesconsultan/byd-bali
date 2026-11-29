-- is_admin() is only needed by RLS policies for signed-in staff; visitors must not be able to call it.
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;
