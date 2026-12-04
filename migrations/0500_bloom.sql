create table if not exists bloom_products (
  id          serial primary key,
  name        text not null,
  category    text not null,
  price       integer not null,
  description text not null,
  stock       integer not null default 0,
  image_url   text not null,
  is_active   boolean not null default true,
  is_popular  boolean not null default false,
  sort_order  integer not null default 0
);

create index if not exists bloom_products_category_idx on bloom_products (category);
create index if not exists bloom_products_active_idx on bloom_products (is_active);

create table if not exists bloom_orders (
  id             serial primary key,
  user_id        text not null,
  customer_name  text not null,
  phone          text not null,
  delivery_date  text not null,
  address        text not null,
  delivery_type  text not null,
  postcard_text  text not null default '',
  comment        text not null default '',
  total          integer not null,
  status         text not null default 'new',
  created_at     timestamptz not null default now()
);

create index if not exists bloom_orders_user_id_idx on bloom_orders (user_id);
create index if not exists bloom_orders_status_idx on bloom_orders (status);
create index if not exists bloom_orders_created_at_idx on bloom_orders (created_at desc);

create table if not exists bloom_order_items (
  id         serial primary key,
  order_id   integer not null references bloom_orders (id) on delete cascade,
  product_id integer not null,
  name       text not null,
  price      integer not null,
  qty        integer not null
);

create index if not exists bloom_order_items_order_id_idx on bloom_order_items (order_id);

insert into bloom_products (id, name, category, price, description, stock, image_url, is_active, is_popular, sort_order) values
  (1,  'Нежность',              'bouquets', 19900, 'Нежный букет из кремовых роз и эустомы. Для признаний и тихих вечеров.', 12, '/demos/bloom/products/tenderness.jpg',     true, true,  1),
  (2,  'Солнечный',             'bouquets', 16500, 'Яркие подсолнухи и хризантемы. Поднимает настроение с первого взгляда.', 10, '/demos/bloom/products/sunny.jpg',          true, false, 2),
  (3,  'Вечерний',              'bouquets', 24900, 'Классика: бархатные красные розы. Для особенного свидания.', 8,  '/demos/bloom/products/evening.jpg',        true, true,  3),
  (4,  'Полевой',               'bouquets', 14900, 'Свободная сезонная сборка полевых цветов и зелени.', 14, '/demos/bloom/products/field.jpg',          true, false, 4),
  (5,  'Корзина «Классика»',    'baskets',  29900, 'Розы и свежая зелень в плетёной корзине. Универсальный подарок.', 7,  '/demos/bloom/products/basket-classic.jpg', true, true,  5),
  (6,  'Корзина «Ягодная»',     'baskets',  32500, 'Цветы с декоративными ягодами. Сочно и празднично.', 6,  '/demos/bloom/products/basket-berry.jpg',   true, false, 6),
  (7,  'Корзина «Премиум»',     'baskets',  39900, 'Пионовидные розы в большой корзине. Для важных поводов.', 5,  '/demos/bloom/products/basket-premium.jpg', true, false, 7),
  (8,  'Набор «Спасибо»',       'sets',     18900, 'Небольшой букет, открытка и шоколад. Тёплые слова без лишних слов.', 9,  '/demos/bloom/products/set-thanks.jpg',     true, false, 8),
  (9,  'Набор «Для неё»',       'sets',     27900, 'Букет, ароматная свеча и мягкая игрушка.', 8,  '/demos/bloom/products/set-for-her.jpg',    true, true,  9),
  (10, 'Набор «День рождения»', 'sets',     34900, 'Цветочная корзина, шар и открытка к празднику.', 6,  '/demos/bloom/products/set-birthday.jpg',   true, false, 10),
  (11, 'Мишка 25 см',           'toys',      6900, 'Мягкий плюшевый мишка. Компактный спутник к букету.', 18, '/demos/bloom/products/bear-25.jpg',         true, false, 11),
  (12, 'Зайчик 30 см',          'toys',      7500, 'Пушистый зайчик с длинными ушками.', 16, '/demos/bloom/products/bunny-30.jpg',        true, false, 12),
  (13, 'Мишка 40 см',           'toys',     11900, 'Большой плюшевый мишка. Сам по себе уже подарок.', 12, '/demos/bloom/products/bear-40.jpg',         true, false, 13);

select setval('bloom_products_id_seq', 13);
