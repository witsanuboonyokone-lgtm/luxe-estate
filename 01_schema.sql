create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text, phone text, line_id text, avatar_url text,
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz not null default now()
);

create table public.property_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique, slug text not null unique,
  created_at timestamptz not null default now()
);

create table public.properties (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 200),
  description text,
  listing_type text not null check (listing_type in ('sale','rent')),
  category_id uuid references public.property_categories(id) on delete set null,
  price numeric(14,2) not null check (price >= 0),
  province text not null, district text, address text,
  latitude double precision, longitude double precision,
  bedrooms int default 0 check (bedrooms >= 0),
  bathrooms int default 0 check (bathrooms >= 0),
  usable_area numeric(10,2), land_area numeric(10,2),
  amenities text[] not null default '{}',
  agent_name text, agent_phone text, agent_line text,
  is_published boolean not null default false,
  is_featured boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.property_images (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  url text not null, storage_path text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  property_id uuid not null references public.properties(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, property_id)
);

create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  name text not null, phone text, message text,
  created_at timestamptz not null default now()
);

create index on public.properties (is_published, created_at desc);
create index on public.properties (listing_type, category_id);
create index on public.properties (province, district);
create index on public.properties (price);
create index on public.property_images (property_id, sort_order);
create index on public.favorites (user_id);
create index on public.inquiries (property_id);

create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;
create trigger trg_properties_updated before update on public.properties
for each row execute function public.touch_updated_at();

-- สร้างโปรไฟล์อัตโนมัติเมื่อสมัครสมาชิก (role เริ่มต้น = user)
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name) values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

insert into public.property_categories (name, slug) values
 ('บ้านเดี่ยว','house'),('คอนโด','condo'),('ทาวน์โฮม','townhome'),('ที่ดิน','land'),('อาคารพาณิชย์','commercial');
