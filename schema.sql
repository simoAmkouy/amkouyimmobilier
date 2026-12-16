create table if not exists leads (
  session_id text primary key,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  status text, step int,
  proprio text, situation text, frein text, attente text,
  type text, chambres text, ville text,
  quartier text, quartier_groupe text, quartier_personnalise text,
  prenom text, tel text, email text, consent text,
  utm_source text, utm_medium text, utm_campaign text, utm_content text, fbclid text,
  device text, page text, referrer text, lang text
);
-- RLS activé sans policy = personne ne peut accéder depuis le navigateur; seule la fonction serveur (service key) écrit.
alter table leads enable row level security;
