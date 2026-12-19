'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import type { User } from '@supabase/supabase-js'
import { supabase, getSupabaseErrorMessage } from '../lib/supabaseClient'
import { fetchAvailableBottleCount } from '../lib/bottleCountApi'
import IslandScene from './components/IslandScene'
import GoogleSignInButton from './components/GoogleSignInButton'
import SiteFooter from './components/SiteFooter'
import BottleLogo from './components/BottleLogo'
import HarborBackdrop from './components/HarborBackdrop'

type Bottle = {
  id: string
  author_id?: string
  content: string
  tag: string
  region_type: string
  region_value: string
  dm_enabled: boolean
  created_at: string
  bottle_tint?: string
  wax_seal?: string
  relay_count?: number
}

function isValidBottleRecord(raw: unknown): raw is Bottle {
  if (!raw || typeof raw !== 'object') return false
  const rec = raw as { id?: unknown; content?: unknown }
  return typeof rec.id === 'string' && rec.id.length > 0 && typeof rec.content === 'string'
}

export default function HomePage() {
  const [user, setUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [landingAuthError, setLandingAuthError] = useState('')

  // region picker
  const [regionType, setRegionType] = useState('global')
  const [regionValue, setRegionValue] = useState('global')
  const [tagFilter, setTagFilter] = useState('')

  // real-time server bottle availability in selected region
  const [availableBottleCount, setAvailableBottleCount] = useState(0)
  const [bottleCountLoading, setBottleCountLoading] = useState(false)

  // catching
  const [currentBottle, setCurrentBottle] = useState<Bottle | null>(null)
  const [catchMessage, setCatchMessage] = useState('')
  const [catchLoading, setCatchLoading] = useState(false)

  // reacting / dm
  const [reaction, setReaction] = useState<string | null>(null)
  const [dmMessage, setDmMessage] = useState('')
  const [dmStatus, setDmStatus] = useState('')

  // block / report
  const [reportReason, setReportReason] = useState('')
  const [reportStatus, setReportStatus] = useState('')
  const [blockStatus, setBlockStatus] = useState('')

  // posting
  const [postContent, setPostContent] = useState('')
  const [postTag, setPostTag] = useState('story')
  const [postRegionType, setPostRegionType] = useState('global')
  const [postRegionValue, setPostRegionValue] = useState('global')
  const [postDmEnabled, setPostDmEnabled] = useState(false)
  const [postBottleTint, setPostBottleTint] = useState('emerald')
  const [postWaxSeal, setPostWaxSeal] = useState('compass')
  const [postDelayHours, setPostDelayHours] = useState(0)
  const [postStatus, setPostStatus] = useState('')
  const [postLoading, setPostLoading] = useState(false)

  // age verification (required for the locality tier specifically)
  const [needsAgeVerification, setNeedsAgeVerification] = useState(false)
  const [ageVerifyStatus, setAgeVerifyStatus] = useState('')

  // moderator check (for nav link)
  const [modCheck, setModCheck] = useState<{ userId: string; isMod: boolean } | null>(null)
  const isModerator = !!user && modCheck?.userId === user.id && modCheck.isMod

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
      setAuthReady(true)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      setAuthReady(true)
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!user) return
    let active = true
    supabase
      .from('profiles')
      .select('is_moderator')
      .eq('id', user.id)
      .single()
      .then(({ data }) => {
        if (active) setModCheck({ userId: user.id, isMod: !!data?.is_moderator })
      })
    return () => {
      active = false
    }
  }, [user])

  const refreshBottleCount = useCallback(async () => {
    if (!user) {
      setAvailableBottleCount(0)
      return
    }
    setBottleCountLoading(true)
    const count = await fetchAvailableBottleCount({
      userId: user.id,
      regionType,
      regionValue,
      tagFilter,
    })
    setAvailableBottleCount(count)
    setBottleCountLoading(false)
  }, [regionType, regionValue, tagFilter, user])

  useEffect(() => {
    if (!user) return
    const timer = window.setTimeout(() => {
      void refreshBottleCount()
    }, 220)
    return () => window.clearTimeout(timer)
  }, [refreshBottleCount, user])

  async function handleLogout() {
    await supabase.auth.signOut()
    setUser(null)
    setModCheck(null)
  }

  async function handleVerifyAge() {
    if (!user) return
    setAgeVerifyStatus('Confirming...')
    const { error } = await supabase
      .from('profiles')
      .upsert({ id: user.id, age_verified: true }, { onConflict: 'id' })

    if (error) {
      setAgeVerifyStatus(error.message || 'Could not verify — try again.')
    } else {
      setAgeVerifyStatus('Confirmed! Try again now.')
      setNeedsAgeVerification(false)
      void refreshBottleCount()
    }
  }

  async function handleCatch() {
    if (regionType !== 'global' && !regionValue.trim()) {
      setCatchMessage(`Please enter a ${regionType} name before casting your line.`)
      return
    }

    setCatchLoading(true)
    setCatchMessage('')
    setCurrentBottle(null)
    setReaction(null)
    setDmMessage('')
    setDmStatus('')
    setReportReason('')
    setReportStatus('')
    setBlockStatus('')

    const targetRegionVal = regionType === 'global' ? 'global' : regionValue.trim()

    // Try migration 005 catch_ocean_bottle RPC first (returns glass tint, wax seal, relay passport & honors time-capsules)
    const rpcRes = await supabase.rpc('catch_ocean_bottle', {
      p_region_type: regionType,
      p_region_value: targetRegionVal,
      p_tag: tagFilter || null,
    })

    if (!rpcRes.error) {
      const candidate = Array.isArray(rpcRes.data) ? rpcRes.data[0] : rpcRes.data
      if (!isValidBottleRecord(candidate)) {
        setCatchMessage('No bottles drifting here yet — try another region or cast one.')
      } else {
        setCurrentBottle(candidate)
        void refreshBottleCount()
      }
      setCatchLoading(false)
      return
    }

    if (
      rpcRes.error.code !== 'PGRST202' &&
      !rpcRes.error.message?.toLowerCase().includes('catch_ocean_bottle')
    ) {
      const msg = rpcRes.error.message || 'Something went wrong catching a bottle.'
      setCatchMessage(msg)
      if (msg.toLowerCase().includes('18+')) setNeedsAgeVerification(true)
      setCatchLoading(false)
      return
    }

    const { data, error } = await supabase.functions.invoke('catch-bottle', {
      body: {
        region_type: regionType,
        region_value: targetRegionVal,
        ...(tagFilter ? { tag: tagFilter } : {}),
      },
    })

    if (error) {
      const msg = await getSupabaseErrorMessage(error, 'Something went wrong catching a bottle.')
      setCatchMessage(msg)
      if (msg.toLowerCase().includes('18+')) setNeedsAgeVerification(true)
    } else if (data?.error) {
      setCatchMessage(data.error)
      if (data.requires_age_verification) setNeedsAgeVerification(true)
    } else if (!isValidBottleRecord(data?.bottle)) {
      setCatchMessage(data?.message || 'No bottles drifting here yet — try another region or cast one.')
    } else {
      setCurrentBottle(data.bottle)
      void refreshBottleCount()
    }

    setCatchLoading(false)
  }

  async function handleReact(type: string) {
    if (!currentBottle || !user) return
    setCatchMessage('')

    // Prefer switchable RPC from migration 004
    const rpcRes = await supabase.rpc('set_bottle_reaction', {
      p_bottle_id: currentBottle.id,
      p_reaction: type,
    })

    if (!rpcRes.error) {
      setReaction((rpcRes.data as string | null) ?? null)
      return
    }

    // Fallback when migration 004 RPC is not yet created
    if (reaction === type) {
      const del = await supabase
        .from('reactions')
        .delete()
        .eq('bottle_id', currentBottle.id)
        .eq('user_id', user.id)
      if (!del.error) {
        setReaction(null)
        return
      }
    }

    const upsertRes = await supabase
      .from('reactions')
      .upsert(
        { bottle_id: currentBottle.id, user_id: user.id, type },
        { onConflict: 'bottle_id,user_id' }
      )

    if (!upsertRes.error) {
      setReaction(type)
      return
    }

    if (upsertRes.error.message?.toLowerCase().includes('enum') || upsertRes.error.code === '22P02') {
      setCatchMessage('Run migration 004 in Supabase SQL Editor to enable extended reaction emojis.')
      return
    }

    const { data, error } = await supabase.functions.invoke('react-to-bottle', {
      body: { bottle_id: currentBottle.id, reaction_type: type },
    })
    if (error) {
      setCatchMessage(await getSupabaseErrorMessage(error, 'Could not save reaction.'))
    } else if (data?.error) {
      setCatchMessage(data.error)
    } else {
      setReaction(type)
    }
  }

  async function handleSendDm() {
    if (!currentBottle) return
    if (!dmMessage.trim()) {
      setDmStatus('Write a reply before sending.')
      return
    }
    setDmStatus('Sending...')
    const { data, error } = await supabase.functions.invoke('send-dm', {
      body: { bottle_id: currentBottle.id, message: dmMessage },
    })
    if (error) {
      setDmStatus(await getSupabaseErrorMessage(error, 'Could not send.'))
    } else if (data?.error) {
      setDmStatus(data.error)
    } else {
      setDmStatus('Sent!')
      setDmMessage('')
    }
  }

  async function handleReport() {
    if (!currentBottle) return
    if (!user) {
      setReportStatus('Please log in first to submit a report.')
      return
    }
    setReportStatus('Sending...')

    const { error } = await supabase.from('reports').insert({
      target_type: 'bottle',
      target_id: currentBottle.id,
      reporter_id: user.id,
      reason: reportReason.trim() || null,
    })

    if (error) {
      setReportStatus(error.message || 'Could not submit report.')
    } else {
      setReportStatus('Reported. A moderator will take a look.')
      setReportReason('')
    }
  }

  async function handleBlock() {
    if (!currentBottle) return
    if (!user) {
      setBlockStatus('Please log in first.')
      return
    }
    setBlockStatus('Blocking...')

    const { data, error } = await supabase.functions.invoke('block-bottle-author', {
      body: { bottle_id: currentBottle.id },
    })

    if (error) {
      setBlockStatus(await getSupabaseErrorMessage(error, 'Could not block this person.'))
    } else if (data?.error) {
      setBlockStatus(data.error)
    } else {
      setBlockStatus('Blocked. You will not see their bottles anymore.')
      setCurrentBottle(null)
    }
  }

  async function handlePost() {
    if (postRegionType !== 'global' && !postRegionValue.trim()) {
      setPostStatus(`Please enter a ${postRegionType} name before throwing.`)
      return
    }

    setPostLoading(true)
    setPostStatus('')

    const targetRegionVal = postRegionType === 'global' ? 'global' : postRegionValue.trim()

    // Prefer migration 005 cast_custom_bottle RPC (persists bottle glass tint, wax seal & Time-Capsule release schedule)
    const rpcRes = await supabase.rpc('cast_custom_bottle', {
      p_content: postContent,
      p_tag: postTag,
      p_region_type: postRegionType,
      p_region_value: targetRegionVal,
      p_dm_enabled: postDmEnabled,
      p_bottle_tint: postBottleTint,
      p_wax_seal: postWaxSeal,
      p_delay_hours: postDelayHours,
    })

    if (!rpcRes.error && rpcRes.data && typeof (rpcRes.data as { id?: unknown }).id === 'string') {
      setPostStatus(
        postDelayHours > 0
          ? 'Time-capsule locked! It will surface at your selected tide.'
          : 'Bottle sent out to sea!'
      )
      setPostContent('')
      setPostDelayHours(0)
      void refreshBottleCount()
      setPostLoading(false)
      return
    }

    if (
      rpcRes.error &&
      rpcRes.error.code !== 'PGRST202' &&
      !rpcRes.error.message?.toLowerCase().includes('cast_custom_bottle')
    ) {
      const msg = rpcRes.error.message || 'Something went wrong.'
      setPostStatus(msg)
      if (msg.toLowerCase().includes('18+')) setNeedsAgeVerification(true)
      setPostLoading(false)
      return
    }

    const { data, error } = await supabase.functions.invoke('post-bottle', {
      body: {
        content: postContent,
        tag: postTag,
        region_type: postRegionType,
        region_value: targetRegionVal,
        dm_enabled: postDmEnabled,
      },
    })

    if (error) {
      const msg = await getSupabaseErrorMessage(error, 'Something went wrong.')
      setPostStatus(msg)
      if (msg.toLowerCase().includes('18+')) setNeedsAgeVerification(true)
    } else if (data?.error) {
      setPostStatus(data.error)
      if (data.requires_age_verification) setNeedsAgeVerification(true)
    } else {
      setPostStatus('Bottle sent out to sea!')
      setPostContent('')
      void refreshBottleCount()
    }

    setPostLoading(false)
  }

  async function handleTossBack() {
    if (currentBottle && user) {
      const rpcRes = await supabase.rpc('release_bottle_back', {
        p_bottle_id: currentBottle.id,
      })
      if (rpcRes.error) {
        await supabase
          .from('bottle_seen')
          .delete()
          .eq('bottle_id', currentBottle.id)
          .eq('user_id', user.id)
      }
    }
    handleReset()
  }

  function handleReset() {
    setCurrentBottle(null)
    setCatchMessage('')
    setReaction(null)
    setDmMessage('')
    setDmStatus('')
    setReportReason('')
    setReportStatus('')
    setBlockStatus('')
    void refreshBottleCount()
  }

  // ── Checking auth session ──
  if (!authReady) {
    return (
      <div
        style={{
          minHeight: '100dvh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(180deg, #0D1924 0%, #152838 55%, #102B2E 100%)',
          color: '#F6EFE4',
          gap: '10px',
        }}
      >
        <span style={{ fontFamily: 'var(--font-heading), Georgia, serif', fontSize: '1.6rem', fontWeight: 700 }}>
          Bottle
        </span>
        <span style={{ fontSize: '0.84rem', opacity: 0.72 }}>Tuning the tide…</span>
      </div>
    )
  }

  // ── Gated Landing Page until logged in with Google or Email ──
  if (!user) {
    return (
      <div
        className="harbor-page"
        style={{
          alignItems: 'center',
          justifyContent: 'space-between',
          textAlign: 'center',
          padding: '84px 24px 28px',
        }}
      >
        <HarborBackdrop />

        <div style={{ position: 'relative', zIndex: 1, margin: 'auto 0', width: '100%', maxWidth: '450px' }}>
          <div
            className="parchment-sheet animate-fade-up"
            style={{
              width: '100%',
              padding: '38px 30px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '18px' }}>
              <BottleLogo variant="dark" size="lg" showTagline />
            </div>
            <p
              style={{
                color: '#594738',
                fontSize: '0.94rem',
                margin: '0 0 26px',
                lineHeight: 1.55,
              }}
            >
              Catch a story drifting across open waters, cast your own words into the current, and
              listen to 100% free Indie Radio.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <GoogleSignInButton nextPath="/" onError={setLandingAuthError} />

              <Link
                href="/login"
                className="btn btn-primary"
                style={{ textDecoration: 'none', fontSize: '0.92rem', padding: '12px 20px' }}
              >
                Sign in or Sign up with Email →
              </Link>
            </div>

            {landingAuthError && (
              <p style={{ margin: '14px 0 0', fontSize: '0.82rem', color: '#B55440', fontWeight: 700 }}>
                {landingAuthError}
              </p>
            )}

            <div style={{ marginTop: '20px', paddingTop: '14px', borderTop: '1px solid #DFD0BD' }}>
              <Link
                href="/radio"
                style={{
                  textDecoration: 'none',
                  color: '#1D4F4B',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                }}
              >
                Explore Bottle Radio &amp; Top 10 Weekly Indie Fest →
              </Link>
            </div>
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 1, marginTop: '24px' }}>
          <SiteFooter compact />
        </div>
      </div>
    )
  }

  // ── Main app — Island Scene ──
  return (
    <IslandScene
      onCatch={handleCatch}
      currentBottle={currentBottle}
      catchMessage={catchMessage}
      catchLoading={catchLoading}
      availableBottleCount={availableBottleCount}
      bottleCountLoading={bottleCountLoading}
      regionType={regionType}
      setRegionType={setRegionType}
      regionValue={regionValue}
      setRegionValue={setRegionValue}
      tagFilter={tagFilter}
      setTagFilter={setTagFilter}
      reaction={reaction}
      onReact={handleReact}
      dmMessage={dmMessage}
      setDmMessage={setDmMessage}
      onSendDm={handleSendDm}
      dmStatus={dmStatus}
      onBlock={handleBlock}
      blockStatus={blockStatus}
      reportReason={reportReason}
      setReportReason={setReportReason}
      onReport={handleReport}
      reportStatus={reportStatus}
      postContent={postContent}
      setPostContent={setPostContent}
      postTag={postTag}
      setPostTag={setPostTag}
      postRegionType={postRegionType}
      setPostRegionType={setPostRegionType}
      postRegionValue={postRegionValue}
      setPostRegionValue={setPostRegionValue}
      postDmEnabled={postDmEnabled}
      setPostDmEnabled={setPostDmEnabled}
      postBottleTint={postBottleTint}
      setPostBottleTint={setPostBottleTint}
      postWaxSeal={postWaxSeal}
      setPostWaxSeal={setPostWaxSeal}
      postDelayHours={postDelayHours}
      setPostDelayHours={setPostDelayHours}
      onPost={handlePost}
      postLoading={postLoading}
      postStatus={postStatus}
      needsAgeVerification={needsAgeVerification}
      onVerifyAge={handleVerifyAge}
      ageVerifyStatus={ageVerifyStatus}
      onTossBack={handleTossBack}
      onReset={handleReset}
      onClearCatchMessage={() => setCatchMessage('')}
      onClearPostStatus={() => setPostStatus('')}
      isModerator={isModerator}
      onLogout={handleLogout}
    />
  )


}