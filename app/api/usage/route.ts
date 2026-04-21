import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getUsageStats } from "@/lib/usage"

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const projectId = req.nextUrl.searchParams.get("projectId")
  const days = parseInt(req.nextUrl.searchParams.get("days") || "7")

  if (!projectId) return NextResponse.json({ error: "projectId required" }, { status: 400 })

  const project = await prisma.project.findFirst({
    where: { id: projectId, userId: (session.user as any).id },
  })
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const stats = await getUsageStats(projectId, days)
  return NextResponse.json(stats)
}
