-- ============================================================================
-- Hindi Bhajan Manjari — Sankirtan, Event Media & Click Analytics Schema
-- Run this in Supabase Dashboard -> SQL Editor (idempotent / safe to re-run).
-- ============================================================================

-- 1. PAST EVENT PHOTOS & VIDEOS SHOWCASE
CREATE TABLE IF NOT EXISTS public.sankirtan_media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  media_type TEXT NOT NULL DEFAULT 'photo' CHECK (media_type IN ('photo', 'video')),
  media_url TEXT NOT NULL,
  thumbnail_url TEXT,
  event_type TEXT NOT NULL DEFAULT 'radha-naam',
  city TEXT,
  event_date TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT true,
  is_published BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sankirtan_media_published
  ON public.sankirtan_media (is_published, sort_order, created_at DESC);

-- 2. SANKIRTAN BOOKING INQUIRIES
CREATE TABLE IF NOT EXISTS public.sankirtan_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  city TEXT NOT NULL,
  event_date TEXT,
  event_type TEXT NOT NULL,
  venue_notes TEXT,
  source TEXT NOT NULL DEFAULT 'sankirtan_page',
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'confirmed', 'completed', 'cancelled')),
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sankirtan_bookings_status
  ON public.sankirtan_bookings (status, created_at DESC);

-- 3. BUTTON CLICKS & USER BEHAVIOR ANALYTICS
CREATE TABLE IF NOT EXISTS public.sankirtan_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'button_click',
  label TEXT,
  page_path TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sankirtan_events_created
  ON public.sankirtan_events (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sankirtan_events_category
  ON public.sankirtan_events (category, event_name);

-- 4. ROW LEVEL SECURITY
ALTER TABLE public.sankirtan_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sankirtan_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sankirtan_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read published sankirtan_media" ON public.sankirtan_media;
CREATE POLICY "Public read published sankirtan_media"
  ON public.sankirtan_media FOR SELECT
  USING (is_published = true);

GRANT ALL ON public.sankirtan_media TO service_role;
GRANT SELECT ON public.sankirtan_media TO anon, authenticated;

GRANT ALL ON public.sankirtan_bookings TO service_role;
GRANT ALL ON public.sankirtan_events TO service_role;

-- 4B. BOOKED / BLOCKED DATES FOR CALENDAR BLOCKER
CREATE TABLE IF NOT EXISTS public.sankirtan_blocked_dates (
  date_iso TEXT PRIMARY KEY,
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.sankirtan_blocked_dates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read sankirtan_blocked_dates" ON public.sankirtan_blocked_dates;
CREATE POLICY "Public read sankirtan_blocked_dates"
  ON public.sankirtan_blocked_dates FOR SELECT
  USING (true);

GRANT ALL ON public.sankirtan_blocked_dates TO service_role;
GRANT SELECT ON public.sankirtan_blocked_dates TO anon, authenticated;

-- 5. STORAGE BUCKET FOR EVENT PHOTOS & VIDEOS
INSERT INTO storage.buckets (id, name, public)
VALUES ('sankirtan-media', 'sankirtan-media', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read sankirtan-media" ON storage.objects;
CREATE POLICY "Public read sankirtan-media"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'sankirtan-media');
