import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { generateApiKey, hashApiKey } from "@/lib/apiKeyAuth"

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  const key = await prisma.apiKey.findUnique({
    where: { id: params.id },
    include: { project: { select: { userId: true } } },
  })

  if (!key || key.project.userId !== (session.user as any).id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  if (body.action === "revoke") {
    await prisma.apiKey.update({ where: { id: params.id }, data: { isActive: false } })
    return NextResponse.json({ message: "Key revoked" })
  }

  if (body.action === "activate") {
    await prisma.apiKey.update({ where: { id: params.id }, data: { isActive: true } })
    return NextResponse.json({ message: "Key activated" })
  }

  if (body.action === "regenerate") {
    const rawKey = generateApiKey()
    const hashed = hashApiKey(rawKey)
    await prisma.apiKey.update({
      where: { id: params.id },
      data: { key: hashed, prefix: rawKey.slice(0, 8), lastFour: rawKey.slice(-4) },
    })
    return NextResponse.json({ fullKey: rawKey })
  }

  if (body.rateLimit) {
    await prisma.apiKey.update({ where: { id: params.id }, data: { rateLimit: body.rateLimit } })
    return NextResponse.json({ message: "Rate limit updated" })
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 })
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const key = await prisma.apiKey.findUnique({
    where: { id: params.id },
    include: { project: { select: { userId: true } } },
  })

  if (!key || key.project.userId !== (session.user as any).id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  await prisma.apiKey.delete({ where: { id: params.id } })
  return NextResponse.json({ message: "Key deleted" })
}
