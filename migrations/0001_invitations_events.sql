PRAGMA foreign_keys = ON;
CREATE TABLE invitations (
  id TEXT PRIMARY KEY NOT NULL,
  slug TEXT NOT NULL UNIQUE CHECK(length(slug) BETWEEN 1 AND 100),
  edit_token_hash TEXT NOT NULL CHECK(length(edit_token_hash) = 64),
  bride_name TEXT NOT NULL CHECK(length(trim(bride_name)) BETWEEN 1 AND 120),
  groom_name TEXT NOT NULL CHECK(length(trim(groom_name)) BETWEEN 1 AND 120),
  bride_mother_name TEXT NOT NULL CHECK(length(trim(bride_mother_name)) BETWEEN 1 AND 120),
  bride_father_name TEXT NOT NULL CHECK(length(trim(bride_father_name)) BETWEEN 1 AND 120),
  groom_mother_name TEXT NOT NULL CHECK(length(trim(groom_mother_name)) BETWEEN 1 AND 120),
  groom_father_name TEXT NOT NULL CHECK(length(trim(groom_father_name)) BETWEEN 1 AND 120),
  wedding_date TEXT NOT NULL CHECK(length(wedding_date) = 10),
  venue_name TEXT NOT NULL CHECK(length(trim(venue_name)) BETWEEN 1 AND 200),
  city TEXT NOT NULL CHECK(length(trim(city)) BETWEEN 1 AND 120),
  maps_url TEXT CHECK(maps_url IS NULL OR length(maps_url) <= 2048),
  welcome_message TEXT CHECK(welcome_message IS NULL OR length(welcome_message) <= 2000),
  language TEXT NOT NULL CHECK(language IN ('en','hi')),
  template TEXT NOT NULL CHECK(template IN ('royal-marigold','floral-pastel','classic-ivory','palace-arch','garden-courtyard','midnight-sangeet','heritage-block-print','lotus-sandstone','monsoon-blue','modern-editorial')),
  time_zone TEXT NOT NULL DEFAULT 'Asia/Kolkata' CHECK(time_zone = 'Asia/Kolkata'),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE TABLE events (
  id TEXT PRIMARY KEY NOT NULL,
  invitation_id TEXT NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK(kind IN ('haldi','mehndi','sangeet','wedding','reception','custom')),
  custom_name TEXT CHECK(custom_name IS NULL OR length(custom_name) <= 120),
  local_date TEXT NOT NULL CHECK(length(local_date) = 10),
  start_time TEXT NOT NULL CHECK(length(start_time) = 5 AND start_time GLOB '[0-2][0-9]:[0-5][0-9]' AND substr(start_time, 1, 2) < '24'),
  use_main_venue INTEGER NOT NULL CHECK(use_main_venue IN (0,1)),
  venue_name TEXT CHECK(venue_name IS NULL OR length(venue_name) <= 200),
  city TEXT CHECK(city IS NULL OR length(city) <= 120),
  maps_url TEXT CHECK(maps_url IS NULL OR length(maps_url) <= 2048),
  sort_order INTEGER NOT NULL CHECK(sort_order >= 0),
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
  CHECK(kind <> 'custom' OR (custom_name IS NOT NULL AND length(trim(custom_name)) > 0)),
  CHECK(use_main_venue = 1 OR (venue_name IS NOT NULL AND length(trim(venue_name)) > 0 AND city IS NOT NULL AND length(trim(city)) > 0))
);
CREATE INDEX events_schedule ON events(invitation_id, local_date, start_time, sort_order, id);
