import Link from "next/link"
import { notFound } from "next/navigation"
import { db } from "@/db"
import { tripsTable } from "@/db/schema"
import { eq } from "drizzle-orm"
import TripForm from "@/components/TripForm"
import TripError from "@/components/TripError"
import { updateTrip } from "@/app/voyages/actions"
import { requireUser } from "@/lib/auth"

export const dynamic = "force-dynamic"

type PageProps = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ error?: string }>
}

export default async function EditTripPage({
  params,
  searchParams,
}: PageProps) {
  await requireUser()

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

  const updateAction = updateTrip.bind(null, trip.id)

  return (
    <section className="mx-auto max-w-2xl px-6 py-10">
      <Link
        href={`/voyages/${trip.id}`}
        className="font-semibold text-blue-600 hover:underline"
      >
        ← Retour au voyage
      </Link>

      <h1 className="my-8 text-3xl font-extrabold text-[#05203c]">
        Modifier le voyage
      </h1>

      <TripError error={error} />

      <TripForm action={updateAction} trip={trip} />
    </section>
  )
}
