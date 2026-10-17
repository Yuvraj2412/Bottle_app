import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

const isConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl.startsWith('http') &&
  !supabaseUrl.includes('placeholder')
)

// In-memory fallback database for AI Studio preview environment
const initialBottles = [
  {
    id: 'bottle-1',
    author_id: 'sailor-99',
    content: "The sea has a way of washing away yesterday's worries. If you're reading this, take a deep breath. You're doing better than you think.",
    tag: 'story',
    region_type: 'global',
    region_value: 'global',
    dm_enabled: true,
    created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
    reactions: { '❤️': 7, '🌊': 12, '✨': 5 },
  },
  {
    id: 'bottle-2',
    author_id: 'poet-42',
    content: 'Tides retreat, yet return once more,\nCarrying secrets to every shore.\nA bottle adrift in the turquoise foam,\nReminding us nowhere is far from home.',
    tag: 'poem',
    region_type: 'global',
    region_value: 'global',
    dm_enabled: true,
    created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
    reactions: { '✨': 18, '❤️': 9 },
  },
  {
    id: 'bottle-3',
    author_id: 'jester-7',
    content: 'Why do seagulls fly over the ocean?\nBecause if they flew over the bay, they’d be bagels! 🥯',
    tag: 'joke',
    region_type: 'global',
    region_value: 'global',
    dm_enabled: false,
    created_at: new Date(Date.now() - 3600000 * 48).toISOString(),
    reactions: { '😄': 31, '❤️': 6 },
  },
  {
    id: 'bottle-4',
    author_id: 'whisperer-1',
    content: "I told everyone I wanted to move to the coast for the job, but the truth is I just needed to hear the waves when I fall asleep at night.",
    tag: 'confession',
    region_type: 'global',
    region_value: 'global',
    dm_enabled: true,
    created_at: new Date(Date.now() - 3600000 * 12).toISOString(),
    reactions: { '❤️': 24, '🌊': 14 },
  },
  {
    id: 'bottle-5',
    author_id: 'stargazer-3',
    content: 'Wherever this bottle lands: look up tonight. Even through city lights, the same stars are looking right back down at us.',
    tag: 'other',
    region_type: 'global',
    region_value: 'global',
    dm_enabled: true,
    created_at: new Date(Date.now() - 3600000 * 8).toISOString(),
    reactions: { '✨': 15, '❤️': 11 },
  },
]

function makeUser(email = 'wanderer@sea.bottle') {
  return {
    id: 'demo-user-ocean',
    email,
    app_metadata: {},
    user_metadata: {},
    aud: 'authenticated',
    role: 'authenticated',
    created_at: new Date().toISOString(),
  }
}

function createMockSupabase() {
  const store = {
    user: makeUser(),
    bottles: [...initialBottles],
    myBottles: [
      {
        id: 'my-bottle-1',
        content: "Cast my first dream onto the tide. May it find someone who needs a warm smile today.",
        tag: 'story',
        region_type: 'global',
        region_value: 'global',
        dm_enabled: true,
        status: 'active',
        created_at: new Date(Date.now() - 3600000 * 3).toISOString(),
        reactions: { '❤️': 4, '🌊': 8 },
      },
    ],
    dms: [
      {
        id: 'dm-1',
        bottle_id: 'bottle-1',
        sender_id: 'sailor-99',
        recipient_id: 'demo-user-ocean',
        body: 'Thank you for finding my bottle! Hope the ocean breeze brings you peace.',
        created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
        bottles: { tag: 'story', region_type: 'global', region_value: 'global' },
      },
    ],
    reports: [
      {
        id: 'report-1',
        target_type: 'bottle',
        target_id: 'sample-report-bottle',
        reporter_id: 'user-reporter',
        reason: 'Sample flagged item for moderation testing',
        status: 'pending',
        created_at: new Date().toISOString(),
        bottle_preview: {
          id: 'sample-report-bottle',
          content: 'Test content submitted for moderation review.',
          tag: 'other',
          author_id: 'flagged-user-2',
          status: 'active',
        },
      },
    ],
    blockedUsers: new Set(),
    listeners: new Set(),
  }

  // Load persisted demo user if in browser localStorage
  if (typeof window !== 'undefined') {
    try {
      const savedUser = localStorage.getItem('bottle_mock_user')
      if (savedUser) {
        store.user = JSON.parse(savedUser)
      }
    } catch {}
  }

  const notifyAuthChange = (event, session) => {
    store.listeners.forEach((fn) => {
      try {
        fn(event, session)
      } catch {}
    })
  }

  return {
    auth: {
      getSession: async () => {
        const session = store.user
          ? { user: store.user, access_token: 'mock-token' }
          : null
        return { data: { session }, error: null }
      },
      onAuthStateChange: (callback) => {
        store.listeners.add(callback)
        // Trigger initial callback
        setTimeout(() => {
          const session = store.user
            ? { user: store.user, access_token: 'mock-token' }
            : null
          callback('INITIAL_SESSION', session)
        }, 0)
        return {
          data: {
            subscription: {
              unsubscribe: () => {
                store.listeners.delete(callback)
              },
            },
          },
        }
      },
      signInWithPassword: async ({ email }) => {
        store.user = makeUser(email || 'wanderer@sea.bottle')
        if (typeof window !== 'undefined') {
          try {
            localStorage.setItem('bottle_mock_user', JSON.stringify(store.user))
          } catch {}
        }
        const session = { user: store.user, access_token: 'mock-token' }
        notifyAuthChange('SIGNED_IN', session)
        return { data: { user: store.user, session }, error: null }
      },
      signUp: async ({ email }) => {
        store.user = makeUser(email || 'wanderer@sea.bottle')
        if (typeof window !== 'undefined') {
          try {
            localStorage.setItem('bottle_mock_user', JSON.stringify(store.user))
          } catch {}
        }
        const session = { user: store.user, access_token: 'mock-token' }
        notifyAuthChange('SIGNED_IN', session)
        return { data: { user: store.user, session }, error: null }
      },
      signOut: async () => {
        store.user = null
        if (typeof window !== 'undefined') {
          try {
            localStorage.removeItem('bottle_mock_user')
          } catch {}
        }
        notifyAuthChange('SIGNED_OUT', null)
        return { error: null }
      },
    },

    from: (table) => ({
      select: () => ({
        eq: () => ({
          single: async () => ({
            data: { is_moderator: true, age_verified: true },
            error: null,
          }),
        }),
      }),
      update: () => ({
        eq: async () => ({ data: null, error: null }),
      }),
      insert: async (row) => {
        if (table === 'reports') {
          store.reports.push({
            id: `report-${Date.now()}`,
            ...row,
            status: 'pending',
            created_at: new Date().toISOString(),
            bottle_preview: null,
          })
        } else if (table === 'blocked_users') {
          if (row.blocked_id) store.blockedUsers.add(row.blocked_id)
        }
        return { data: null, error: null }
      },
    }),

    functions: {
      invoke: async (functionName, options = {}) => {
        const body = options.body || {}
        const [fnBase, queryStr] = functionName.split('?')
        const queryParams = new URLSearchParams(queryStr || '')

        if (fnBase === 'catch-bottle') {
          const eligible = store.bottles.filter(
            (b) => !store.blockedUsers.has(b.author_id) && (!body.tag || b.tag === body.tag)
          )
          const pool = eligible.length > 0 ? eligible : store.bottles
          const randomBottle = pool[Math.floor(Math.random() * pool.length)]
          return { data: { bottle: randomBottle }, error: null }
        }

        if (fnBase === 'post-bottle') {
          const newBottle = {
            id: `bottle-${Date.now()}`,
            author_id: store.user?.id || 'demo-user-ocean',
            content: body.content,
            tag: body.tag || 'story',
            region_type: body.region_type || 'global',
            region_value: body.region_value || 'global',
            dm_enabled: Boolean(body.dm_enabled),
            status: 'active',
            created_at: new Date().toISOString(),
            reactions: {},
          }
          store.bottles.unshift(newBottle)
          store.myBottles.unshift(newBottle)
          return {
            data: {
              message: 'Your bottle is floating away into the sea...',
              bottle: newBottle,
            },
            error: null,
          }
        }

        if (fnBase === 'react-to-bottle') {
          const bottle = store.bottles.find((b) => b.id === body.bottle_id)
          if (bottle) {
            bottle.reactions = bottle.reactions || {}
            bottle.reactions[body.reaction_type] = (bottle.reactions[body.reaction_type] || 0) + 1
          }
          return { data: { success: true }, error: null }
        }

        if (fnBase === 'send-dm') {
          store.dms.push({
            id: `dm-${Date.now()}`,
            bottle_id: body.bottle_id,
            sender_id: store.user?.id || 'demo-user-ocean',
            recipient_id: 'bottle-author',
            body: body.message,
            created_at: new Date().toISOString(),
          })
          return { data: { success: true }, error: null }
        }

        if (fnBase === 'list-dms') {
          const box = queryParams.get('box') || 'received'
          const filtered = store.dms.filter((m) =>
            box === 'received'
              ? m.recipient_id === (store.user?.id || 'demo-user-ocean')
              : m.sender_id === (store.user?.id || 'demo-user-ocean')
          )
          return { data: { messages: filtered }, error: null }
        }

        if (fnBase === 'list-my-bottles') {
          return { data: { bottles: store.myBottles }, error: null }
        }

        if (fnBase === 'list-reports') {
          return { data: { reports: store.reports }, error: null }
        }

        if (fnBase === 'resolve-report') {
          store.reports = store.reports.filter((r) => r.id !== body.report_id)
          return { data: { success: true }, error: null }
        }

        return { data: {}, error: null }
      },
    },
  }
}

let clientInstance

if (isConfigured) {
  try {
    clientInstance = createClient(supabaseUrl, supabaseAnonKey)
  } catch (err) {
    console.warn('[AI Studio] Supabase client init failed, using mock client:', err)
    clientInstance = createMockSupabase()
  }
} else {
  clientInstance = createMockSupabase()
}

export const supabase = clientInstance