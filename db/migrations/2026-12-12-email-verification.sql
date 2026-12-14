-- Email verification state (optional when SMTP_HOST is configured)
CREATE TABLE IF NOT EXISTS public.member_email_verifications (
  member_id text PRIMARY KEY,
  email_verified_at timestamptz,
  token_hash text,
  token_expires_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_member_email_verifications_token
  ON public.member_email_verifications (token_hash)
  WHERE token_hash IS NOT NULL;
