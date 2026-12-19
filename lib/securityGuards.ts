const DISPOSABLE_DOMAINS = new Set([
  '10minutemail.com',
  '10minutemail.net',
  '20minutemail.com',
  'dispostable.com',
  'emailondeck.com',
  'fakeinbox.com',
  'getairmail.com',
  'getnada.com',
  'guerrillamail.com',
  'guerrillamailblock.com',
  'harakirimail.com',
  'inboxbear.com',
  'maildrop.cc',
  'mailinator.com',
  'mailnesia.com',
  'mintemail.com',
  'moakt.com',
  'mohmal.com',
  'mytemp.email',
  'nada.email',
  'sharklasers.com',
  'spam4.me',
  'temp-mail.org',
  'temp-mail.io',
  'tempail.com',
  'tempmail.com',
  'tempmailo.com',
  'throwawaymail.com',
  'trashmail.com',
  'yopmail.com',
  'yopmail.fr',
  'yopmail.net',
])

export function validateEmailAddress(rawEmail: string): { ok: boolean; error?: string } {
  const normalized = rawEmail.trim().toLowerCase()
  const atIndex = normalized.lastIndexOf('@')
  if (atIndex <= 0 || atIndex === normalized.length - 1) {
    return { ok: false, error: 'Please enter a valid email address.' }
  }

  const domain = normalized.slice(atIndex + 1)
  if (!domain.includes('.')) {
    return { ok: false, error: 'Email domain appears incomplete.' }
  }

  if (DISPOSABLE_DOMAINS.has(domain)) {
    return {
      ok: false,
      error: 'Disposable or temporary email domains are not allowed to prevent spam and vote abuse.',
    }
  }

  return { ok: true }
}

const CONTACT_COOLDOWN_KEY = 'bottle_last_contact_ms'
const CONTACT_COOLDOWN_MS = 30_000

export function checkContactRateLimit(): { ok: boolean; waitSeconds?: number } {
  if (typeof window === 'undefined') return { ok: true }
  try {
    const raw = window.localStorage.getItem(CONTACT_COOLDOWN_KEY)
    const lastMs = raw ? Number(raw) : 0
    if (Number.isFinite(lastMs) && lastMs > 0) {
      const elapsed = Date.now() - lastMs
      if (elapsed < CONTACT_COOLDOWN_MS) {
        return { ok: false, waitSeconds: Math.ceil((CONTACT_COOLDOWN_MS - elapsed) / 1000) }
      }
    }
  } catch {
    // Ignore storage access restriction
  }
  return { ok: true }
}

export function markContactSent(): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(CONTACT_COOLDOWN_KEY, String(Date.now()))
  } catch {
    // Ignore storage access restriction
  }
}
