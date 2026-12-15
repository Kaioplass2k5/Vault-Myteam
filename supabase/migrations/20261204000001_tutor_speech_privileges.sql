-- The Edge Function may award verified speech XP through this narrow RPC.
-- The underlying legacy rewards table stays inaccessible to API roles.
alter function public.credit_gemini_speech(uuid,text,integer) security definer;
