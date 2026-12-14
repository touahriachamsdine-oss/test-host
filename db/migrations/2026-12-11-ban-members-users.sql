-- Add ban/active flags for moderation
ALTER TABLE public.members ADD COLUMN IF NOT EXISTS is_banned boolean NOT NULL DEFAULT false;
ALTER TABLE public.members ADD COLUMN IF NOT EXISTS banned_at timestamptz;
ALTER TABLE public.members ADD COLUMN IF NOT EXISTS ban_reason text;

ALTER TABLE public.users ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS deactivated_at timestamptz;
