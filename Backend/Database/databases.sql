DELETE FROM device_data
WHERE created_at < NOW() - INTERVAL '1 day';


create table users (
  user_id bigint generated always as identity primary key,
  name text,
  email text unique not null,
  password_hash text not null,
  role text check (role in ('admin','viewer')),
  created_at timestamp default now()
);

create table numberphone (
  phone_id bigint generated always as identity primary key,
  user_id bigint not null references users(user_id) on delete cascade,
  phone_number text not null,
  relation text check (relation in ('mother','father','child','spouse','other')),
  created_at timestamp default now()
);


create table devices (
  device_id bigint generated always as identity primary key,
  name text,
  status text check (status in ('on','off')),
  last_seen timestamp
);

create table device_data (
  device_data_id bigint generated always as identity primary key,
  device_id bigint not null references devices(device_id) on delete cascade,
  timestamp timestamp default now(),
  gps_lat float8,
  gps_lon float8,
  status_device text check (status_device in ('normal','accident','offline','brake','bump')),
  status_gps VARCHAR(15),
  image_url text
);

create table alerts (
  alert_id bigint generated always as identity primary key,
  device_id bigint not null references devices(device_id) on delete cascade,
  timestamp timestamp default now(),
  alert_type text,
  message text,
  user_id bigint not null references users(user_id) on delete cascade,
  status text check (status in ('sent','pending','failed'))
);
-- Cho phép SELECT (đọc)
CREATE POLICY "Allow read for all"
ON public.devices
FOR SELECT
USING (true);

-- Cho phép INSERT (tạo mới)
CREATE POLICY "Allow insert for all"
ON public.devices
FOR INSERT
WITH CHECK (true);

-- Cho phép UPDATE (cập nhật)
CREATE POLICY "Allow update for all"
ON public.devices
FOR UPDATE
USING (true)
WITH CHECK (true);

-- Cho phép DELETE (xóa)
CREATE POLICY "Allow delete for all"
ON public.devices
FOR DELETE
USING (true);

-- Bảng alerts
CREATE POLICY "Allow read alerts" ON public.alerts FOR SELECT USING (true);
CREATE POLICY "Allow insert alerts" ON public.alerts FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update alerts" ON public.alerts FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Allow delete alerts" ON public.alerts FOR DELETE USING (true);

-- Bảng device_data
CREATE POLICY "Allow read device_data" ON public.device_data FOR SELECT USING (true);
CREATE POLICY "Allow insert device_data" ON public.device_data FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update device_data" ON public.device_data FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Allow delete device_data" ON public.device_data FOR DELETE USING (true);

-- Bảng numberphone
CREATE POLICY "Allow read numberphone" ON public.numberphone FOR SELECT USING (true);
CREATE POLICY "Allow insert numberphone" ON public.numberphone FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update numberphone" ON public.numberphone FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Allow delete numberphone" ON public.numberphone FOR DELETE USING (true);

-- Bảng users
CREATE POLICY "Allow read users" ON public.users FOR SELECT USING (true);
CREATE POLICY "Allow insert users" ON public.users FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update users" ON public.users FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Allow delete users" ON public.users FOR DELETE USING (true);

ALTER TABLE device_data ADD COLUMN status_gps VARCHAR(15);
