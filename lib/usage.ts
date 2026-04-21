import { prisma } from "./prisma"

interface UsageEntry {
  apiKeyId: string
  projectId: string
  endpoint: string
  method: string
  statusCode: number
  responseTime: number
  ip?: string | null
  userAgent?: string | null
}

export async function logUsage(entry: UsageEntry) {
  await prisma.usageLog.create({ data: entry })
}

export async function getUsageStats(projectId: string, days: number = 7) {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000)

  const [totalRequests, logs, errorLogs, endpointCounts] = await Promise.all([
    prisma.usageLog.count({
      where: { projectId, timestamp: { gte: since } },
    }),
    prisma.usageLog.findMany({
      where: { projectId, timestamp: { gte: since } },
      orderBy: { timestamp: "asc" },
      select: { timestamp: true, statusCode: true, responseTime: true, endpoint: true },
    }),
    prisma.usageLog.count({
      where: { projectId, timestamp: { gte: since }, statusCode: { gte: 400 } },
    }),
    prisma.usageLog.groupBy({
      by: ["endpoint"],
      where: { projectId, timestamp: { gte: since } },
      _count: { id: true },
      orderBy: { _count: { id: "desc" } },
      take: 10,
    }),
  ])

  const dailyMap = new Map<string, { total: number; errors: number; avgTime: number; times: number[] }>()
  for (const log of logs) {
    const day = log.timestamp.toISOString().split("T")[0]
    if (!dailyMap.has(day)) dailyMap.set(day, { total: 0, errors: 0, avgTime: 0, times: [] })
    const d = dailyMap.get(day)!
    d.total++
    if (log.statusCode >= 400) d.errors++
    d.times.push(log.responseTime)
  }

  const daily = Array.from(dailyMap.entries()).map(([date, d]) => ({
    date,
    requests: d.total,
    errors: d.errors,
    avgResponseTime: Math.round(d.times.reduce((a, b) => a + b, 0) / d.times.length),
  }))

  const avgResponseTime = logs.length > 0
    ? Math.round(logs.reduce((a, l) => a + l.responseTime, 0) / logs.length)
    : 0

  return {
    totalRequests,
    errorCount: errorLogs,
    errorRate: totalRequests > 0 ? ((errorLogs / totalRequests) * 100).toFixed(1) : "0",
    avgResponseTime,
    daily,
    topEndpoints: endpointCounts.map((e) => ({
      endpoint: e.endpoint,
      count: e._count.id,
    })),
  }
}
