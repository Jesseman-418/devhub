interface RateLimitEntry {
  tokens: number[]
}

const store = new Map<string, RateLimitEntry>()

setInterval(() => {
  const now = Date.now()
  store.forEach((entry, key) => {
    entry.tokens = entry.tokens.filter((t) => now - t < 60000)
    if (entry.tokens.length === 0) store.delete(key)
  })
}, 60000)

export interface RateLimitResult {
  allowed: boolean
  limit: number
  remaining: number
  resetMs: number
}

export function checkRateLimit(key: string, limit: number): RateLimitResult {
  const now = Date.now()
  const windowMs = 60000

  if (!store.has(key)) store.set(key, { tokens: [] })

  const entry = store.get(key)!
  entry.tokens = entry.tokens.filter((t) => now - t < windowMs)

  const remaining = Math.max(0, limit - entry.tokens.length)
  const oldest = entry.tokens.length > 0 ? entry.tokens[0] : now
  const resetMs = oldest + windowMs - now

  if (entry.tokens.length >= limit) {
    return { allowed: false, limit, remaining: 0, resetMs }
  }

  entry.tokens.push(now)
  return { allowed: true, limit, remaining: remaining - 1, resetMs }
}
