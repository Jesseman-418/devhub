import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { generateApiKey, hashApiKey } from "@/lib/apiKeyAuth"

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const projectId = req.nextUrl.searchParams.get("projectId")
  if (!projectId) return NextResponse.json({ error: "projectId required" }, { status: 400 })

  const project = await prisma.project.findFirst({
    where: { id: projectId, userId: (session.user as any).id },
  })
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 })

  const keys = await prisma.apiKey.findMany({
    where: { projectId },
    select: {
      id: true, prefix: true, lastFour: true, name: true,
      rateLimit: true, isActive: true, lastUsed: true, createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  })

  return NextResponse.json(keys)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { projectId, name, rateLimit = 60 } = await req.json()
  if (!projectId || !name) {
    return NextResponse.json({ error: "projectId and name required" }, { status: 400 })
  }

  const project = await prisma.project.findFirst({
    where: { id: projectId, userId: (session.user as any).id },
  })
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 })

  const rawKey = generateApiKey()
  const hashed = hashApiKey(rawKey)
  const prefix = rawKey.slice(0, 8)
  const lastFour = rawKey.slice(-4)

  const apiKey = await prisma.apiKey.create({
    data: { key: hashed, prefix, lastFour, name, projectId, rateLimit },
    select: { id: true, prefix: true, lastFour: true, name: true, rateLimit: true, createdAt: true },
  })

  return NextResponse.json({ ...apiKey, fullKey: rawKey }, { status: 201 })
}
