"use server"

import { db } from "@/db"
import { tripsTable, reservationsTable } from "@/db/schema"
import { eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { requireUser } from "@/lib/auth"

function readTrip(formData: FormData, errorPath: string) {
  const adults = Number(formData.get("adults"))
  const children = Number(formData.get("children"))
  const rooms = Number(formData.get("rooms"))

  const destination = String(formData.get("destination") ?? "").trim()
  const country = String(formData.get("country") ?? "").trim()
  const description = String(formData.get("description") ?? "").trim()
  const price = String(formData.get("price") ?? "").trim()

  const departureDate = String(formData.get("departureDate") ?? "")
  const returnDate = String(formData.get("returnDate") ?? "")

  const breakfast = formData.get("breakfast") === "on"

  if (!destination || !country || !description) {
    redirect(`${errorPath}?error=required`)
  }

  if (
    !Number.isInteger(adults) ||
    adults < 1 ||
    !Number.isInteger(children) ||
    children < 0 ||
    !Number.isInteger(rooms) ||
    rooms < 1
  ) {
    redirect(`${errorPath}?error=guests`)
  }

  if (!departureDate || !returnDate) {
    redirect(`${errorPath}?error=dates`)
  }

  if (returnDate <= departureDate) {
    redirect(`${errorPath}?error=return`)
  }

  if (
    !/^\d+(\.\d{1,2})?$/.test(price) ||
    Number(price) <= 0 ||
    Number(price) > 99999999.99
  ) {
    redirect(`${errorPath}?error=price`)
  }

  return {
    destination,
    country,
    description,
    price,
    departureDate,
    returnDate,
    adults,
    children,
    rooms,
    breakfast,
  }
}

export async function createTrip(formData: FormData) {
  await requireUser()

  await db.insert(tripsTable).values(readTrip(formData, "/voyages/new"))

  revalidatePath("/")
  redirect("/")
}

export async function updateTrip(id: number, formData: FormData) {
  await requireUser()

  await db
    .update(tripsTable)
    .set(readTrip(formData, `/voyages/${id}/edit`))
    .where(eq(tripsTable.id, id))

  revalidatePath("/")
  revalidatePath(`/voyages/${id}`)
  revalidatePath(`/voyages/${id}/edit`)

  redirect(`/voyages/${id}`)
}

export async function deleteTrip(id: number) {
  await requireUser()

  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    throw new Error("Voyage invalide")
  }

  const [reservation] = await db
    .select({ id: reservationsTable.id })
    .from(reservationsTable)
    .where(eq(reservationsTable.tripId, id))
    .limit(1)

  if (reservation) {
    redirect(`/voyages/${id}?error=reserved`)
  }

  await db.delete(tripsTable).where(eq(tripsTable.id, id))

  revalidatePath("/")
  revalidatePath(`/voyages/${id}`)

  redirect("/")
}
