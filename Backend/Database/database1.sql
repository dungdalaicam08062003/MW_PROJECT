-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE public.alerts (
  alert_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  device_id bigint NOT NULL,
  timestamp timestamp without time zone DEFAULT now(),
  alert_type text,
  message text,
  user_id bigint NOT NULL,
  status text CHECK (status = ANY (ARRAY['sent'::text, 'pending'::text, 'failed'::text])),
  CONSTRAINT alerts_pkey PRIMARY KEY (alert_id),
  CONSTRAINT alerts_device_id_fkey FOREIGN KEY (device_id) REFERENCES public.devices(device_id),
  CONSTRAINT alerts_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(user_id)
);
CREATE TABLE public.device_data (
  device_data_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  device_id bigint NOT NULL,
  timestamp timestamp without time zone DEFAULT now(),
  gps_lat double precision,
  gps_lon double precision,
  status_device text CHECK (status_device = ANY (ARRAY['normal'::text, 'accident'::text, 'offline'::text, 'brake'::text, 'bump'::text])),
  image_url text,
  CONSTRAINT device_data_pkey PRIMARY KEY (device_data_id),
  CONSTRAINT device_data_device_id_fkey FOREIGN KEY (device_id) REFERENCES public.devices(device_id)
);
CREATE TABLE public.devices (
  device_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  name text,
  status text CHECK (status = ANY (ARRAY['on'::text, 'off'::text])),
  last_seen timestamp without time zone,
  CONSTRAINT devices_pkey PRIMARY KEY (device_id)
);
CREATE TABLE public.numberphone (
  phone_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  user_id bigint NOT NULL,
  phone_number text NOT NULL,
  relation text CHECK (relation = ANY (ARRAY['mother'::text, 'father'::text, 'child'::text, 'spouse'::text, 'other'::text])),
  created_at timestamp without time zone DEFAULT now(),
  CONSTRAINT numberphone_pkey PRIMARY KEY (phone_id),
  CONSTRAINT numberphone_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(user_id)
);
CREATE TABLE public.users (
  user_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  name text,
  email text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  role text CHECK (role = ANY (ARRAY['admin'::text, 'viewer'::text])),
  created_at timestamp without time zone DEFAULT now(),
  CONSTRAINT users_pkey PRIMARY KEY (user_id)
);