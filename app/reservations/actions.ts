"use server"

import { db } from "@/db"
import { reservationsTable, tripsTable } from "@/db/schema"
import { requireUser } from "@/lib/auth"
import { isBookingOpen } from "@/lib/travel"
import { and, eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

export async function reserveTrip(tripId: number) {
  const user = await requireUser()

  if (!Number.isInteger(tripId) || tripId < 1 || tripId > 2147483647) {
    throw new Error("Voyage invalide")
  }

  const [trip] = await db
    .select()
    .from(tripsTable)
    .where(eq(tripsTable.id, tripId))
    .limit(1)

  if (!trip) {
    throw new Error("Voyage introuvable")
  }

  if (!isBookingOpen(trip.departureDate)) {
    throw new Error("Les réservations sont clôturées")
  }

  await db
    .insert(reservationsTable)
    .values({
      userId: user.id,
      tripId: trip.id,
      status: "confirmed",
    })
    .onConflictDoUpdate({
      target: [reservationsTable.userId, reservationsTable.tripId],
      set: {
        status: "confirmed",
      },
    })

  revalidatePath("/reservations")
  revalidatePath(`/voyages/${tripId}`)

  redirect("/reservations")
}

export async function cancelReservation(reservationId: number) {
  const user = await requireUser()

  if (
    !Number.isInteger(reservationId) ||
    reservationId < 1 ||
    reservationId > 2147483647
  ) {
    throw new Error("Réservation invalide")
  }

  const [reservation] = await db
    .update(reservationsTable)
    .set({
      status: "cancelled",
    })
    .where(
      and(
        eq(reservationsTable.id, reservationId),
        eq(reservationsTable.userId, user.id),
        eq(reservationsTable.status, "confirmed"),
      ),
    )
    .returning({
      tripId: reservationsTable.tripId,
    })

  revalidatePath("/reservations")

  if (reservation) {
    revalidatePath(`/voyages/${reservation.tripId}`)
  }

  redirect("/reservations")
}
