-- Avatars clients (démo essai + futur). Remi_coach.jpg = profil public coach (plus tard).
alter table public.clients
  add column if not exists avatar_url text;

comment on column public.clients.avatar_url is
  'URL publique avatar (démo essai / futur). Remi_coach réservé profil public coach.';
