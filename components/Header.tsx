import Link from "next/link"
import { getCurrentUser } from "@/lib/auth"
import { logoutUser } from "@/app/logout/actions"

export default async function Header() {
  const user = await getCurrentUser()

  return (
    <header className="bg-[#05203c] text-white">
      <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-6 py-5">
        <Link href="/" className="text-2xl font-extrabold">
          MonVoyage
        </Link>

        <div className="flex flex-wrap items-center gap-5">
          <Link href="/" className="font-semibold hover:text-blue-200">
            Explorer
          </Link>

          {user ? (
            <>
              <Link
                href="/reservations"
                className="font-semibold hover:text-blue-200"
              >
                Mes réservations
              </Link>

              <Link
                href="/voyages/new"
                className="rounded-xl bg-[#0062e3] px-4 py-2 font-bold hover:bg-blue-700"
              >
                + Ajouter un voyage
              </Link>

              <span className="text-sm text-blue-100">Bonjour {user.name}</span>

              <form action={logoutUser}>
                <button
                  type="submit"
                  className="cursor-pointer rounded-xl border border-white/30 px-4 py-2 font-semibold hover:bg-white/10"
                >
                  Déconnexion
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="font-semibold hover:text-blue-200">
                Connexion
              </Link>

              <Link
                href="/register"
                className="rounded-xl bg-[#0062e3] px-4 py-2 font-bold hover:bg-blue-700"
              >
                Inscription
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}
