'use client'

import { useEffect, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { supabase } from '../../lib/supabaseClient'
import NavBar from './NavBar'
import SiteFooter from './SiteFooter'
import HarborBackdrop from './HarborBackdrop'

type SubpageShellProps = {
  children: React.ReactNode
  maxWidth?: number
}

export default function SubpageShell({ children, maxWidth = 860 }: SubpageShellProps) {
  const [user, setUser] = useState<User | null>(null)
  const [modCheck, setModCheck] = useState<{ userId: string; isMod: boolean } | null>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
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

  const isModerator = !!user && modCheck?.userId === user.id && modCheck.isMod

  async function handleLogout() {
    await supabase.auth.signOut()
    setUser(null)
    setModCheck(null)
  }

  return (
    <div className="harbor-page">
      <HarborBackdrop />

      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', flex: 1 }}>
        <NavBar
          userEmail={user?.email ?? null}
          onLogout={user ? handleLogout : undefined}
          isModerator={isModerator}
        />

        <main style={{ maxWidth: `${maxWidth}px`, width: '100%', margin: '0 auto', padding: '32px 20px 56px', flex: 1 }}>
          {children}
        </main>

        <SiteFooter />
      </div>
    </div>
  )
}
