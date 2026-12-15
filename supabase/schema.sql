-- ============================================================================
-- AUDIRA QSH — Supabase PostgreSQL Schema (Auth, Subscriptions, Cloud Sync)
-- Idempotent: aman dijalankan berulang kali di Supabase SQL Editor.
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Tabel Profil Pengguna
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Tabel Status Langganan Free / QSH Pro
create table if not exists public.subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  tier text not null default 'free' check (tier in ('free', 'pro')),
  cycle text check (cycle in ('monthly', 'yearly', 'lifetime', 'trial')),
  started_at timestamptz,
  expires_at timestamptz,
  trial_used boolean not null default false,
  source text not null default 'supabase' check (source in ('local', 'supabase', 'google_play')),
  updated_at timestamptz not null default now()
);

-- 3. Tabel Riwayat Aktivasi / Transaksi
create table if not exists public.subscription_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  cycle text not null check (cycle in ('monthly', 'yearly', 'lifetime', 'trial')),
  method text not null check (method in ('qris', 'ewallet', 'google_play', 'voucher', 'trial')),
  amount_label text not null,
  status text not null default 'active' check (status in ('active', 'completed')),
  note text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_subscription_events_user_created
  on public.subscription_events (user_id, created_at desc);

-- 4. Tabel Kode Voucher & Riwayat Penukaran per User (anti-duplikasi penukaran)
create table if not exists public.vouchers (
  code text primary key,
  cycle text not null check (cycle in ('monthly', 'yearly', 'lifetime', 'trial')),
  amount_label text not null,
  note text not null,
  max_uses integer,
  used_count integer not null default 0,
  active boolean not null default true,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.voucher_redemptions (
  user_id uuid not null references auth.users(id) on delete cascade,
  code text not null references public.vouchers(code) on delete cascade,
  redeemed_at timestamptz not null default now(),
  primary key (user_id, code)
);

-- 5. Tabel Cloud Sync Snapshot (Backup terstruktur per user)
create table if not exists public.cloud_snapshots (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload_json jsonb not null,
  bookmarks_count integer not null default 0,
  iqro_count integer not null default 0,
  ibadah_days_count integer not null default 0,
  synced_at timestamptz not null default now()
);

-- ============================================================================
-- Row Level Security (RLS)
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.subscriptions enable row level security;
alter table public.subscription_events enable row level security;
alter table public.vouchers enable row level security;
alter table public.voucher_redemptions enable row level security;
alter table public.cloud_snapshots enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "subscriptions_select_own" on public.subscriptions;
create policy "subscriptions_select_own"
  on public.subscriptions for select
  using (auth.uid() = user_id);

drop policy if exists "subscription_events_select_own" on public.subscription_events;
create policy "subscription_events_select_own"
  on public.subscription_events for select
  using (auth.uid() = user_id);

drop policy if exists "voucher_redemptions_select_own" on public.voucher_redemptions;
create policy "voucher_redemptions_select_own"
  on public.voucher_redemptions for select
  using (auth.uid() = user_id);

drop policy if exists "cloud_snapshots_select_own" on public.cloud_snapshots;
create policy "cloud_snapshots_select_own"
  on public.cloud_snapshots for select
  using (auth.uid() = user_id);

drop policy if exists "cloud_snapshots_insert_own" on public.cloud_snapshots;
create policy "cloud_snapshots_insert_own"
  on public.cloud_snapshots for insert
  with check (auth.uid() = user_id);

drop policy if exists "cloud_snapshots_update_own" on public.cloud_snapshots;
create policy "cloud_snapshots_update_own"
  on public.cloud_snapshots for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================================
-- Trigger Otomatis: Buat Profil & Paket Gratis Saat User Baru Mendaftar
-- ============================================================================

create or replace function public.handle_new_qsh_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
begin
  v_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    split_part(coalesce(new.email, 'Sahabat QSH'), '@', 1)
  );

  insert into public.profiles (id, name, email)
  values (new.id, v_name, coalesce(new.email, ''))
  on conflict (id) do nothing;

  insert into public.subscriptions (user_id, tier, trial_used, source)
  values (new.id, 'free', false, 'supabase')
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_qsh on auth.users;
create trigger on_auth_user_created_qsh
  after insert on auth.users
  for each row execute function public.handle_new_qsh_user();

-- ============================================================================
-- RPC Functions (SECURITY DEFINER agar status Pro hanya berubah lewat logika server)
-- ============================================================================

create or replace function public.start_qsh_free_trial()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_now timestamptz := now();
  v_exp timestamptz := v_now + interval '7 days';
  v_trial_used boolean;
  v_sub public.subscriptions%rowtype;
  v_event public.subscription_events%rowtype;
begin
  if v_uid is null then
    raise exception 'Anda harus masuk terlebih dahulu.';
  end if;

  insert into public.subscriptions (user_id, tier, trial_used, source)
  values (v_uid, 'free', false, 'supabase')
  on conflict (user_id) do nothing;

  select trial_used into v_trial_used
  from public.subscriptions
  where user_id = v_uid
  for update;

  if coalesce(v_trial_used, false) then
    raise exception 'Uji coba gratis 7 hari sudah pernah digunakan di akun ini.';
  end if;

  update public.subscriptions
  set tier = 'pro',
      cycle = 'trial',
      started_at = v_now,
      expires_at = v_exp,
      trial_used = true,
      source = 'supabase',
      updated_at = v_now
  where user_id = v_uid
  returning * into v_sub;

  insert into public.subscription_events (user_id, cycle, method, amount_label, status, note)
  values (v_uid, 'trial', 'trial', 'Rp 0 (7 Hari)', 'active', 'Uji coba gratis QSH Pro 7 hari')
  returning * into v_event;

  return jsonb_build_object(
    'subscription', row_to_json(v_sub),
    'entry', row_to_json(v_event)
  );
end;
$$;

create or replace function public.redeem_qsh_voucher(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_code text := upper(trim(coalesce(p_code, '')));
  v_now timestamptz := now();
  v_exp timestamptz;
  v_voucher public.vouchers%rowtype;
  v_sub public.subscriptions%rowtype;
  v_event public.subscription_events%rowtype;
begin
  if v_uid is null then
    raise exception 'Anda harus masuk terlebih dahulu untuk menukarkan voucher.';
  end if;

  if v_code = '' then
    raise exception 'Kode voucher tidak boleh kosong.';
  end if;

  select * into v_voucher
  from public.vouchers
  where code = v_code
  for update;

  if not found or not v_voucher.active then
    raise exception 'Kode voucher tidak valid atau sudah tidak aktif.';
  end if;

  if v_voucher.expires_at is not null and v_voucher.expires_at <= v_now then
    raise exception 'Kode voucher sudah kedaluwarsa.';
  end if;

  if v_voucher.max_uses is not null and v_voucher.used_count >= v_voucher.max_uses then
    raise exception 'Kuota penggunaan kode voucher ini sudah habis.';
  end if;

  if exists (
    select 1 from public.voucher_redemptions
    where user_id = v_uid and code = v_code
  ) then
    raise exception 'Kode voucher ini sudah pernah digunakan di akun Anda.';
  end if;

  v_exp := case v_voucher.cycle
    when 'lifetime' then null
    when 'yearly' then v_now + interval '365 days'
    when 'monthly' then v_now + interval '30 days'
    else v_now + interval '7 days'
  end;

  insert into public.voucher_redemptions (user_id, code, redeemed_at)
  values (v_uid, v_code, v_now);

  update public.vouchers
  set used_count = used_count + 1
  where code = v_code;

  insert into public.subscriptions (user_id, tier, trial_used, source)
  values (v_uid, 'free', false, 'supabase')
  on conflict (user_id) do nothing;

  update public.subscriptions
  set tier = 'pro',
      cycle = v_voucher.cycle,
      started_at = v_now,
      expires_at = v_exp,
      trial_used = trial_used or (v_voucher.cycle = 'trial'),
      source = 'supabase',
      updated_at = v_now
  where user_id = v_uid
  returning * into v_sub;

  insert into public.subscription_events (user_id, cycle, method, amount_label, status, note)
  values (v_uid, v_voucher.cycle, 'voucher', v_voucher.amount_label, 'active', v_voucher.note)
  returning * into v_event;

  return jsonb_build_object(
    'subscription', row_to_json(v_sub),
    'entry', row_to_json(v_event)
  );
end;
$$;

-- RPC khusus webhook pembayaran terverifikasi (hanya boleh dipanggil server via service_role)
create or replace function public.apply_verified_subscription_payment(
  p_user_id uuid,
  p_cycle text,
  p_method text,
  p_amount_label text,
  p_note text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_now timestamptz := now();
  v_exp timestamptz;
  v_sub public.subscriptions%rowtype;
  v_event public.subscription_events%rowtype;
begin
  if p_user_id is null then
    raise exception 'User ID wajib diisi.';
  end if;

  if p_cycle not in ('monthly', 'yearly', 'lifetime') then
    raise exception 'Paket langganan tidak valid.';
  end if;

  if p_method not in ('qris', 'ewallet', 'google_play') then
    raise exception 'Metode pembayaran tidak valid.';
  end if;

  v_exp := case p_cycle
    when 'lifetime' then null
    when 'yearly' then v_now + interval '365 days'
    else v_now + interval '30 days'
  end;

  insert into public.subscriptions (user_id, tier, trial_used, source)
  values (p_user_id, 'free', false, 'supabase')
  on conflict (user_id) do nothing;

  update public.subscriptions
  set tier = 'pro',
      cycle = p_cycle,
      started_at = v_now,
      expires_at = v_exp,
      source = case when p_method = 'google_play' then 'google_play' else 'supabase' end,
      updated_at = v_now
  where user_id = p_user_id
  returning * into v_sub;

  insert into public.subscription_events (user_id, cycle, method, amount_label, status, note)
  values (
    p_user_id,
    p_cycle,
    p_method,
    coalesce(nullif(trim(p_amount_label), ''), 'QSH Pro'),
    'active',
    coalesce(nullif(trim(p_note), ''), 'Aktivasi QSH Pro Terverifikasi')
  )
  returning * into v_event;

  return jsonb_build_object(
    'subscription', row_to_json(v_sub),
    'entry', row_to_json(v_event)
  );
end;
$$;

-- RPC Penghapusan Data Akun Sendiri (Kepatuhan Google Play / App Store)
create or replace function public.delete_own_qsh_data()
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Anda harus masuk terlebih dahulu.';
  end if;

  delete from public.cloud_snapshots where user_id = v_uid;
  delete from public.subscription_events where user_id = v_uid;
  delete from public.voucher_redemptions where user_id = v_uid;
  delete from public.subscriptions where user_id = v_uid;
  delete from public.profiles where id = v_uid;

  return true;
end;
$$;

-- Catatan Produksi:
-- RPC staging/demo dikunci hanya untuk service_role (tidak dapat dipanggil langsung oleh klien).
create or replace function public.activate_qsh_subscription_demo(
  p_cycle text,
  p_method text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_now timestamptz := now();
  v_exp timestamptz;
  v_amount text;
  v_method_label text;
  v_sub public.subscriptions%rowtype;
  v_event public.subscription_events%rowtype;
begin
  if v_uid is null then
    raise exception 'Anda harus masuk terlebih dahulu.';
  end if;

  if p_cycle not in ('monthly', 'yearly', 'lifetime') then
    raise exception 'Paket langganan tidak valid.';
  end if;

  if p_method not in ('qris', 'ewallet', 'google_play') then
    raise exception 'Metode pembayaran tidak valid.';
  end if;

  v_exp := case p_cycle
    when 'lifetime' then null
    when 'yearly' then v_now + interval '365 days'
    else v_now + interval '30 days'
  end;

  v_amount := case p_cycle
    when 'lifetime' then 'Rp 179.000'
    when 'yearly' then 'Rp 99.000'
    else 'Rp 15.000'
  end;

  v_method_label := case p_method
    when 'google_play' then 'Google Play'
    when 'ewallet' then 'E-Wallet / VA'
    else 'QRIS'
  end;

  insert into public.subscriptions (user_id, tier, trial_used, source)
  values (v_uid, 'free', false, 'supabase')
  on conflict (user_id) do nothing;

  update public.subscriptions
  set tier = 'pro',
      cycle = p_cycle,
      started_at = v_now,
      expires_at = v_exp,
      source = case when p_method = 'google_play' then 'google_play' else 'supabase' end,
      updated_at = v_now
  where user_id = v_uid
  returning * into v_sub;

  insert into public.subscription_events (user_id, cycle, method, amount_label, status, note)
  values (
    v_uid,
    p_cycle,
    p_method,
    v_amount,
    'active',
    'Aktivasi QSH Pro via ' || v_method_label || ' (Staging RPC)'
  )
  returning * into v_event;

  return jsonb_build_object(
    'subscription', row_to_json(v_sub),
    'entry', row_to_json(v_event)
  );
end;
$$;

create or replace function public.downgrade_qsh_to_free()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_sub public.subscriptions%rowtype;
begin
  if v_uid is null then
    raise exception 'Anda harus masuk terlebih dahulu.';
  end if;

  update public.subscriptions
  set tier = 'free',
      cycle = null,
      started_at = null,
      expires_at = null,
      updated_at = now()
  where user_id = v_uid
  returning * into v_sub;

  return row_to_json(v_sub)::jsonb;
end;
$$;

-- Hak akses RPC produksi
grant execute on function public.start_qsh_free_trial() to authenticated;
grant execute on function public.redeem_qsh_voucher(text) to authenticated;
grant execute on function public.delete_own_qsh_data() to authenticated;

revoke execute on function public.apply_verified_subscription_payment(uuid, text, text, text, text) from public, anon, authenticated;
grant execute on function public.apply_verified_subscription_payment(uuid, text, text, text, text) to service_role;

revoke execute on function public.activate_qsh_subscription_demo(text, text) from public, anon, authenticated;
grant execute on function public.activate_qsh_subscription_demo(text, text) to service_role;

revoke execute on function public.downgrade_qsh_to_free() from public, anon, authenticated;
grant execute on function public.downgrade_qsh_to_free() to service_role;

-- Seed voucher bawaan: hanya BERKAH7 yang aktif secara default; promo lain dinonaktifkan
-- hingga admin mengaktifkannya secara eksplisit di Supabase Dashboard.
insert into public.vouchers (code, cycle, amount_label, note, max_uses, active)
values
  ('BERKAH7', 'trial', 'Voucher Uji Coba', 'Kode BERKAH7 · Uji coba Pro 7 hari', 1000, true),
  ('QSHPRO2026', 'yearly', 'Voucher Tahunan', 'Kode QSHPRO2026 · Aktif 365 hari', 100, false),
  ('AUDIRALIFETIME', 'lifetime', 'Voucher Lifetime', 'Kode AUDIRALIFETIME · Aktif selamanya', 25, false)
on conflict (code) do nothing;
