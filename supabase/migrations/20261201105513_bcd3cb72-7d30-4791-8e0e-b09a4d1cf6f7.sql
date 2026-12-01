REVOKE ALL ON FUNCTION public.audit_admin_work_session_adjustment() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.has_accepted_terms(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_accepted_terms(text) TO authenticated;