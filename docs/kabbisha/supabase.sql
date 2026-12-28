-- كبّسها! Kabbisha — الصق هذا كاملاً في Supabase: SQL Editor ثم Run
create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  username text unique not null check (char_length(username) between 3 and 20),
  email text not null,
  country text not null default 'OTHER',
  points int not null default 0 check (points >= 0),
  best_cps numeric not null default 0 check (best_cps between 0 and 12),
  day date not null default current_date,
  created_at timestamptz not null default now()
);
create table if not exists public.scores (
  id uuid primary key default gen_random_uuid(),
  username text not null,
  country text not null default 'OTHER',
  taps int not null check (taps between 0 and 300),
  duration_ms int not null check (duration_ms between 1000 and 60000),
  cps numeric generated always as (taps * 1000.0 / duration_ms) stored,
  suspect boolean not null default false,
  day date not null default current_date,
  created_at timestamptz not null default now(),
  -- تحقق خادمي بسيط: سرعة غير بشرية تُرفض
  check (taps * 1000.0 / duration_ms <= 12)
);
create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  creator text not null, opponent text,
  wager int not null check (wager > 0),
  creator_score int, opponent_score int,
  status text not null default 'open',
  created_at timestamptz not null default now()
);
alter table public.players enable row level security;
alter table public.scores enable row level security;
alter table public.challenges enable row level security;
-- قراءة عامة للتصنيف، إدخال عام، ولا تعديل/حذف من المتصفح
create policy "read players" on public.players for select using (true);
create policy "join players" on public.players for insert with check (true);
create policy "read scores" on public.scores for select using (suspect = false);
create policy "submit scores" on public.scores for insert with check (true);
create policy "read challenges" on public.challenges for select using (true);
create policy "create challenges" on public.challenges for insert with check (true);
create policy "answer challenges" on public.challenges for update using (status = 'open');
-- ملاحظة أمان: للحماية الكاملة من الغش لاحقاً، انقل احتساب النقاط إلى Edge Function
-- تتحقق من سلسلة أزمنة الكبسات، ولا تثق برقم يرسله المتصفح وحده.
