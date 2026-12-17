import { cookies } from "next/headers"
import { randomBytes, createHash } from "node:crypto"
import { db } from "@/db"
import { sessionsTable, usersTable } from "@/db/schema"
import { and, eq, gt } from "drizzle-orm"

const COOKIE_NAME = "monvoyage_session"

const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex")
}

export async function createSession(userId: number) {
  const token = randomBytes(32).toString("hex")
  const tokenHash = hashToken(token)

  const expiresAt = new Date(Date.now() + SESSION_DURATION)

  const cookieStore = await cookies()

  const previousToken = cookieStore.get(COOKIE_NAME)?.value

  if (previousToken) {
    await db
      .delete(sessionsTable)
      .where(eq(sessionsTable.tokenHash, hashToken(previousToken)))
  }

  await db.insert(sessionsTable).values({
    userId,
    tokenHash,
    expiresAt,
  })

  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === "true",
    sameSite: "lax",
    expires: expiresAt,
    path: "/",
  })
}

export async function getSessionUser() {
  const cookieStore = await cookies()

  const token = cookieStore.get(COOKIE_NAME)?.value

  if (!token) {
    return null
  }

  const [user] = await db
    .select({
      id: usersTable.id,
      name: usersTable.name,
      email: usersTable.email,
      role: usersTable.role,
    })
    .from(sessionsTable)
    .innerJoin(usersTable, eq(sessionsTable.userId, usersTable.id))
    .where(
      and(
        eq(sessionsTable.tokenHash, hashToken(token)),
        gt(sessionsTable.expiresAt, new Date()),
      ),
    )
    .limit(1)

  return user ?? null
}

export async function deleteSession() {
  const cookieStore = await cookies()

  const token = cookieStore.get(COOKIE_NAME)?.value

  if (token) {
    await db
      .delete(sessionsTable)
      .where(eq(sessionsTable.tokenHash, hashToken(token)))
  }

  cookieStore.delete(COOKIE_NAME)
}
