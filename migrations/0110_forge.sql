create table if not exists forge_bookings (
  id serial primary key,
  telegram_id text not null,
  client_name text not null,
  phone text not null,
  service_id text not null,
  service_name text not null,
  barber_id text not null,
  barber_name text not null,
  date text not null,
  time text not null,
  price integer not null,
  comment text not null default '',
  status text not null default 'new',
  created_at timestamptz not null default now()
);

create index if not exists forge_bookings_telegram_id_idx on forge_bookings (telegram_id);
create index if not exists forge_bookings_status_idx on forge_bookings (status);
create index if not exists forge_bookings_slot_idx on forge_bookings (barber_id, date, time);
create index if not exists forge_bookings_created_at_idx on forge_bookings (created_at desc);
