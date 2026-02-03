import "dotenv/config";

import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";

import bcrypt from "bcryptjs";

// PostgreSQL connection pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Prisma Adapter
const adapter = new PrismaPg(pool);

// ✅ Correct Prisma 7 Client Initialization
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Starting database seeding...");

  // Seed Admin User
  const adminPassword = await bcrypt.hash("admin123", 10);

  const admin = await prisma.user.upsert({
    where: { username: "admin" },
    update: {
      role: "ADMIN",
    },
    create: {
      username: "admin",
      email: "admin@serverpulse.com",
      password: adminPassword,
      role: "ADMIN",
    },
  });

  console.log("✅ Seeded admin user:", admin.username);

  // Seed Example Server
  const exampleServer = await prisma.server.create({
    data: {
      name: "Google DNS",
      host: "8.8.8.8",
      environment: "Production",
      monitoringEnabled: true,
    },
  });

  console.log("✅ Seeded example server:", exampleServer.name);

  console.log("🎉 Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
    console.log("🔌 Prisma disconnected.");
  });
