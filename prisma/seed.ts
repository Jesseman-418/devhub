import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"
import crypto from "crypto"

const prisma = new PrismaClient()

function hashKey(key: string) {
  return crypto.createHash("sha256").update(key).digest("hex")
}

async function main() {
  const password = await bcrypt.hash("demo123", 12)
  const user = await prisma.user.upsert({
    where: { email: "demo@devhub.io" },
    update: {},
    create: { email: "demo@devhub.io", name: "Demo User", password },
  })

  const project = await prisma.project.create({
    data: {
      name: "Demo Project",
      description: "Sample project with pre-generated API key and usage data",
      userId: user.id,
    },
  })

  const rawKey = `dh_${crypto.randomBytes(32).toString("hex")}`
  const apiKey = await prisma.apiKey.create({
    data: {
      key: hashKey(rawKey),
      prefix: rawKey.slice(0, 8),
      lastFour: rawKey.slice(-4),
      name: "Demo Key",
      projectId: project.id,
      rateLimit: 60,
    },
  })

  const endpoints = ["/api/v1/data", "/api/v1/users"]
  const methods = ["GET", "POST"]
  const statuses = [200, 200, 200, 200, 200, 201, 400, 429, 500]

  for (let d = 13; d >= 0; d--) {
    const count = Math.floor(Math.random() * 50) + 10
    for (let i = 0; i < count; i++) {
      await prisma.usageLog.create({
        data: {
          apiKeyId: apiKey.id,
          projectId: project.id,
          endpoint: endpoints[Math.floor(Math.random() * endpoints.length)],
          method: methods[Math.floor(Math.random() * methods.length)],
          statusCode: statuses[Math.floor(Math.random() * statuses.length)],
          responseTime: Math.floor(Math.random() * 300) + 10,
          timestamp: new Date(Date.now() - d * 86400000 + Math.random() * 86400000),
        },
      })
    }
  }

  console.log(`Seed complete. Demo key: ${rawKey}`)
  console.log("Login: demo@devhub.io / demo123")
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => { console.error(e); prisma.$disconnect(); process.exit(1) })
