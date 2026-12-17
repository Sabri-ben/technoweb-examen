import Link from "next/link"
import { db } from "@/db"
import { reservationsTable, tripsTable } from "@/db/schema"
import { desc, eq } from "drizzle-orm"
import { requireUser } from "@/lib/auth"
import { cancelReservation } from "@/app/reservations/actions"
import Button from "@/components/Button"

export const dynamic = "force-dynamic"

export default async function ReservationsPage() {
  const user = await requireUser()

  const reservations = await db
    .select({
      reservation: reservationsTable,
      trip: tripsTable,
    })
    .from(reservationsTable)
    .innerJoin(tripsTable, eq(reservationsTable.tripId, tripsTable.id))
    .where(eq(reservationsTable.userId, user.id))
    .orderBy(desc(reservationsTable.createdAt))

  return (
    <section className="mx-auto max-w-7xl px-6 py-12">
      <Link href="/" className="text-blue-600 hover:underline">
        Retour aux voyages
      </Link>

      <h1 className="mb-3 mt-6 text-4xl font-extrabold">Mes réservations</h1>

      <p className="mb-10 text-gray-500">
        Retrouvez et gérez tous vos voyages réservés.
      </p>

      {reservations.length === 0 ? (
        <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
          <h2 className="mb-4 text-2xl font-bold">Aucune réservation</h2>

          <p className="mb-8 text-gray-500">
            Vous ne possédez encore aucune réservation.
          </p>

          <Link
            href="/"
            className="rounded-xl bg-[#0062e3] px-6 py-3 font-bold text-white"
          >
            Explorer les destinations
          </Link>
        </div>
      ) : (
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {reservations.map(({ reservation, trip }) => {
            const confirmed = reservation.status === "confirmed"

            const cancelAction = cancelReservation.bind(null, reservation.id)

            const price = new Intl.NumberFormat("fr-BE", {
              style: "currency",
              currency: "EUR",
            }).format(Number(trip.price))

            return (
              <li key={reservation.id}>
                <article className="overflow-hidden rounded-2xl bg-white shadow-sm">
                  <div className="bg-[#05203c] p-6 text-white">
                    <p className="mb-2 text-sm text-blue-200">
                      Réservation #{reservation.id}
                    </p>

                    <h2 className="text-2xl font-bold">{trip.destination}</h2>

                    <p>{trip.country}</p>
                  </div>

                  <div className="space-y-5 p-6">
                    <span
                      className={`inline-block rounded-full px-3 py-1 text-sm font-bold ${
                        confirmed
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {confirmed ? "Confirmée" : "Annulée"}
                    </span>

                    <div className="space-y-2 text-sm text-gray-600">
                      <p>Départ : {trip.departureDate}</p>
                      <p>Retour : {trip.returnDate}</p>
                      <p>Adultes : {trip.adults}</p>
                      <p>Enfants : {trip.children}</p>
                      <p>Chambres : {trip.rooms}</p>

                      <p>
                        Petit-déjeuner :{" "}
                        {trip.breakfast ? "Inclus" : "Non inclus"}
                      </p>
                    </div>

                    <p className="text-2xl font-extrabold">{price}</p>

                    <Link
                      href={`/voyages/${trip.id}`}
                      className="block rounded-xl bg-[#0062e3] px-5 py-3 text-center font-bold text-white hover:bg-blue-700"
                    >
                      Voir le voyage
                    </Link>

                    {confirmed && (
                      <form action={cancelAction}>
                        <Button variant="danger">Annuler la réservation</Button>
                      </form>
                    )}
                  </div>
                </article>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
