# HomePlus – Real Estate Marketplace
React + Vite + Tailwind + Supabase (DB/Auth/Storage), Deploy บน Cloudflare Pages

## โครงสร้าง
- `src/pages` หน้าลูกค้า (Home, Listings, Detail, Login, Favorites)
- `src/admin` ระบบหลังบ้าน (รายการ/เพิ่ม/แก้ไข/ลบ, หมวดหมู่, ผู้ใช้)
- `src/components`, `src/lib` ส่วนประกอบร่วม / Supabase client / auth
- `supabase/01_schema.sql`, `supabase/02_rls.sql` ฐานข้อมูลและสิทธิ์

## 1) ตั้งค่า Supabase
1. สร้างโปรเจกต์ที่ supabase.com
2. SQL Editor → รัน `01_schema.sql` แล้วรัน `02_rls.sql`
3. Authentication → Providers → Email (ถ้าไม่อยากยืนยันอีเมลตอนทดสอบ ปิด "Confirm email")
4. Project Settings → API → คัดลอก Project URL และ **anon public key** (ห้ามใช้ service_role)

## 2) รันในเครื่อง
```
cp .env.example .env     # ใส่ค่า URL และ anon key
npm install
npm run dev
```
สมัครสมาชิกในเว็บ → รันคำสั่ง `update public.profiles set role='admin' ...` (ท้ายไฟล์ 02_rls.sql) → เข้า `/admin`

## 3) ขึ้น GitHub
```
git init && git add . && git commit -m "init"
git branch -M main
git remote add origin https://github.com/<user>/<repo>.git
git push -u origin main
```
(`.env` ถูก ignore แล้ว จะไม่ถูกอัปโหลด)

## 4) Deploy บน Cloudflare Pages (Deploy อัตโนมัติ)
1. Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git → เลือก repo
2. Framework preset: **Vite** | Build command: `npm run build` | Output directory: `dist`
3. Environment variables (Production และ Preview): `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
4. กด Save and Deploy
5. หลังจากนี้ทุกครั้งที่ `git push` เข้า `main` Cloudflare จะ build และ deploy เวอร์ชันใหม่ให้อัตโนมัติ
6. Supabase → Authentication → URL Configuration → ใส่โดเมน `*.pages.dev` ของคุณใน Site URL / Redirect URLs

หมายเหตุ: ไฟล์ `wrangler.jsonc` (ตั้ง `not_found_handling` เป็น SPA) ทำให้เปิดลิงก์ตรงเช่น `/properties/xxx` ได้ ห้ามสร้าง `public/_redirects` ที่เป็น `/* /index.html 200` เพราะ Cloudflare จะฟ้อง redirect วนซ้ำ

ถ้าโปรเจกต์ถูกสร้างเป็นแบบ Workers (Deploy command เป็น `npx wrangler deploy`) ให้ใช้ค่าตามนี้: Build command `npm run build` และ Deploy command `npx wrangler deploy`

## 5) ทดสอบหลัง Deploy
- เข้า Admin → เพิ่มประกาศพร้อมรูป เลือก "เผยแพร่" → เห็นในหน้าแรกและหน้าค้นหา
- เปิดหน้าเว็บด้วยมือถือและคอมพิวเตอร์
- ออกจากระบบ แล้วลองเข้า `/admin` ต้องเข้าไม่ได้
- ปิดการเผยแพร่ ประกาศต้องหายจากหน้าลูกค้า

## ภาพ Hero หน้าแรก
วางไฟล์ภาพชื่อ `hero.jpg` ไว้ในโฟลเดอร์ `public/` (ภาพบ้านแนวนอน ไม่มีตัวอักษรในภาพ ขนาดประมาณ 1920x800) ถ้าไม่มีไฟล์ จะแสดงพื้นหลังสีฟ้าแทน

## อัปเดตฐานข้อมูล
รัน `supabase/03_parking.sql` ใน SQL Editor หนึ่งครั้ง (เพิ่มช่อง "ที่จอดรถ")
