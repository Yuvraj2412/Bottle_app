-- ============================================================================
-- Bottle Global Launch Migration 003:
--   1. Allow unlimited indie fest submissions & radio playback; Billboard shows Top 10
--   2. Server-side get_available_bottle_count RPC for real floating bottles on /
--   3. Contact & support messages table (public insert, moderator review)
-- ============================================================================

-- 1. Remove the 10-submission cap in guard_fest_submission so all indie artists can enter
-- (Leaderboard & Billboard UI highlight Top 10 by community votes; all approved tracks play on Radio)
create or replace function public.guard_fest_submission()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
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

  return new;
end;
$$;

revoke execute on function public.guard_fest_submission() from public, anon, authenticated;

-- 2. Server-side count of uncaught active bottles in selected region/tag for the home ocean
create or replace function public.get_available_bottle_count(
  p_region_type text,
  p_region_value text,
  p_tag text default null
)
returns integer
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_verified boolean := false;
  v_total integer := 0;
begin
  if v_uid is null then
    return 0;
  end if;

  if p_region_type = 'locality' then
    select coalesce(age_verified, false) into v_verified
    from public.profiles
    where id = v_uid;

    if v_verified is not true then
      return 0;
    end if;
  end if;

  select count(*)::integer into v_total
  from public.bottles b
  where b.status = 'active'
    and b.region_type::text = p_region_type
    and lower(b.region_value) = lower(trim(p_region_value))
    and b.author_id <> v_uid
    and (p_tag is null or p_tag = '' or b.tag::text = p_tag)
    and not exists (
      select 1 from public.bottle_seen s
      where s.user_id = v_uid and s.bottle_id = b.id
    )
    and not exists (
      select 1 from public.blocked_users bl
      where bl.blocker_id = v_uid and bl.blocked_id = b.author_id
    );

  return coalesce(v_total, 0);
end;
$$;

revoke all on function public.get_available_bottle_count(text, text, text) from public, anon;
grant execute on function public.get_available_bottle_count(text, text, text) to authenticated;

-- 3. Contact & Support Submissions Table
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  name text not null check (char_length(trim(name)) between 1 and 80),
  email text not null check (char_length(trim(email)) between 3 and 160),
  topic text not null default 'general' check (topic in ('general', 'fest', 'safety', 'donation', 'press')),
  message text not null check (char_length(trim(message)) between 5 and 2000),
  status text not null default 'new' check (status in ('new', 'reviewed', 'resolved')),
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

drop policy if exists "Anyone can submit contact messages" on public.contact_messages;
create policy "Anyone can submit contact messages"
  on public.contact_messages for insert
  to anon, authenticated
  with check (
    user_id is null or user_id = (select auth.uid())
  );

drop policy if exists "Moderators read contact messages" on public.contact_messages;
create policy "Moderators read contact messages"
  on public.contact_messages for select
  to authenticated
  using (public.is_fest_moderator());

drop policy if exists "Moderators update contact messages" on public.contact_messages;
create policy "Moderators update contact messages"
  on public.contact_messages for update
  to authenticated
  using (public.is_fest_moderator())
  with check (public.is_fest_moderator());
