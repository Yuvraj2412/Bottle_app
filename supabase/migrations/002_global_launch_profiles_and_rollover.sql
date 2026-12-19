-- ============================================================================
-- Bottle Global Launch Migration 002:
--   1. Backfill any auth.users missing a public.profiles row & safe self-insert RLS
--   2. Weekly Fest Winners Hall of Fame table (fest_weekly_winners)
--   3. Moderator weekly rollover & prize configuration RPCs
--   4. Harden SECURITY DEFINER trigger & RPC permissions per Security Advisors
-- ============================================================================

-- 1. Backfill any existing auth.users lacking a profiles row
-- (Note: auth.users already triggers public.handle_new_user() on insert)
do $$
begin
  insert into public.profiles (id, display_name)
  select
    u.id,
    coalesce(u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'name', u.raw_user_meta_data->>'display_name', 'Anonymous')
  from auth.users u
  left join public.profiles p on p.id = u.id
  where p.id is null
  on conflict (id) do nothing;
exception when others then
  raise notice 'profiles backfill skipped: %', sqlerrm;
end $$;

-- Allow authenticated users to create their own unprivileged profile row if missing
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'profiles' and policyname = 'Users insert own profile'
  ) then
    create policy "Users insert own profile"
      on public.profiles for insert
      to authenticated
      with check (
        id = (select auth.uid())
        and coalesce(is_moderator, false) = false
        and coalesce(is_banned, false) = false
      );
  end if;
end $$;

-- 2. Past Weekly Winners Hall of Fame (1st, 2nd, 3rd positions per category)
create table if not exists public.fest_weekly_winners (
  id uuid primary key default gen_random_uuid(),
  week_id uuid not null references public.fest_weeks(id) on delete cascade,
  week_number integer not null,
  week_title text not null,
  category text not null check (category in ('music', 'video')),
  rank_position integer not null check (rank_position between 1 and 3),
  submission_id uuid not null references public.fest_submissions(id) on delete cascade,
  artist_name text not null,
  title text not null,
  cover_url text not null default '',
  media_url text not null,
  media_source text not null check (media_source in ('upload', 'youtube', 'vimeo', 'direct_url')),
  vote_count integer not null default 0,
  prize_awarded text not null default '',
  created_at timestamptz not null default now(),
  constraint fest_weekly_winners_unique_slot unique (week_id, category, rank_position)
);

alter table public.fest_weekly_winners enable row level security;

drop policy if exists "Anyone can view fest weekly winners" on public.fest_weekly_winners;
create policy "Anyone can view fest weekly winners"
  on public.fest_weekly_winners for select
  using (true);

drop policy if exists "Moderators manage fest weekly winners" on public.fest_weekly_winners;
create policy "Moderators manage fest weekly winners"
  on public.fest_weekly_winners for all
  to authenticated
  using (public.is_fest_moderator())
  with check (public.is_fest_moderator());

-- 3. Moderator RPC: Update active week title & prize tiers as community grows
create or replace function public.update_active_fest_week_prizes(
  p_title text,
  p_prize_pool_note text,
  p_prize_1st text,
  p_prize_2nd text,
  p_prize_3rd text
)
returns public.fest_weeks
language plpgsql
security definer
set search_path = public
as $$
declare
  v_week public.fest_weeks;
begin
  if not public.is_fest_moderator() then
    raise exception 'Only moderators can configure fest prizes.';
  end if;

  update public.fest_weeks
  set
    title = coalesce(nullif(trim(p_title), ''), title),
    prize_pool_note = coalesce(nullif(trim(p_prize_pool_note), ''), prize_pool_note),
    prize_1st = coalesce(nullif(trim(p_prize_1st), ''), prize_1st),
    prize_2nd = coalesce(nullif(trim(p_prize_2nd), ''), prize_2nd),
    prize_3rd = coalesce(nullif(trim(p_prize_3rd), ''), prize_3rd)
  where is_active = true
  returning * into v_week;

  if v_week.id is null then
    raise exception 'No active fest week found.';
  end if;

  return v_week;
end;
$$;

revoke all on function public.update_active_fest_week_prizes(text, text, text, text, text) from public, anon;
grant execute on function public.update_active_fest_week_prizes(text, text, text, text, text) to authenticated;

-- 4. Moderator RPC: Archive current week Top 3 winners & roll over to next fest week
create or replace function public.close_and_start_next_fest_week(
  p_next_title text default null,
  p_prize_pool_note text default null,
  p_prize_1st text default null,
  p_prize_2nd text default null,
  p_prize_3rd text default null
)
returns public.fest_weeks
language plpgsql
security definer
set search_path = public
as $$
declare
  v_curr public.fest_weeks;
  v_next public.fest_weeks;
  v_next_num integer;
begin
  if not public.is_fest_moderator() then
    raise exception 'Only moderators can roll over a fest week.';
  end if;

  select * into v_curr
  from public.fest_weeks
  where is_active = true
  order by week_number desc
  limit 1;

  if v_curr.id is null then
    raise exception 'No active fest week to close.';
  end if;

  -- Snapshot Top 3 voted entries (vote_count > 0) per category into Hall of Fame
  insert into public.fest_weekly_winners (
    week_id,
    week_number,
    week_title,
    category,
    rank_position,
    submission_id,
    artist_name,
    title,
    cover_url,
    media_url,
    media_source,
    vote_count,
    prize_awarded
  )
  select
    v_curr.id,
    v_curr.week_number,
    v_curr.title,
    ranked.category,
    ranked.pos,
    ranked.id,
    ranked.artist_name,
    ranked.title,
    ranked.cover_url,
    ranked.media_url,
    ranked.media_source,
    ranked.votes::integer,
    case ranked.pos
      when 1 then v_curr.prize_1st
      when 2 then v_curr.prize_2nd
      else v_curr.prize_3rd
    end
  from (
    select
      s.id,
      s.category,
      s.artist_name,
      s.title,
      s.cover_url,
      s.media_url,
      s.media_source,
      count(v.id) as votes,
      row_number() over (
        partition by s.category
        order by count(v.id) desc, s.created_at asc
      ) as pos
    from public.fest_submissions s
    left join public.fest_votes v on v.submission_id = s.id
    where s.week_id = v_curr.id
      and s.status = 'approved'
    group by s.id
    having count(v.id) > 0
  ) ranked
  where ranked.pos <= 3
  on conflict (week_id, category, rank_position) do nothing;

  update public.fest_weeks
  set
    is_active = false,
    ends_at = least(ends_at, now())
  where id = v_curr.id;

  v_next_num := v_curr.week_number + 1;

  insert into public.fest_weeks (
    week_number,
    title,
    starts_at,
    ends_at,
    is_active,
    prize_pool_note,
    prize_1st,
    prize_2nd,
    prize_3rd
  )
  values (
    v_next_num,
    coalesce(nullif(trim(p_next_title), ''), 'Week ' || v_next_num || ' — Bottle Indie Creative Fest'),
    now(),
    now() + interval '7 days',
    true,
    coalesce(nullif(trim(p_prize_pool_note), ''), v_curr.prize_pool_note),
    coalesce(nullif(trim(p_prize_1st), ''), v_curr.prize_1st),
    coalesce(nullif(trim(p_prize_2nd), ''), v_curr.prize_2nd),
    coalesce(nullif(trim(p_prize_3rd), ''), v_curr.prize_3rd)
  )
  returning * into v_next;

  return v_next;
end;
$$;

revoke all on function public.close_and_start_next_fest_week(text, text, text, text, text) from public, anon;
grant execute on function public.close_and_start_next_fest_week(text, text, text, text, text) to authenticated;

-- 5. Restrict trigger & privileged helper functions from direct anon/RPC invocation
revoke execute on function public.enforce_dm_rules() from public, anon, authenticated;
revoke execute on function public.enforce_locality_restrictions() from public, anon, authenticated;
revoke execute on function public.enforce_post_cooldown() from public, anon, authenticated;
revoke execute on function public.enforce_report_rate_limit() from public, anon, authenticated;
revoke execute on function public.guard_fest_submission() from public, anon, authenticated;
revoke execute on function public.guard_fest_vote() from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.prevent_privilege_escalation() from public, anon, authenticated;
revoke execute on function public.cast_fest_vote(uuid) from public, anon;
revoke execute on function public.is_fest_moderator() from public, anon;
revoke execute on function public.is_moderator() from public, anon;
