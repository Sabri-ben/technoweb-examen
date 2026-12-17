import Link from "next/link"
import { db } from "@/db"
import { tripsTable } from "@/db/schema"
import { and, desc, ilike, eq, gte, lte } from "drizzle-orm"
import TripCard from "@/components/TripCard"
import Hero from "@/components/Hero"
import { readFilters } from "@/lib/search"
import type { RawSearchParams } from "@/lib/search"
import { getCurrentUser } from "@/lib/auth"

export const dynamic = "force-dynamic"

type PageProps = {
  searchParams: Promise<RawSearchParams>
}

export default async function HomePage({ searchParams }: PageProps) {
  const user = await getCurrentUser()

  const params = await searchParams

  const filters = readFilters(params)

  const hasFilters = Object.values(filters).some(Boolean)

  const trips = await db
    .select()
    .from(tripsTable)
    .where(
      and(
        filters.destination
          ? ilike(tripsTable.destination, `%${filters.destination}%`)
          : undefined,

        filters.country
          ? ilike(tripsTable.country, `%${filters.country}%`)
          : undefined,

        filters.departureDate
          ? gte(tripsTable.departureDate, filters.departureDate)
          : undefined,

        filters.returnDate
          ? lte(tripsTable.returnDate, filters.returnDate)
          : undefined,

        filters.adults
          ? eq(tripsTable.adults, Number(filters.adults))
          : undefined,

        filters.children
          ? eq(tripsTable.children, Number(filters.children))
          : undefined,

        filters.rooms ? eq(tripsTable.rooms, Number(filters.rooms)) : undefined,
      ),
    )
    .orderBy(desc(tripsTable.createdAt), desc(tripsTable.id))

  return (
    <>
      <Hero filters={filters} />

      <section id="destinations" className="mx-auto max-w-7xl px-6 py-14">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-bold uppercase tracking-widest text-blue-600">
              Inspiration voyage
            </p>

            <h2 className="text-3xl font-extrabold text-[#05203c]">
              {hasFilters ? "Résultats de recherche" : "Nos destinations"}
            </h2>

            <p className="mt-2 text-gray-500">
              {trips.length} voyage(s) disponible(s)
            </p>
          </div>

          {user && (
            <Link
              href="/voyages/new"
              className="rounded-xl bg-[#0062e3] px-6 py-3 font-bold text-white hover:bg-blue-700"
            >
              + Ajouter un voyage
            </Link>
          )}
        </div>

        {trips.length === 0 ? (
          <div className="rounded-2xl border bg-white p-12 text-center">
            <h3 className="text-2xl font-bold text-[#05203c]">
              Aucun voyage trouvé
            </h3>

            <p className="mt-3 text-gray-500">
              Essayez de modifier vos critères de recherche.
            </p>

            <Link
              href="/"
              className="mt-6 inline-block rounded-xl bg-[#0062e3] px-6 py-3 font-bold text-white"
            >
              Voir tous les voyages
            </Link>
          </div>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {trips.map((trip) => (
              <li key={trip.id}>
                <TripCard trip={trip} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
