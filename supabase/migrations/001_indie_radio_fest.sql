-- ============================================================================
-- Bottle Radio & Weekly Indie Fest (Music + Short Film) Migration
-- Run this once in your Supabase Dashboard -> SQL Editor.
-- Enforces:
--   1. Free indie entry + original-work pledge (no production-house deals)
--   2. Max 10 approved artists per category ('music', 'video') per week
--   3. Moderator approval before submissions enter Radio / Weekly Billboard
--   4. Strictly 1 vote per category per week per logged-in user (no self-voting)
--   5. Public rankings based purely on community votes (not views/plays)
-- ============================================================================

-- 1. Weekly Fest Periods & Prize Configuration
create table if not exists public.fest_weeks (
  id uuid primary key default gen_random_uuid(),
  week_number integer not null unique check (week_number > 0),
  title text not null check (char_length(trim(title)) between 1 and 120),
  starts_at timestamptz not null default now(),
  ends_at timestamptz not null default (now() + interval '7 days'),
  is_active boolean not null default true,
  prize_pool_note text not null default '100% Free Creative Indie Fest — Prize money tiers unlock for 1st, 2nd & 3rd as the community grows!',
  prize_1st text not null default 'Featured Winner + Prize Pool (Growing)',
  prize_2nd text not null default 'Runner-Up Spotlight + Prize Pool (Growing)',
  prize_3rd text not null default '3rd Place Spotlight + Prize Pool (Growing)',
  created_at timestamptz not null default now()
);

-- Ensure at most one active fest week at a time
create unique index if not exists fest_weeks_single_active_idx
  on public.fest_weeks (is_active)
  where is_active = true;

-- 2. Artist Submissions (Music for Radio + Billboard, Video for Short Film Billboard)
create table if not exists public.fest_submissions (
  id uuid primary key default gen_random_uuid(),
  week_id uuid not null references public.fest_weeks(id) on delete cascade,
  artist_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  category text not null check (category in ('music', 'video')),
  artist_name text not null check (char_length(trim(artist_name)) between 1 and 80),
  title text not null check (char_length(trim(title)) between 1 and 120),
  description text not null default '' check (char_length(description) <= 600),
  media_source text not null check (media_source in ('upload', 'youtube', 'vimeo', 'direct_url')),
  media_url text not null check (char_length(trim(media_url)) > 0),
  cover_url text not null default '',
  indie_pledge boolean not null check (indie_pledge = true),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  review_note text not null default '',
  created_at timestamptz not null default now(),
  -- Anti-cheating: one artist can only hold one slot per category per week
  constraint fest_submissions_one_per_artist_week unique (week_id, category, artist_id),
  -- Every music track featured on Radio must have cover art
  constraint fest_submissions_music_requires_cover check (
    category <> 'music' or char_length(trim(cover_url)) > 0
  )
);

create index if not exists fest_submissions_week_cat_status_idx
  on public.fest_submissions (week_id, category, status, created_at);

-- 3. Community Votes (1 single vote per category per week per logged-in user)
create table if not exists public.fest_votes (
  id uuid primary key default gen_random_uuid(),
  week_id uuid not null references public.fest_weeks(id) on delete cascade,
  category text not null check (category in ('music', 'video')),
  submission_id uuid not null references public.fest_submissions(id) on delete cascade,
  voter_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  -- Strictly 1 vote per category per week per voter
  constraint fest_votes_one_per_category_week unique (week_id, category, voter_id)
);

create index if not exists fest_votes_submission_idx
  on public.fest_votes (submission_id);

-- 4. Triggers: Slot Cap, Review Integrity & Anti-Cheat Voting Rules
create or replace function public.is_fest_moderator()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and coalesce(p.is_moderator, false) = true
  );
$$;

create or replace function public.guard_fest_submission()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  approved_count integer;
  week_open boolean;
begin
  select w.is_active into week_open
  from public.fest_weeks w
  where w.id = new.week_id;

  if week_open is distinct from true then
    raise exception 'This fest week is not open for submissions.';
  end if;

  -- Non-moderators can never self-approve or tamper with review fields
  if tg_op = 'INSERT' and new.status <> 'pending' and not public.is_fest_moderator() then
    raise exception 'New submissions must start in pending review.';
  end if;

  if tg_op = 'UPDATE' and not public.is_fest_moderator() then
    if new.status is distinct from old.status
       or new.reviewed_by is distinct from old.reviewed_by
       or new.reviewed_at is distinct from old.reviewed_at then
      raise exception 'Only moderators can review fest submissions.';
    end if;
  end if;

  -- Enforce strict 10 indie artist limit per category per week when approving
  if new.status = 'approved' and (tg_op = 'INSERT' or old.status is distinct from 'approved') then
    select count(*) into approved_count
    from public.fest_submissions s
    where s.week_id = new.week_id
      and s.category = new.category
      and s.status = 'approved'
      and s.id <> new.id;

    if approved_count >= 10 then
      raise exception 'All 10 % slots for this week are already filled.', new.category;
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_guard_fest_submission on public.fest_submissions;
create trigger trg_guard_fest_submission
  before insert or update on public.fest_submissions
  for each row execute function public.guard_fest_submission();

create or replace function public.guard_fest_vote()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  sub_rec record;
  week_open boolean;
begin
  select s.id, s.week_id, s.category, s.artist_id, s.status
  into sub_rec
  from public.fest_submissions s
  where s.id = new.submission_id;

  if sub_rec is null then
    raise exception 'Submission not found.';
  end if;

  if sub_rec.status <> 'approved' then
    raise exception 'You can only vote on approved fest entries.';
  end if;

  if sub_rec.artist_id = new.voter_id then
    raise exception 'Artists cannot vote for their own entry.';
  end if;

  select w.is_active into week_open
  from public.fest_weeks w
  where w.id = sub_rec.week_id;

  if week_open is distinct from true then
    raise exception 'Voting for this fest week is closed.';
  end if;

  -- Force week_id and category to match the target submission
  new.week_id := sub_rec.week_id;
  new.category := sub_rec.category;

  return new;
end;
$$;

drop trigger if exists trg_guard_fest_vote on public.fest_votes;
create trigger trg_guard_fest_vote
  before insert or update on public.fest_votes
  for each row execute function public.guard_fest_vote();

-- 5. Privacy-Safe Leaderboard & Slot Count RPCs (no voter IDs exposed)
create or replace function public.get_fest_leaderboard(p_week_id uuid)
returns table (
  submission_id uuid,
  category text,
  vote_count bigint,
  rank_position integer
)
language sql
stable
security definer
set search_path = public
as $$
  select
    s.id as submission_id,
    s.category,
    count(v.id)::bigint as vote_count,
    (rank() over (
      partition by s.category
      order by count(v.id) desc, s.created_at asc
    ))::integer as rank_position
  from public.fest_submissions s
  left join public.fest_votes v on v.submission_id = s.id
  where s.week_id = p_week_id
    and s.status = 'approved'
  group by s.id, s.category, s.created_at;
$$;

grant execute on function public.get_fest_leaderboard(uuid) to anon, authenticated;

-- Atomic single-vote-per-category-per-week helper (safe against stale UI & invalid votes)
create or replace function public.cast_fest_vote(p_submission_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_voter uuid := auth.uid();
  v_sub record;
  v_week_open boolean;
  v_existing_sub uuid;
begin
  if v_voter is null then
    raise exception 'Please log in at /login first to vote.';
  end if;

  select s.id, s.week_id, s.category, s.artist_id, s.status
  into v_sub
  from public.fest_submissions s
  where s.id = p_submission_id;

  if v_sub is null then
    raise exception 'Submission not found.';
  end if;

  if v_sub.status <> 'approved' then
    raise exception 'You can only vote on approved fest entries.';
  end if;

  if v_sub.artist_id = v_voter then
    raise exception 'Artists cannot vote for their own entry.';
  end if;

  select w.is_active into v_week_open
  from public.fest_weeks w
  where w.id = v_sub.week_id;

  if v_week_open is distinct from true then
    raise exception 'Voting for this fest week is closed.';
  end if;

  select submission_id into v_existing_sub
  from public.fest_votes
  where week_id = v_sub.week_id
    and category = v_sub.category
    and voter_id = v_voter;

  if v_existing_sub = p_submission_id then
    delete from public.fest_votes
    where week_id = v_sub.week_id
      and category = v_sub.category
      and voter_id = v_voter;
    return 'removed';
  end if;

  insert into public.fest_votes (week_id, category, submission_id, voter_id)
  values (v_sub.week_id, v_sub.category, p_submission_id, v_voter)
  on conflict (week_id, category, voter_id)
  do update set
    submission_id = excluded.submission_id,
    created_at = now();

  return 'voted';
end;
$$;

grant execute on function public.cast_fest_vote(uuid) to authenticated;

-- 6. Row-Level Security
alter table public.fest_weeks enable row level security;
alter table public.fest_submissions enable row level security;
alter table public.fest_votes enable row level security;

-- fest_weeks policies
drop policy if exists "Anyone can view fest weeks" on public.fest_weeks;
create policy "Anyone can view fest weeks"
  on public.fest_weeks for select
  using (true);

drop policy if exists "Moderators manage fest weeks" on public.fest_weeks;
create policy "Moderators manage fest weeks"
  on public.fest_weeks for all
  using (public.is_fest_moderator())
  with check (public.is_fest_moderator());

-- fest_submissions policies
drop policy if exists "Public reads approved submissions; artists & mods read own/all" on public.fest_submissions;
create policy "Public reads approved submissions; artists & mods read own/all"
  on public.fest_submissions for select
  using (
    status = 'approved'
    or artist_id = auth.uid()
    or public.is_fest_moderator()
  );

drop policy if exists "Authenticated artists submit pending entries" on public.fest_submissions;
create policy "Authenticated artists submit pending entries"
  on public.fest_submissions for insert
  to authenticated
  with check (
    artist_id = auth.uid()
    and status = 'pending'
    and indie_pledge = true
  );

drop policy if exists "Artists delete pending entries; moderators update/review" on public.fest_submissions;
create policy "Artists delete pending entries; moderators update/review"
  on public.fest_submissions for delete
  to authenticated
  using (
    (artist_id = auth.uid() and status = 'pending')
    or public.is_fest_moderator()
  );

drop policy if exists "Moderators update fest submissions" on public.fest_submissions;
create policy "Moderators update fest submissions"
  on public.fest_submissions for update
  to authenticated
  using (public.is_fest_moderator())
  with check (public.is_fest_moderator());

-- fest_votes policies (users can only inspect and manage their own votes)
drop policy if exists "Users read own votes" on public.fest_votes;
create policy "Users read own votes"
  on public.fest_votes for select
  to authenticated
  using (voter_id = auth.uid());

drop policy if exists "Users cast own vote" on public.fest_votes;
create policy "Users cast own vote"
  on public.fest_votes for insert
  to authenticated
  with check (voter_id = auth.uid());

drop policy if exists "Users withdraw own vote" on public.fest_votes;
create policy "Users withdraw own vote"
  on public.fest_votes for delete
  to authenticated
  using (voter_id = auth.uid());

-- 7. Supabase Storage Bucket for Direct Audio, Cover Art & Short Film Uploads
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'fest-media',
  'fest-media',
  true,
  52428800,
  array[
    'audio/mpeg',
    'audio/mp3',
    'audio/wav',
    'audio/x-wav',
    'audio/ogg',
    'audio/mp4',
    'audio/aac',
    'audio/flac',
    'audio/webm',
    'video/mp4',
    'video/webm',
    'video/quicktime',
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp'
  ]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public read fest media" on storage.objects;
create policy "Public read fest media"
  on storage.objects for select
  using (bucket_id = 'fest-media');

drop policy if exists "Artists upload own fest media" on storage.objects;
create policy "Artists upload own fest media"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'fest-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Artists delete own fest media" on storage.objects;
create policy "Artists delete own fest media"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'fest-media'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_fest_moderator()
    )
  );

-- 8. Seed Initial Fest Week
insert into public.fest_weeks (
  week_number,
  title,
  starts_at,
  ends_at,
  is_active
)
values (
  1,
  'Week 1 — Bottle Indie Creative Fest',
  now(),
  now() + interval '7 days',
  true
)
on conflict (week_number) do nothing;
