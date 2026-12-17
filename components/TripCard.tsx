import Link from "next/link"
import type { tripsTable } from "@/db/schema"
import GuestSummary from "@/components/GuestSummary"
import { getTripDuration, isBookingOpen } from "@/lib/travel"

type Trip = typeof tripsTable.$inferSelect

export default function TripCard({ trip }: { trip: Trip }) {
  const duration = getTripDuration(trip.departureDate, trip.returnDate)

  const bookingOpen = isBookingOpen(trip.departureDate)

  const totalGuests = trip.adults + trip.children

  const formattedPrice = new Intl.NumberFormat("fr-BE", {
    style: "currency",
    currency: "EUR",
  }).format(Number(trip.price))

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:shadow-xl">
      <div className="bg-[#05203c] p-6 text-white">
        <p className="text-xs font-bold uppercase tracking-widest text-blue-200">
          Destination
        </p>

        <h3 className="mt-2 text-2xl font-extrabold">
          <Link href={`/voyages/${trip.id}`}>{trip.destination}</Link>
        </h3>

        <p className="mt-1 text-blue-100">{trip.country}</p>
      </div>

      <div className="flex flex-1 flex-col gap-5 p-6">
        <div className="grid grid-cols-2 gap-3 rounded-xl bg-gray-50 p-4">
          <div>
            <p className="text-xs font-semibold text-gray-500">Départ</p>

            <p className="mt-1 font-bold">{trip.departureDate}</p>
          </div>

          <div>
            <p className="text-xs font-semibold text-gray-500">Retour</p>

            <p className="mt-1 font-bold">{trip.returnDate}</p>
          </div>
        </div>

        <div className="rounded-xl bg-blue-50 p-4">
          <p className="font-bold text-[#05203c]">
            🌙 {duration} {duration === 1 ? "nuit" : "nuits"}
          </p>
        </div>

        <GuestSummary
          adults={trip.adults}
          childCount={trip.children}
          rooms={trip.rooms}
        />

        <div
          className={`rounded-xl p-3 text-sm font-semibold ${
            trip.breakfast
              ? "bg-green-50 text-green-700"
              : "bg-gray-100 text-gray-600"
          }`}
        >
          {trip.breakfast
            ? "✓ Petit-déjeuner inclus"
            : "Petit-déjeuner non inclus"}
        </div>

        <div
          className={`rounded-xl p-3 text-center text-sm font-semibold ${
            bookingOpen
              ? "bg-green-50 text-green-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          {bookingOpen ? "✓ Réservations ouvertes" : "Réservations clôturées"}
        </div>

        <p className="text-sm leading-relaxed text-gray-600">
          {trip.description.length > 120
            ? `${trip.description.slice(0, 120)}...`
            : trip.description}
        </p>

        <p className="text-xs text-gray-400">
          Ajouté le {trip.createdAt.toLocaleDateString("fr-BE")}
        </p>

        <div className="mt-auto border-t pt-5">
          <p className="text-sm text-gray-500">Prix total du séjour</p>

          <p className="mt-1 text-3xl font-extrabold text-[#05203c]">
            {formattedPrice}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            Pour {totalGuests} voyageurs
          </p>

          <Link
            href={`/voyages/${trip.id}`}
            className="mt-5 block rounded-xl bg-[#0062e3] px-5 py-3 text-center font-bold text-white transition hover:bg-blue-700"
          >
            Voir le voyage →
          </Link>
        </div>
      </div>
    </article>
  )
}
