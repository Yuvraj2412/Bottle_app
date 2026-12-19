-- ============================================================================
-- Bottle Global Launch Migration 005:
--   1. Bottle Glass Style (bottle_tint), Wax Seal (wax_seal), Reader Relay Count (relay_count)
--   2. Time-Capsule / Tide Lock (available_at timestamptz)
--   3. RPCs: cast_custom_bottle, catch_ocean_bottle, updated get_available_bottle_count,
--      and upgraded release_bottle_back (increments relay_count on re-cast)
-- ============================================================================

alter table public.bottles
  add column if not exists bottle_tint text not null default 'emerald'
    check (bottle_tint in ('emerald', 'amber', 'cobalt', 'frost')),
  add column if not exists wax_seal text not null default 'compass'
    check (wax_seal in ('compass', 'anchor', 'crescent', 'wildflower')),
  add column if not exists available_at timestamptz not null default now(),
  add column if not exists relay_count integer not null default 0;

create index if not exists idx_bottles_available_at
  on public.bottles (status, region_type, available_at)
  where status = 'active';

-- Update available bottle count to honor Time-Capsule / Tide Lock release times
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
    and b.available_at <= now()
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

-- Cast a custom bottle with glass tint, wax seal & optional future tide lock
create or replace function public.cast_custom_bottle(
  p_content text,
  p_tag text,
  p_region_type text,
  p_region_value text,
  p_dm_enabled boolean default false,
  p_bottle_tint text default 'emerald',
  p_wax_seal text default 'compass',
  p_delay_hours integer default 0
)
returns public.bottles
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_verified boolean := false;
  v_clean_content text := trim(coalesce(p_content, ''));
  v_clean_region text := case when p_region_type = 'global' then 'global' else trim(coalesce(p_region_value, '')) end;
  v_delay integer := greatest(0, least(720, coalesce(p_delay_hours, 0)));
  v_tint text := case when p_bottle_tint in ('emerald', 'amber', 'cobalt', 'frost') then p_bottle_tint else 'emerald' end;
  v_seal text := case when p_wax_seal in ('compass', 'anchor', 'crescent', 'wildflower') then p_wax_seal else 'compass' end;
  v_created public.bottles;
begin
  if v_uid is null then
    raise exception 'Please sign in before writing a bottle.';
  end if;

  if length(v_clean_content) < 3 then
    raise exception 'Please write at least a few words before casting your bottle.';
  end if;

  if length(v_clean_content) > 1500 then
    raise exception 'Message is too long (maximum 1500 characters).';
  end if;

  if p_region_type <> 'global' and length(v_clean_region) < 2 then
    raise exception 'Please specify a valid region name.';
  end if;

  if p_region_type = 'locality' then
    select coalesce(age_verified, false) into v_verified
    from public.profiles
    where id = v_uid;

    if v_verified is not true then
      raise exception 'Please confirm you are 18+ to post in Local waters.';
    end if;
  end if;

  execute $q$
    insert into public.bottles (
      author_id,
      content,
      tag,
      region_type,
      region_value,
      dm_enabled,
      bottle_tint,
      wax_seal,
      available_at
    )
    values (
      $1,
      $2,
      $3::public.bottle_tag,
      $4::public.region_type,
      $5,
      $6,
      $7,
      $8,
      now() + make_interval(hours => $9)
    )
    returning *
  $q$
  into v_created
  using v_uid, v_clean_content, p_tag, p_region_type, v_clean_region, coalesce(p_dm_enabled, false), v_tint, v_seal, v_delay;

  return v_created;
end;
$$;

revoke all on function public.cast_custom_bottle(text, text, text, text, boolean, text, text, integer) from public, anon;
grant execute on function public.cast_custom_bottle(text, text, text, text, boolean, text, text, integer) to authenticated;

-- Catch a bottle honoring Time-Capsule locks & returning tint, seal & relay passport count
-- Uses SETOF public.bottles so empty regions return 0 rows instead of an all-NULL composite record.
drop function if exists public.catch_ocean_bottle(text, text, text);
create or replace function public.catch_ocean_bottle(
  p_region_type text,
  p_region_value text,
  p_tag text default null
)
returns setof public.bottles
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_verified boolean := false;
  v_bottle public.bottles;
begin
  if v_uid is null then
    raise exception 'Please sign in to catch bottles.';
  end if;

  if p_region_type = 'locality' then
    select coalesce(age_verified, false) into v_verified
    from public.profiles
    where id = v_uid;

    if v_verified is not true then
      raise exception '18+ age verification is required for Local bottles.';
    end if;
  end if;

  select b.* into v_bottle
  from public.bottles b
  where b.status = 'active'
    and b.available_at <= now()
    and b.region_type::text = p_region_type
    and lower(b.region_value) = lower(trim(coalesce(p_region_value, '')))
    and b.author_id <> v_uid
    and (p_tag is null or p_tag = '' or b.tag::text = p_tag)
    and not exists (
      select 1 from public.bottle_seen s
      where s.user_id = v_uid and s.bottle_id = b.id
    )
    and not exists (
      select 1 from public.blocked_users bl
      where bl.blocker_id = v_uid and bl.blocked_id = b.author_id
    )
  order by random()
  limit 1;

  if v_bottle.id is null then
    return;
  end if;

  insert into public.bottle_seen (user_id, bottle_id)
  values (v_uid, v_bottle.id)
  on conflict do nothing;

  return next v_bottle;
  return;
end;
$$;

revoke all on function public.catch_ocean_bottle(text, text, text) from public, anon;
grant execute on function public.catch_ocean_bottle(text, text, text) to authenticated;

-- Re-release a caught bottle back into drifting circulation & record an anonymous relay hop
create or replace function public.release_bottle_back(p_bottle_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_deleted integer := 0;
begin
  if v_uid is null then
    raise exception 'Authentication required.';
  end if;

  delete from public.bottle_seen
  where bottle_id = p_bottle_id
    and user_id = v_uid;

  get diagnostics v_deleted = row_count;

  if v_deleted > 0 then
    update public.bottles
    set relay_count = coalesce(relay_count, 0) + 1
    where id = p_bottle_id;
  end if;
end;
$$;

revoke all on function public.release_bottle_back(uuid) from public, anon;
grant execute on function public.release_bottle_back(uuid) to authenticated;
