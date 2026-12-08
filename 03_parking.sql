-- รันครั้งเดียวใน SQL Editor: เพิ่มช่อง "ที่จอดรถ"
alter table public.properties add column if not exists parking int not null default 0 check (parking >= 0);
