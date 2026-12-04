create table if not exists relax_services (
  id text primary key,
  name text not null,
  description text not null,
  popular boolean not null default false,
  strong_impact boolean not null default false,
  active boolean not null default true,
  sort_order integer not null default 0
);

create table if not exists relax_service_variants (
  id serial primary key,
  service_id text not null references relax_services(id) on delete cascade,
  duration_min integer,
  price integer not null
);

create table if not exists relax_bookings (
  id serial primary key,
  code text not null unique,
  telegram_user_id text not null,
  service_id text not null,
  service_name text not null,
  duration_min integer,
  price integer not null,
  client_name text not null,
  phone text not null,
  visit_date text,
  visit_time text,
  comment text not null default '',
  intake_answers text not null,
  intake_comment text not null default '',
  admission text not null,
  status text not null default 'new',
  notify_sent boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists relax_bookings_telegram_user_id_idx on relax_bookings (telegram_user_id);
create index if not exists relax_bookings_status_idx on relax_bookings (status);
create index if not exists relax_bookings_created_at_idx on relax_bookings (created_at desc);

create table if not exists relax_studio_settings (
  key text primary key,
  value text not null
);
