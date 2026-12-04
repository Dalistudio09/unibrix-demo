alter table riel_leads add column if not exists stay_kind text not null default 'long';
alter table riel_leads add column if not exists check_in text not null default '';
alter table riel_leads add column if not exists duration text not null default '';
alter table riel_leads add column if not exists guests text not null default '';
alter table riel_leads add column if not exists pets text not null default '';
alter table riel_leads add column if not exists office_people text not null default '';
alter table riel_leads add column if not exists legal_address text not null default '';

insert into riel_leads (
  intent, stay_kind, property_type, rooms, budget, district, check_in, duration,
  guests, pets, office_people, legal_address, name, phone, comment, listing_id, status
) values
  (
    'long', 'long', 'apartment', '2', '185 000 ₸ / мес.', 'Самал-2', '2026-09-10', '6m',
    '2', 'no', '', '', 'Алия Н.', '+77015550101', 'Нужна тихая сторона двора.', 'samal-long', 'new'
  ),
  (
    'daily', 'daily', 'apartment', '1', '13 000 ₸ / сут.', 'Орбита-3', '2026-09-04', '1-3',
    '1', 'yes', '', '', 'Марат К.', '+77027770202', 'Кот. Заезд вечером.', 'orbita-daily', 'in_progress'
  ),
  (
    'long', 'long', 'office', '1', '120 000 ₸ / мес.', 'пр. Абая', '2026-10-01', '1y',
    '4', 'no', '4', 'yes', 'Динара С.', '+77013330303', 'Нужен юр. адрес.', 'abay-office', 'viewing'
  ),
  (
    'daily', 'daily', 'house', '3+', '40 000 ₸ / сут.', 'Мичурино', '2026-09-12', 'week',
    '5', 'no', '', '', 'Ерлан Т.', '+77019990404', 'Выходные, без вечеринок.', 'riviera-house-daily', 'booked'
  );
