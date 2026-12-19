-- ============================================================================
-- Bottle Global Launch Migration 004:
--   1. Allow switching reactions & extended emoji reactions cleanly (set_bottle_reaction RPC)
--   2. Allow returning a caught bottle back into active drift (release_bottle_back RPC)
--   3. Automated Monday UTC Weekly Fest Rollover function + optional pg_cron schedule
-- ============================================================================

-- 1. Safely expand public.reaction_type enum if present
do $$
begin
  if exists (select 1 from pg_type where typname = 'reaction_type') then
    execute 'alter type public.reaction_type add value if not exists ''love''';
    execute 'alter type public.reaction_type add value if not exists ''laugh''';
    execute 'alter type public.reaction_type add value if not exists ''hug''';
    execute 'alter type public.reaction_type add value if not exists ''grateful''';
  end if;
end $$;

-- Ensure unique constraint on (bottle_id, user_id) for seamless reaction switching
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.reactions'::regclass
      and contype in ('u', 'p')
      and conname = 'reactions_bottle_user_unique'
  ) then
    begin
      alter table public.reactions
        add constraint reactions_bottle_user_unique unique (bottle_id, user_id);
    exception when others then
      raise notice 'Skipping reactions_bottle_user_unique: %', sqlerrm;
    end;
  end if;
end $$;

-- Allow authenticated users to update/delete their own reactions & delete own bottle_seen marks
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'reactions' and policyname = 'Users update own reactions'
  ) then
    create policy "Users update own reactions"
      on public.reactions for update
      to authenticated
      using (user_id = (select auth.uid()))
      with check (user_id = (select auth.uid()));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'reactions' and policyname = 'Users delete own reactions'
  ) then
    create policy "Users delete own reactions"
      on public.reactions for delete
      to authenticated
      using (user_id = (select auth.uid()));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'bottle_seen' and policyname = 'Users release seen bottle'
  ) then
    create policy "Users release seen bottle"
      on public.bottle_seen for delete
      to authenticated
      using (user_id = (select auth.uid()));
  end if;
end $$;

-- Switchable bottle reaction RPC (supports updating between emojis or clearing)
create or replace function public.set_bottle_reaction(
  p_bottle_id uuid,
  p_reaction text
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_existing text;
begin
  if v_uid is null then
    raise exception 'Please sign in to react to bottles.';
  end if;

  if p_reaction not in ('happy', 'sad', 'amazed', 'love', 'laugh', 'hug', 'grateful') then
    raise exception 'Unsupported reaction emoji.';
  end if;

  select type::text into v_existing
  from public.reactions
  where bottle_id = p_bottle_id
    and user_id = v_uid
  limit 1;

  if v_existing = p_reaction then
    delete from public.reactions
    where bottle_id = p_bottle_id and user_id = v_uid;
    return null;
  elsif v_existing is not null then
    execute 'update public.reactions set type = $1::public.reaction_type where bottle_id = $2 and user_id = $3'
      using p_reaction, p_bottle_id, v_uid;
    return p_reaction;
  else
    execute 'insert into public.reactions (bottle_id, user_id, type) values ($1, $2, $3::public.reaction_type)'
      using p_bottle_id, v_uid, p_reaction;
    return p_reaction;
  end if;
exception
  when datatype_mismatch or undefined_object then
    -- Fallback when reactions.type column is plain text rather than enum reaction_type
    if v_existing = p_reaction then
      delete from public.reactions where bottle_id = p_bottle_id and user_id = v_uid;
      return null;
    elsif v_existing is not null then
      update public.reactions set type = p_reaction where bottle_id = p_bottle_id and user_id = v_uid;
      return p_reaction;
    else
      insert into public.reactions (bottle_id, user_id, type) values (p_bottle_id, v_uid, p_reaction);
      return p_reaction;
    end if;
end;
$$;

revoke all on function public.set_bottle_reaction(uuid, text) from public, anon;
grant execute on function public.set_bottle_reaction(uuid, text) to authenticated;

-- 2. Return a caught bottle back into drifting circulation for the reader
create or replace function public.release_bottle_back(p_bottle_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Authentication required.';
  end if;

  delete from public.bottle_seen
  where bottle_id = p_bottle_id
    and user_id = v_uid;
end;
$$;

revoke all on function public.release_bottle_back(uuid) from public, anon;
grant execute on function public.release_bottle_back(uuid) to authenticated;

-- 3. Automated Monday UTC Weekly Fest Rollover for pg_cron
create or replace function public.cron_rollover_fest_week()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_curr public.fest_weeks;
  v_next_num integer;
begin
  select * into v_curr
  from public.fest_weeks
  where is_active = true
  order by week_number desc
  limit 1;

  if v_curr.id is null then
    return;
  end if;

  if v_curr.ends_at > now() then
    return;
  end if;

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
    'Week ' || v_next_num || ' — Bottle Indie Creative Fest',
    now(),
    now() + interval '7 days',
    true,
    v_curr.prize_pool_note,
    v_curr.prize_1st,
    v_curr.prize_2nd,
    v_curr.prize_3rd
  );
end;
$$;

revoke all on function public.cron_rollover_fest_week() from public, anon, authenticated;

-- Register Monday 00:05 UTC cron schedule safely if pg_cron extension is active
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.unschedule('bottle-weekly-fest-rollover')
    where exists (
      select 1 from cron.job where jobname = 'bottle-weekly-fest-rollover'
    );

    perform cron.schedule(
      'bottle-weekly-fest-rollover',
      '5 0 * * 1',
      'select public.cron_rollover_fest_week();'
    );
  end if;
exception when others then
  raise notice 'pg_cron schedule skipped (enable pg_cron extension to activate automatic Monday rollovers): %', sqlerrm;
end $$;
