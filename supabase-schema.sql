create table if not exists public.bookings (
  id text primary key,
  flight_id text not null,
  origin text not null,
  dest text not null,
  date text not null,
  cabin text not null,
  seat text not null,
  price integer not null,
  passenger_name text not null,
  passport text not null,
  user_email text,
  created_at timestamptz default now()
);

alter table public.bookings enable row level security;

create policy "Allow public read and write for demo"
  on public.bookings
  for all
  using (true)
  with check (true);