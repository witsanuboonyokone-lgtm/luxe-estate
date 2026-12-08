create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
$$;

alter table public.profiles enable row level security;
alter table public.properties enable row level security;
alter table public.property_images enable row level security;
alter table public.property_categories enable row level security;
alter table public.favorites enable row level security;
alter table public.inquiries enable row level security;

-- profiles: เห็น/แก้ไขของตัวเอง, admin เห็นและจัดการทั้งหมด (ผู้ใช้เปลี่ยน role ตัวเองไม่ได้)
create policy "profiles_select" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "profiles_update_own" on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid() and role = (select role from public.profiles where id = auth.uid()));
create policy "profiles_admin_all" on public.profiles for all using (public.is_admin()) with check (public.is_admin());

-- categories: ทุกคนอ่านได้, admin จัดการ
create policy "cat_select" on public.property_categories for select using (true);
create policy "cat_admin" on public.property_categories for all using (public.is_admin()) with check (public.is_admin());

-- properties: ทุกคนเห็นเฉพาะที่เผยแพร่, admin ทำได้ทุกอย่าง
create policy "prop_select_published" on public.properties for select using (is_published or public.is_admin());
create policy "prop_admin_write" on public.properties for all using (public.is_admin()) with check (public.is_admin());

create policy "img_select" on public.property_images for select using (
  public.is_admin() or exists (select 1 from public.properties p where p.id = property_id and p.is_published));
create policy "img_admin_write" on public.property_images for all using (public.is_admin()) with check (public.is_admin());

-- favorites: เจ้าของเท่านั้น
create policy "fav_own" on public.favorites for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- inquiries: ใครก็ส่งได้ (เฉพาะทรัพย์ที่เผยแพร่), admin อ่าน/ลบได้
create policy "inq_insert" on public.inquiries for insert with check (
  exists (select 1 from public.properties p where p.id = property_id and p.is_published));
create policy "inq_admin_read" on public.inquiries for select using (public.is_admin());
create policy "inq_admin_delete" on public.inquiries for delete using (public.is_admin());

-- Storage bucket สำหรับรูปภาพ (จำกัดชนิดไฟล์และขนาด 5MB)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('property-images','property-images', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
create policy "storage_public_read" on storage.objects for select using (bucket_id = 'property-images');
create policy "storage_admin_insert" on storage.objects for insert with check (bucket_id = 'property-images' and public.is_admin());
create policy "storage_admin_update" on storage.objects for update using (bucket_id = 'property-images' and public.is_admin());
create policy "storage_admin_delete" on storage.objects for delete using (bucket_id = 'property-images' and public.is_admin());

-- ตั้งตัวเองเป็น Admin (รันหลังสมัครสมาชิกครั้งแรก แก้อีเมลก่อน):
-- update public.profiles set role='admin' where id = (select id from auth.users where email='you@example.com');
