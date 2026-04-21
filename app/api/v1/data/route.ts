import { NextRequest, NextResponse } from "next/server"
import { validateApiKey } from "@/lib/apiKeyAuth"
import { logUsage } from "@/lib/usage"

const SAMPLE_DATA = [
  { id: 1, type: "metric", name: "cpu_usage", value: 72.5, unit: "percent", timestamp: "2024-01-15T10:30:00Z" },
  { id: 2, type: "metric", name: "memory_usage", value: 4.2, unit: "gb", timestamp: "2024-01-15T10:30:00Z" },
  { id: 3, type: "metric", name: "disk_io", value: 150, unit: "mbps", timestamp: "2024-01-15T10:30:00Z" },
  { id: 4, type: "metric", name: "network_in", value: 25.8, unit: "mbps", timestamp: "2024-01-15T10:30:00Z" },
  { id: 5, type: "metric", name: "requests_per_sec", value: 1250, unit: "count", timestamp: "2024-01-15T10:30:00Z" },
]

export async function GET(req: NextRequest) {
  const start = Date.now()
  const result = await validateApiKey(req)

  if (result instanceof NextResponse) return result

  const { apiKey } = result
  const limit = parseInt(req.nextUrl.searchParams.get("limit") || "10")
  const offset = parseInt(req.nextUrl.searchParams.get("offset") || "0")
  const data = SAMPLE_DATA.slice(offset, offset + limit)

  await logUsage({
    apiKeyId: apiKey.id,
    projectId: apiKey.projectId,
    endpoint: "/api/v1/data",
    method: "GET",
    statusCode: 200,
    responseTime: Date.now() - start,
    ip: req.headers.get("x-forwarded-for"),
    userAgent: req.headers.get("user-agent"),
  })

  return NextResponse.json({
    data,
    pagination: { total: SAMPLE_DATA.length, limit, offset },
    timestamp: new Date().toISOString(),
  })
}

export async function POST(req: NextRequest) {
  const start = Date.now()
  const result = await validateApiKey(req)
  if (result instanceof NextResponse) return result

  const { apiKey } = result
  const body = await req.json()

  await logUsage({
    apiKeyId: apiKey.id,
    projectId: apiKey.projectId,
    endpoint: "/api/v1/data",
    method: "POST",
    statusCode: 201,
    responseTime: Date.now() - start,
    ip: req.headers.get("x-forwarded-for"),
    userAgent: req.headers.get("user-agent"),
  })

  return NextResponse.json(
    { id: Math.floor(Math.random() * 10000), ...body, createdAt: new Date().toISOString() },
    { status: 201 }
  )
}
