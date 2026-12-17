import { drizzle } from "drizzle-orm/node-postgres"
import { migrate } from "drizzle-orm/node-postgres/migrator"
import pg from "pg"

const databaseUrl = process.env.DATABASE_URL

if (!databaseUrl) {
  throw new Error("DATABASE_URL manquante")
}

console.log("Serveur PostgreSQL :", new URL(databaseUrl).hostname)

const pool = new pg.Pool({
  connectionString: databaseUrl,
})

const db = drizzle({ client: pool })

try {
  console.log("Migration de la base de donnees...")

  await migrate(db, {
    migrationsFolder: "./drizzle",
  })

  console.log("Migration terminee avec succes")
} finally {
  await pool.end()
}
