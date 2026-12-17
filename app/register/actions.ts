"use server"

import { db } from "@/db"
import { usersTable } from "@/db/schema"
import { hash } from "bcryptjs"
import { createSession } from "@/lib/session"
import { redirect } from "next/navigation"

export async function registerUser(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim()

  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase()

  const password = String(formData.get("password") ?? "")

  const confirmPassword = String(formData.get("confirmPassword") ?? "")

  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    redirect("/register?error=invalid")
  }

  if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
    redirect("/register?error=password")
  }

  if (password !== confirmPassword) {
    redirect("/register?error=confirmation")
  }

  const passwordHash = await hash(password, 12)

  const [user] = await db
    .insert(usersTable)
    .values({
      name,
      email,
      passwordHash,
      role: "client",
    })
    .onConflictDoNothing({
      target: usersTable.email,
    })
    .returning({
      id: usersTable.id,
    })

  if (!user) {
    redirect("/register?error=email")
  }

  await createSession(user.id)

  redirect("/")
}
