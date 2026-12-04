create table if not exists riel_leads (
  id serial primary key,
  intent text not null,
  property_type text not null,
  rooms text not null default '',
  budget text not null default '',
  district text not null default '',
  timeline text not null default '',
  mortgage text not null default '',
  viewing text not null default '',
  price_hint text not null default '',
  show_when text not null default '',
  name text not null,
  phone text not null,
  comment text not null default '',
  listing_id text not null default '',
  telegram_user_id text not null default '',
  telegram_username text not null default '',
  status text not null default 'new',
  created_at timestamptz not null default now()
);

create index if not exists riel_leads_created_at_idx on riel_leads (created_at desc);
create index if not exists riel_leads_status_idx on riel_leads (status);
