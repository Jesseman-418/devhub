import { NextRequest, NextResponse } from "next/server"
import { validateApiKey } from "@/lib/apiKeyAuth"
import { logUsage } from "@/lib/usage"

const SAMPLE_USERS = [
  { id: 1, name: "Alice Chen", email: "alice@example.com", role: "admin", status: "active" },
  { id: 2, name: "Bob Smith", email: "bob@example.com", role: "developer", status: "active" },
  { id: 3, name: "Carol Wu", email: "carol@example.com", role: "developer", status: "inactive" },
  { id: 4, name: "Dan Lee", email: "dan@example.com", role: "viewer", status: "active" },
  { id: 5, name: "Eve Park", email: "eve@example.com", role: "admin", status: "active" },
]

export async function GET(req: NextRequest) {
  const start = Date.now()
  const result = await validateApiKey(req)
  if (result instanceof NextResponse) return result

  const { apiKey } = result
  const role = req.nextUrl.searchParams.get("role")
  const status = req.nextUrl.searchParams.get("status")

  let users = SAMPLE_USERS
  if (role) users = users.filter((u) => u.role === role)
  if (status) users = users.filter((u) => u.status === status)

  await logUsage({
    apiKeyId: apiKey.id,
    projectId: apiKey.projectId,
    endpoint: "/api/v1/users",
    method: "GET",
    statusCode: 200,
    responseTime: Date.now() - start,
    ip: req.headers.get("x-forwarded-for"),
    userAgent: req.headers.get("user-agent"),
  })

  return NextResponse.json({ data: users, total: users.length })
}
