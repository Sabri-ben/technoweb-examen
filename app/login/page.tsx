import Link from "next/link"
import Button from "@/components/Button"
import { loginUser } from "./actions"
import { getCurrentUser } from "@/lib/auth"
import { redirect } from "next/navigation"

type PageProps = {
  searchParams: Promise<{ error?: string }>
}

const inputStyle =
  "mt-2 w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-4 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"

export default async function LoginPage({ searchParams }: PageProps) {
  const user = await getCurrentUser()

  if (user) {
    redirect("/")
  }

  const { error } = await searchParams

  return (
    <section className="mx-auto max-w-lg px-6 py-14">
      <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-lg">
        <p className="text-center text-3xl">✈</p>

        <h1 className="mt-4 text-center text-3xl font-extrabold text-[#05203c]">
          Connectez-vous
        </h1>

        <p className="mt-3 text-center text-sm text-gray-500">
          Retrouvez vos voyages et gérez vos réservations.
        </p>

        {error === "invalid" && (
          <p
            role="alert"
            className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700"
          >
            Adresse e-mail ou mot de passe incorrect.
          </p>
        )}

        <form action={loginUser} className="mt-8 space-y-5">
          <div>
            <label htmlFor="email" className="text-sm font-bold">
              Adresse e-mail
            </label>

            <input
              id="email"
              name="email"
              type="email"
              placeholder="exemple@email.com"
              autoComplete="email"
              className={inputStyle}
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="text-sm font-bold">
              Mot de passe
            </label>

            <input
              id="password"
              name="password"
              type="password"
              placeholder="Votre mot de passe"
              autoComplete="current-password"
              className={inputStyle}
              required
            />
          </div>

          <Button>Se connecter</Button>
        </form>

        <div className="mt-6 border-t pt-6 text-center">
          <p className="text-sm text-gray-500">
            Vous ne possédez pas encore de compte ?
          </p>

          <Link
            href="/register"
            className="mt-2 inline-block font-bold text-[#0062e3] hover:underline"
          >
            Créer un compte
          </Link>
        </div>

        <Link
          href="/"
          className="mt-6 block text-center text-sm text-gray-500 hover:underline"
        >
          ← Retour à l&apos;accueil
        </Link>
      </div>
    </section>
  )
}
