-- A função do trigger de cadastro não deve ser chamável pela API (/rest/v1/rpc).
revoke all on function public.handle_new_user() from public, anon, authenticated;
