-- handle_new_user is a trigger function meant only for the
-- on_auth_user_created trigger, not for direct calls. The Supabase
-- security linter flags it as callable via the exposed REST RPC
-- (/rest/v1/rpc/handle_new_user) by anon/authenticated roles; revoke that.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
