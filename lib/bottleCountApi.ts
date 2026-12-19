import { supabase } from './supabaseClient'

export async function fetchAvailableBottleCount(params: {
  userId: string
  regionType: string
  regionValue: string
  tagFilter: string
}): Promise<number> {
  const normalizedValue =
    params.regionType === 'global' ? 'global' : params.regionValue.trim()

  if (!normalizedValue) return 0

  // Prefer Migration 003 server RPC if available
  const rpcRes = await supabase.rpc('get_available_bottle_count', {
    p_region_type: params.regionType,
    p_region_value: normalizedValue,
    p_tag: params.tagFilter || null,
  })

  if (!rpcRes.error && typeof rpcRes.data === 'number') {
    return rpcRes.data
  }

  // Fallback for live DB before Migration 003 RPC is applied: respect locality, seen, blocked, own
  if (params.regionType === 'locality') {
    const { data: profile } = await supabase
      .from('profiles')
      .select('age_verified')
      .eq('id', params.userId)
      .single()
    if (!profile?.age_verified) return 0
  }

  const [{ data: seenRows }, { data: blockedRows }] = await Promise.all([
    supabase.from('bottle_seen').select('bottle_id').eq('user_id', params.userId),
    supabase.from('blocked_users').select('blocked_id').eq('blocker_id', params.userId),
  ])

  const seenSet = new Set((seenRows ?? []).map((r: { bottle_id: string }) => r.bottle_id))
  const blockedSet = new Set((blockedRows ?? []).map((r: { blocked_id: string }) => r.blocked_id))

  let query = supabase
    .from('bottles')
    .select('id, author_id')
    .eq('status', 'active')
    .eq('region_type', params.regionType)
    .ilike('region_value', normalizedValue)
    .neq('author_id', params.userId)
    .limit(60)

  if (params.tagFilter) {
    query = query.eq('tag', params.tagFilter)
  }

  const { data: bottles, error } = await query
  if (error || !bottles) return 0

  return (bottles as Array<{ id: string; author_id: string }>).filter(
    (b) => !seenSet.has(b.id) && !blockedSet.has(b.author_id)
  ).length
}
