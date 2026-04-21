import { NextRequest, NextResponse } from "next/server"
import crypto from "crypto"
import { prisma } from "./prisma"
import { checkRateLimit } from "./rateLimit"
import { logUsage } from "./usage"

export function hashApiKey(key: string): string {
  return crypto.createHash("sha256").update(key).digest("hex")
}

export function generateApiKey(): string {
  return `dh_${crypto.randomBytes(32).toString("hex")}`
}

interface AuthResult {
  apiKey: {
    id: string
    projectId: string
    rateLimit: number
  }
}

export async function validateApiKey(
  req: NextRequest
): Promise<NextResponse | AuthResult> {
  const key = req.headers.get("x-api-key")
  if (!key) {
    return NextResponse.json(
      { error: "Missing x-api-key header" },
      { status: 401 }
    )
  }

  const hashed = hashApiKey(key)
  const apiKey = await prisma.apiKey.findUnique({ where: { key: hashed } })

  if (!apiKey || !apiKey.isActive) {
    return NextResponse.json(
      { error: "Invalid or revoked API key" },
      { status: 401 }
    )
  }

  const rl = checkRateLimit(apiKey.id, apiKey.rateLimit)
  if (!rl.allowed) {
    const res = NextResponse.json(
      { error: "Rate limit exceeded", retryAfterMs: rl.resetMs },
      { status: 429 }
    )
    res.headers.set("X-RateLimit-Limit", String(rl.limit))
    res.headers.set("X-RateLimit-Remaining", "0")
    res.headers.set("X-RateLimit-Reset", String(Math.ceil(rl.resetMs / 1000)))
    res.headers.set("Retry-After", String(Math.ceil(rl.resetMs / 1000)))

    await logUsage({
      apiKeyId: apiKey.id,
      projectId: apiKey.projectId,
      endpoint: req.nextUrl.pathname,
      method: req.method,
      statusCode: 429,
      responseTime: 0,
      ip: req.headers.get("x-forwarded-for") || "unknown",
      userAgent: req.headers.get("user-agent") || "unknown",
    })

    return res
  }

  await prisma.apiKey.update({
    where: { id: apiKey.id },
    data: { lastUsed: new Date() },
  })

  return {
    apiKey: {
      id: apiKey.id,
      projectId: apiKey.projectId,
      rateLimit: apiKey.rateLimit,
    },
  }
}

export function addRateLimitHeaders(
  res: NextResponse,
  keyId: string,
  limit: number
): NextResponse {
  const rl = checkRateLimit(keyId, limit)
  res.headers.set("X-RateLimit-Limit", String(rl.limit))
  res.headers.set("X-RateLimit-Remaining", String(rl.remaining))
  res.headers.set("X-RateLimit-Reset", String(Math.ceil(rl.resetMs / 1000)))
  return res
}
