import { redirect } from "next/navigation"
import { getSessionUser } from "@/lib/session"

export async function getCurrentUser() {
  return await getSessionUser()
}

export async function requireUser() {
  const user = await getCurrentUser()

  if (!user) {
    redirect("/login")
  }

  return user
}
