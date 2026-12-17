import Link from "next/link"
import TripForm from "@/components/TripForm"
import TripError from "@/components/TripError"
import { createTrip } from "@/app/voyages/actions"
import { requireUser } from "@/lib/auth"

type PageProps = {
  searchParams: Promise<{ error?: string }>
}

export default async function NewTripPage({ searchParams }: PageProps) {
  await requireUser()

  const { error } = await searchParams

  return (
    <section className="mx-auto max-w-2xl px-6 py-10">
      <Link href="/" className="font-semibold text-blue-600 hover:underline">
        ← Retour aux voyages
      </Link>

      <h1 className="my-8 text-3xl font-extrabold text-[#05203c]">
        Ajouter un voyage
      </h1>

      <TripError error={error} />

      <TripForm action={createTrip} />
    </section>
  )
}
