create table if not exists dent_bookings (
  id serial primary key,
  code text not null unique,
  telegram_user_id text not null,
  service_id text not null,
  service_name text not null,
  doctor_id text not null,
  doctor_name text not null,
  patient_kind text not null,
  child_age integer,
  urgency text not null,
  client_name text not null,
  phone text not null,
  visit_date text not null,
  visit_time text not null,
  duration_min integer not null,
  price integer,
  concern text not null default '',
  allergy text not null,
  allergy_detail text not null default '',
  pregnancy text not null,
  last_visit text not null,
  has_xray text not null,
  status text not null default 'new',
  notify_sent boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists dent_bookings_telegram_user_id_idx on dent_bookings (telegram_user_id);
create index if not exists dent_bookings_status_idx on dent_bookings (status);
create index if not exists dent_bookings_created_at_idx on dent_bookings (created_at desc);
create index if not exists dent_bookings_slot_idx on dent_bookings (doctor_id, visit_date, visit_time);

create unique index if not exists dent_bookings_slot_uidx
  on dent_bookings (doctor_id, visit_date, visit_time)
  where status <> 'cancelled';

create table if not exists dent_clinic_settings (
  key text primary key,
  value text not null
);
