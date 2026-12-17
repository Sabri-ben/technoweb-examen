const errors: Record<string, string> = {
  required: "Veuillez remplir tous les champs obligatoires.",
  guests: "Le nombre de voyageurs ou de chambres est invalide.",
  dates: "Les dates de départ et de retour sont obligatoires.",
  return: "La date de retour doit être après la date de départ.",
  price: "Veuillez renseigner un prix valide et supérieur à zéro.",
}

export default function TripError({ error }: { error?: string }) {
  if (!error || !Object.hasOwn(errors, error)) {
    return null
  }

  return (
    <p
      role="alert"
      className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 font-semibold text-red-700"
    >
      {errors[error]}
    </p>
  )
}
