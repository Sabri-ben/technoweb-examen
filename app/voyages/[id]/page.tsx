import Link from "next/link"
import { notFound } from "next/navigation"
import { db } from "@/db"
import { tripsTable, reservationsTable } from "@/db/schema"
import { and, eq } from "drizzle-orm"
import { reserveTrip } from "@/app/reservations/actions"
import { deleteTrip } from "@/app/voyages/actions"
import Button from "@/components/Button"
import GuestSummary from "@/components/GuestSummary"
import { getTripDuration, isBookingOpen } from "@/lib/travel"
import { getCurrentUser } from "@/lib/auth"

export const dynamic = "force-dynamic"

type PageProps = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ error?: string }>
}

export default async function TripDetailPage({
  params,
  searchParams,
}: PageProps) {
  const user = await getCurrentUser()

  const { error } = await searchParams

  const { id } = await params
  const tripId = Number(id)

  if (!Number.isInteger(tripId) || tripId < 1 || tripId > 2147483647) {
    notFound()
  }

  const [trip] = await db
    .select()
    .from(tripsTable)
    .where(eq(tripsTable.id, tripId))
    .limit(1)

  if (!trip) {
    notFound()
  }

  const deleteAction = deleteTrip.bind(null, trip.id)

  const reserveAction = reserveTrip.bind(null, trip.id)

  const [existingReservation] = user
    ? await db
        .select()
        .from(reservationsTable)
        .where(
          and(
            eq(reservationsTable.userId, user.id),
            eq(reservationsTable.tripId, trip.id),
            eq(reservationsTable.status, "confirmed"),
          ),
        )
        .limit(1)
    : []

  const alreadyReserved = Boolean(existingReservation)

  const totalGuests = trip.adults + trip.children

  const duration = getTripDuration(trip.departureDate, trip.returnDate)

  const bookingOpen = isBookingOpen(trip.departureDate)

  const formattedPrice = new Intl.NumberFormat("fr-BE", {
    style: "currency",
    currency: "EUR",
  }).format(Number(trip.price))

  return (
    <>
      <section className="bg-[#05203c] px-6 py-12 text-white">
        <div className="mx-auto max-w-7xl">
          <Link
            href="/"
            className="text-sm font-semibold text-blue-200 hover:text-white"
          >
            ← Retour aux voyages
          </Link>

          <p className="mt-8 text-sm font-bold uppercase tracking-widest text-blue-200">
            Découvrez votre destination
          </p>

          <h1 className="mt-3 text-5xl font-extrabold">{trip.destination}</h1>

          <p className="mt-3 text-xl text-blue-100">{trip.country}</p>

          <div className="mt-6 flex flex-wrap gap-3">
            <span className="rounded-full bg-white/10 px-4 py-2 text-sm font-bold">
              🌙 {duration} {duration === 1 ? "nuit" : "nuits"}
            </span>

            <span className="rounded-full bg-white/10 px-4 py-2 text-sm font-bold">
              👥 {totalGuests} voyageurs
            </span>

            <span className="rounded-full bg-white/10 px-4 py-2 text-sm font-bold">
              {trip.breakfast
                ? "☕ Petit-déjeuner inclus"
                : "Petit-déjeuner non inclus"}
            </span>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-6 py-12 lg:grid-cols-[2fr_1fr]">
        <article className="space-y-8 rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
          <div>
            <h2 className="text-2xl font-extrabold text-[#05203c]">
              Informations sur le voyage
            </h2>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-gray-50 p-5">
                <p className="text-sm text-gray-500">Date de départ</p>

                <p className="mt-2 text-lg font-bold">{trip.departureDate}</p>
              </div>

              <div className="rounded-xl bg-gray-50 p-5">
                <p className="text-sm text-gray-500">Date de retour</p>

                <p className="mt-2 text-lg font-bold">{trip.returnDate}</p>
              </div>

              <div className="rounded-xl bg-blue-50 p-5 sm:col-span-2">
                <p className="text-sm text-gray-500">Durée du séjour</p>

                <p className="mt-2 text-lg font-bold">
                  {duration} {duration === 1 ? "nuit" : "nuits"}
                </p>
              </div>
            </div>
          </div>

          <div className="border-t pt-8">
            <h2 className="text-2xl font-extrabold text-[#05203c]">
              Voyageurs et hébergement
            </h2>

            <div className="mt-5">
              <GuestSummary
                adults={trip.adults}
                childCount={trip.children}
                rooms={trip.rooms}
              />
            </div>
          </div>

          <div className="border-t pt-8">
            <h2 className="text-2xl font-extrabold text-[#05203c]">
              Prestations du séjour
            </h2>

            <div
              className={`mt-5 rounded-xl p-5 font-semibold ${
                trip.breakfast
                  ? "bg-green-50 text-green-700"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              {trip.breakfast
                ? "✓ Petit-déjeuner inclus dans le prix"
                : "Petit-déjeuner non inclus dans le prix"}
            </div>
          </div>

          <div className="border-t pt-8">
            <h2 className="text-2xl font-extrabold text-[#05203c]">
              À propos de ce séjour
            </h2>

            <p className="mt-5 whitespace-pre-wrap leading-relaxed text-gray-600">
              {trip.description}
            </p>
          </div>

          <p className="text-xs text-gray-400">
            Voyage ajouté le {trip.createdAt.toLocaleDateString("fr-BE")}
          </p>
        </article>

        <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-6 shadow-sm lg:sticky lg:top-6">
          <p className="text-sm font-semibold text-gray-500">
            Votre prochain séjour
          </p>

          <h2 className="mt-2 text-3xl font-extrabold text-[#05203c]">
            {trip.destination}
          </h2>

          <p className="mt-1 text-gray-500">{trip.country}</p>

          <div className="mt-6 space-y-3 rounded-xl bg-gray-50 p-5 text-sm">
            <p>Adultes : {trip.adults}</p>
            <p>Enfants : {trip.children}</p>
            <p>Chambres : {trip.rooms}</p>
            <p>Voyageurs : {totalGuests}</p>

            <p>
              Durée : {duration} {duration === 1 ? "nuit" : "nuits"}
            </p>

            <p>Petit-déjeuner : {trip.breakfast ? "Inclus" : "Non inclus"}</p>
          </div>

          <div className="mt-6 border-t pt-6">
            <p className="text-sm text-gray-500">Prix total du séjour</p>

            <p className="mt-2 text-4xl font-extrabold text-[#05203c]">
              {formattedPrice}
            </p>

            <p className="mt-2 text-sm text-gray-500">
              Pour {totalGuests} voyageurs et {trip.rooms} chambre(s)
            </p>
          </div>

          <div
            className={`mt-6 rounded-xl p-4 text-center text-sm font-bold ${
              bookingOpen
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-700"
            }`}
          >
            {bookingOpen ? "✓ Réservations ouvertes" : "Réservations clôturées"}
          </div>

          <div className="mt-6">
            {alreadyReserved ? (
              <div className="space-y-4">
                <p className="rounded-xl bg-green-100 p-4 text-center font-bold text-green-700">
                  Vous avez déjà réservé ce voyage.
                </p>

                <Link
                  href="/reservations"
                  className="block rounded-xl bg-[#0062e3] px-5 py-4 text-center font-bold text-white"
                >
                  Voir mes réservations
                </Link>
              </div>
            ) : !bookingOpen ? (
              <p className="rounded-xl bg-red-100 p-4 text-center font-bold text-red-700">
                Les réservations sont clôturées.
              </p>
            ) : user ? (
              <form action={reserveAction}>
                <Button>Réserver maintenant</Button>
              </form>
            ) : (
              <Link
                href="/login"
                className="block rounded-xl bg-[#0062e3] px-5 py-4 text-center font-bold text-white"
              >
                Se connecter pour réserver
              </Link>
            )}
          </div>

          {user && (
            <div className="mt-8 border-t pt-6">
              <h3 className="mb-4 text-sm font-bold text-gray-500">
                Gestion du voyage
              </h3>

              <Link
                href={`/voyages/${trip.id}/edit`}
                className="block rounded-xl bg-[#0062e3] px-5 py-4 text-center font-bold text-white transition hover:bg-blue-700"
              >
                Modifier le voyage
              </Link>

              {error === "reserved" && (
                <p
                  role="alert"
                  className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700"
                >
                  Impossible de supprimer ce voyage, car il possède des
                  réservations.
                </p>
              )}

              <form action={deleteAction} className="mt-4">
                <Button variant="danger">Supprimer le voyage</Button>
              </form>
            </div>
          )}
        </aside>
      </section>
    </>
  )
}
