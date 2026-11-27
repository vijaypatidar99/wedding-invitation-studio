-- Existing invitations stay silent, retain their slugs and selected templates.
ALTER TABLE invitations ADD COLUMN music_track TEXT NOT NULL DEFAULT 'off'
  CHECK (music_track IN ('off', 'strings', 'flute'));
