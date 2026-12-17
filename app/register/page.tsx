import Link from "next/link"
import Button from "@/components/Button"
import { registerUser } from "@/app/register/actions"
import { getCurrentUser } from "@/lib/auth"
import { redirect } from "next/navigation"

type PageProps = {
  searchParams: Promise<{ error?: string }>
}

const errors: Record<string, string> = {
  invalid: "Veuillez renseigner des informations valides.",
  password:
    "Le mot de passe doit contenir au moins 8 caractères et au maximum 72 octets.",
  confirmation: "Les mots de passe ne correspondent pas.",
  email: "Impossible de créer un compte avec cette adresse e-mail.",
}

const inputStyle =
  "mt-2 w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-4 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"

export default async function RegisterPage({ searchParams }: PageProps) {
  const user = await getCurrentUser()

  if (user) {
    redirect("/")
  }

  const { error } = await searchParams

  const errorMessage =
    typeof error === "string" && Object.hasOwn(errors, error)
      ? errors[error]
      : null

  return (
    <section className="mx-auto max-w-lg px-6 py-14">
      <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-lg">
        <p className="text-center text-3xl">✈</p>

        <h1 className="mt-4 text-center text-3xl font-extrabold text-[#05203c]">
          Créer un compte
        </h1>

        <p className="mt-3 text-center text-sm text-gray-500">
          Rejoignez MonVoyage et gérez toutes vos réservations depuis votre
          espace personnel.
        </p>

        {errorMessage && (
          <p
            role="alert"
            className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700"
          >
            {errorMessage}
          </p>
        )}

        <form action={registerUser} className="mt-8 space-y-5">
          <div>
            <label htmlFor="name" className="text-sm font-bold">
              Nom complet
            </label>

            <input
              id="name"
              name="name"
              type="text"
              placeholder="Votre nom complet"
              autoComplete="name"
              className={inputStyle}
              required
            />
          </div>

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
              placeholder="Minimum 8 caractères"
              autoComplete="new-password"
              minLength={8}
              maxLength={72}
              className={inputStyle}
              required
            />
          </div>

          <div>
            <label htmlFor="confirmPassword" className="text-sm font-bold">
              Confirmer le mot de passe
            </label>

            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              placeholder="Confirmez votre mot de passe"
              autoComplete="new-password"
              minLength={8}
              maxLength={72}
              className={inputStyle}
              required
            />
          </div>

          <Button>Créer mon compte</Button>
        </form>

        <div className="mt-6 border-t pt-6 text-center">
          <p className="text-sm text-gray-500">Vous avez déjà un compte ?</p>

          <Link
            href="/login"
            className="mt-2 inline-block font-bold text-[#0062e3] hover:underline"
          >
            Se connecter
          </Link>
        </div>

        <Link
          href="/"
          className="mt-6 block text-center text-sm text-gray-500 hover:underline"
        >
          Nombre d&apos;adultes
        </Link>
      </div>
    </section>
  )
}
