-- =====================================================================
--  SKEMA DATABASE PORTOFOLIO + PANEL ADMIN + ANALITIK PENGUNJUNG
--  Jalankan SELURUH file ini 1x di: Supabase Dashboard → SQL Editor → New query → Run
--  Aman dijalankan ulang (idempotent).
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- 1. ADMIN (pemilik porto). Hanya user yang terdaftar di tabel ini yang
--    boleh mengedit konten & melihat data pengunjung.
-- ---------------------------------------------------------------------
create table if not exists public.admins (
    user_id    uuid primary key references auth.users(id) on delete cascade,
    email      text,
    created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$
    select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------------------------------------------------------------------
-- 2. KONTEN PORTOFOLIO (1 baris JSON berisi seluruh isi website)
-- ---------------------------------------------------------------------
create table if not exists public.site_content (
    id         int primary key default 1 check (id = 1),
    data       jsonb not null default '{}'::jsonb,
    updated_at timestamptz not null default now(),
    updated_by uuid
);

-- Riwayat versi (otomatis tersimpan setiap kali konten di-publish)
create table if not exists public.content_history (
    id       bigint generated always as identity primary key,
    data     jsonb not null,
    saved_at timestamptz not null default now(),
    saved_by uuid
);

create or replace function public.save_content_history()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
    if tg_op = 'UPDATE' and old.data is distinct from new.data then
        insert into public.content_history (data, saved_by) values (old.data, old.updated_by);
    end if;
    return new;
end $$;

drop trigger if exists trg_site_content_history on public.site_content;
create trigger trg_site_content_history
    before update on public.site_content
    for each row execute function public.save_content_history();

-- ---------------------------------------------------------------------
-- 3. ANALITIK: SESI KUNJUNGAN, EVENT AKTIVITAS, PESAN KONTAK
-- ---------------------------------------------------------------------
create table if not exists public.sessions (
    id              uuid primary key,
    visitor_id      uuid not null,
    started_at      timestamptz not null default now(),
    last_active_at  timestamptz not null default now(),
    duration_sec    int not null default 0,
    max_scroll      int not null default 0,
    is_returning    boolean not null default false,
    landing_path    text,
    referrer        text,
    referrer_domain text,
    utm_source      text,
    utm_medium      text,
    utm_campaign    text,
    country         text,
    country_code    text,
    region          text,
    city            text,
    timezone        text,
    language        text,
    device          text,
    browser         text,
    os              text,
    screen          text,
    user_agent      text
);
create index if not exists sessions_started_at_idx on public.sessions (started_at desc);
create index if not exists sessions_visitor_idx    on public.sessions (visitor_id);
create index if not exists sessions_active_idx     on public.sessions (last_active_at desc);

create table if not exists public.events (
    id         bigint generated always as identity primary key,
    session_id uuid references public.sessions(id) on delete cascade,
    visitor_id uuid,
    type       text not null,
    label      text,
    data       jsonb not null default '{}'::jsonb,
    created_at timestamptz not null default now()
);
create index if not exists events_created_at_idx on public.events (created_at desc);
create index if not exists events_session_idx    on public.events (session_id);
create index if not exists events_type_idx       on public.events (type);

create table if not exists public.messages (
    id         bigint generated always as identity primary key,
    session_id uuid references public.sessions(id) on delete set null,
    visitor_id uuid,
    name       text not null,
    email      text not null,
    message    text not null,
    is_read    boolean not null default false,
    created_at timestamptz not null default now()
);
create index if not exists messages_created_at_idx on public.messages (created_at desc);

-- ---------------------------------------------------------------------
-- 4. ROW LEVEL SECURITY
--    Pengunjung (anon) TIDAK bisa membaca data analitik apa pun.
--    Pengunjung hanya bisa: membaca konten porto + memanggil fungsi tracking.
-- ---------------------------------------------------------------------
alter table public.admins          enable row level security;
alter table public.site_content    enable row level security;
alter table public.content_history enable row level security;
alter table public.sessions        enable row level security;
alter table public.events          enable row level security;
alter table public.messages        enable row level security;

drop policy if exists "admins read self"       on public.admins;
create policy "admins read self" on public.admins for select to authenticated using (user_id = auth.uid());

drop policy if exists "content public read"    on public.site_content;
create policy "content public read" on public.site_content for select to anon, authenticated using (true);
drop policy if exists "content admin insert"   on public.site_content;
create policy "content admin insert" on public.site_content for insert to authenticated with check (public.is_admin());
drop policy if exists "content admin update"   on public.site_content;
create policy "content admin update" on public.site_content for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "history admin all"      on public.content_history;
create policy "history admin all" on public.content_history for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "sessions admin all"     on public.sessions;
create policy "sessions admin all" on public.sessions for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "events admin all"       on public.events;
create policy "events admin all" on public.events for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "messages admin all"     on public.messages;
create policy "messages admin all" on public.messages for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Hak akses tabel (tetap disaring oleh Row Level Security di atas)
grant usage on schema public to anon, authenticated;
grant select on public.site_content to anon, authenticated;
grant select on public.admins to authenticated;
grant select, insert, update, delete on public.site_content, public.content_history, public.sessions, public.events, public.messages to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- ---------------------------------------------------------------------
-- 5. FUNGSI TRACKING (dipanggil dari web publik oleh pengunjung anonim)
--    security definer = berjalan dengan hak penuh, tapi HANYA melakukan
--    insert/update terbatas yang sudah divalidasi di bawah ini.
-- ---------------------------------------------------------------------
create or replace function public.track_session_start(p jsonb)
returns void
language plpgsql security definer
set search_path = public
as $$
declare
    v_sid uuid;
    v_vid uuid;
begin
    begin
        v_sid := (p->>'session_id')::uuid;
        v_vid := (p->>'visitor_id')::uuid;
    exception when others then
        return;
    end;
    if v_sid is null or v_vid is null then return; end if;

    -- Anti-flood: maksimal 30 sesi baru per visitor_id per jam
    if not exists (select 1 from public.sessions where id = v_sid) and (
        select count(*) from public.sessions
         where visitor_id = v_vid and started_at > now() - interval '1 hour'
    ) >= 30 then
        return;
    end if;

    insert into public.sessions (
        id, visitor_id, is_returning, landing_path, referrer, referrer_domain,
        utm_source, utm_medium, utm_campaign, country, country_code, region, city,
        timezone, language, device, browser, os, screen, user_agent
    ) values (
        v_sid, v_vid,
        exists (select 1 from public.sessions s where s.visitor_id = v_vid),
        left(p->>'landing_path', 500), left(p->>'referrer', 1000), left(p->>'referrer_domain', 200),
        left(p->>'utm_source', 100), left(p->>'utm_medium', 100), left(p->>'utm_campaign', 100),
        left(p->>'country', 100), left(p->>'country_code', 5), left(p->>'region', 100), left(p->>'city', 100),
        left(p->>'timezone', 100), left(p->>'language', 30), left(p->>'device', 30),
        left(p->>'browser', 50), left(p->>'os', 50), left(p->>'screen', 30), left(p->>'user_agent', 500)
    )
    on conflict (id) do update set last_active_at = now();
end $$;

create or replace function public.track_heartbeat(p_session uuid, p_duration int, p_scroll int)
returns void
language plpgsql security definer
set search_path = public
as $$
begin
    update public.sessions
       set last_active_at = now(),
           duration_sec   = greatest(duration_sec, least(coalesce(p_duration, 0), 86400)),
           max_scroll     = greatest(max_scroll, least(coalesce(p_scroll, 0), 100))
     where id = p_session
       and started_at > now() - interval '1 day';
end $$;

create or replace function public.track_event(p_session uuid, p_visitor uuid, p_type text, p_label text, p_data jsonb)
returns void
language plpgsql security definer
set search_path = public
as $$
begin
    if p_session is null or p_type is null then return; end if;
    if not exists (select 1 from public.sessions where id = p_session and started_at > now() - interval '1 day') then
        return;
    end if;
    -- Batas anti-spam: maksimal 1000 event per sesi
    if (select count(*) from public.events where session_id = p_session) >= 1000 then
        return;
    end if;
    insert into public.events (session_id, visitor_id, type, label, data)
    values (
        p_session, p_visitor, left(p_type, 50), left(p_label, 300),
        case when p_data is null or length(p_data::text) > 4000 then '{}'::jsonb else p_data end
    );
    update public.sessions set last_active_at = now() where id = p_session;
end $$;

create or replace function public.submit_message(p_session uuid, p_visitor uuid, p_name text, p_email text, p_message text)
returns boolean
language plpgsql security definer
set search_path = public
as $$
begin
    if coalesce(trim(p_name), '') = '' or coalesce(trim(p_email), '') = '' or coalesce(trim(p_message), '') = '' then
        return false;
    end if;
    -- Anti-spam: maksimal 5 pesan per pengunjung per jam
    if p_visitor is not null and (
        select count(*) from public.messages
         where visitor_id = p_visitor and created_at > now() - interval '1 hour'
    ) >= 5 then
        return false;
    end if;

    insert into public.messages (session_id, visitor_id, name, email, message)
    values (
        case when exists (select 1 from public.sessions where id = p_session) then p_session else null end,
        p_visitor, left(trim(p_name), 120), left(trim(p_email), 200), left(trim(p_message), 5000)
    );
    return true;
end $$;

grant execute on function public.track_session_start(jsonb)                     to anon, authenticated;
grant execute on function public.track_heartbeat(uuid, int, int)                 to anon, authenticated;
grant execute on function public.track_event(uuid, uuid, text, text, jsonb)      to anon, authenticated;
grant execute on function public.submit_message(uuid, uuid, text, text, text)    to anon, authenticated;

-- ---------------------------------------------------------------------
-- 6. REALTIME (untuk feed "Aktivitas Live" di panel admin)
-- ---------------------------------------------------------------------
do $$
begin
    begin alter publication supabase_realtime add table public.events;   exception when others then null; end;
    begin alter publication supabase_realtime add table public.sessions; exception when others then null; end;
    begin alter publication supabase_realtime add table public.messages; exception when others then null; end;
end $$;

-- ---------------------------------------------------------------------
-- 7. STORAGE: bucket publik untuk foto profil, CV, & gambar proyek
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('portfolio-assets', 'portfolio-assets', true)
on conflict (id) do update set public = true;

drop policy if exists "porto assets admin insert" on storage.objects;
create policy "porto assets admin insert" on storage.objects for insert to authenticated
    with check (bucket_id = 'portfolio-assets' and public.is_admin());

drop policy if exists "porto assets admin update" on storage.objects;
create policy "porto assets admin update" on storage.objects for update to authenticated
    using (bucket_id = 'portfolio-assets' and public.is_admin());

drop policy if exists "porto assets admin delete" on storage.objects;
create policy "porto assets admin delete" on storage.objects for delete to authenticated
    using (bucket_id = 'portfolio-assets' and public.is_admin());

drop policy if exists "porto assets admin select" on storage.objects;
create policy "porto assets admin select" on storage.objects for select to authenticated
    using (bucket_id = 'portfolio-assets' and public.is_admin());

-- =====================================================================
-- 8. ⭐ LANGKAH TERAKHIR: JADIKAN AKUN ANDA SEBAGAI ADMIN
--    a) Buat akun dulu di: Authentication → Users → Add user → Create new user
--       (isi email + password, centang "Auto Confirm User").
--    b) Ganti email di bawah lalu jalankan 2 baris ini:
-- =====================================================================
-- insert into public.admins (user_id, email)
-- select id, email from auth.users where email = 'email-anda@gmail.com'
-- on conflict (user_id) do nothing;

