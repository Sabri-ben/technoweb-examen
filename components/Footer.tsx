import Link from "next/link"
import { getCurrentUser } from "@/lib/auth"

export default async function Footer() {
  const user = await getCurrentUser()

  return (
    <footer className="bg-[#05203c] text-white">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <Link href="/" className="text-3xl font-extrabold">
              MonVoyage
            </Link>

            <p className="mt-4 max-w-sm leading-relaxed text-blue-100">
              Explorez le monde et découvrez les destinations qui correspondent
              à vos envies.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold">Explorer</h2>

            <ul className="mt-4 space-y-3 text-blue-100">
              <li>
                <Link href="/" className="hover:text-white hover:underline">
                  Accueil
                </Link>
              </li>

              <li>
                <Link
                  href="/#destinations"
                  className="hover:text-white hover:underline"
                >
                  Nos destinations
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-bold">
              {user ? "Gestion des voyages" : "Nos voyages"}
            </h2>

            <ul className="mt-4 space-y-3 text-blue-100">
              {user && (
                <li>
                  <Link
                    href="/voyages/new"
                    className="hover:text-white hover:underline"
                  >
                    Ajouter un voyage
                  </Link>
                </li>
              )}

              <li>
                <Link href="/" className="hover:text-white hover:underline">
                  Consulter les voyages
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-blue-900 pt-6 text-sm text-blue-200">
          <p>© {new Date().getFullYear()} MonVoyage.</p>

          <p>Projet TechnoWeb - ECAM</p>
        </div>
      </div>
    </footer>
  )
}
