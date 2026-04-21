import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const project = await prisma.project.findFirst({
    where: { id: params.id, userId: (session.user as any).id },
    include: {
      apiKeys: {
        select: {
          id: true, prefix: true, lastFour: true, name: true,
          rateLimit: true, isActive: true, lastUsed: true, createdAt: true,
        },
        orderBy: { createdAt: "desc" },
      },
      _count: { select: { usageLogs: true } },
    },
  })

  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json(project)
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { name, description } = await req.json()
  const project = await prisma.project.updateMany({
    where: { id: params.id, userId: (session.user as any).id },
    data: { ...(name && { name }), ...(description !== undefined && { description }) },
  })

  if (project.count === 0) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json({ message: "Updated" })
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const result = await prisma.project.deleteMany({
    where: { id: params.id, userId: (session.user as any).id },
  })

  if (result.count === 0) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json({ message: "Deleted" })
}
