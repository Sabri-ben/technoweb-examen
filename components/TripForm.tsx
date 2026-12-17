import type { tripsTable } from "@/db/schema"
import Button from "@/components/Button"
import GuestFields from "@/components/GuestFields"

type Trip = typeof tripsTable.$inferSelect

type TripFormProps = {
  action: (formData: FormData) => Promise<void>
  trip?: Trip
}

const inputStyle =
  "mt-2 w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-4 text-gray-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"

const labelStyle = "block text-sm font-bold text-[#05203c]"

export default function TripForm({ action, trip }: TripFormProps) {
  return (
    <form
      action={action}
      className="space-y-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm md:p-10"
    >
      <div>
        <h2 className="text-xl font-extrabold text-[#05203c]">
          Informations générales
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          Renseignez les informations de votre destination.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <label htmlFor="destination" className={labelStyle}>
            Destination
          </label>

          <input
            id="destination"
            name="destination"
            type="text"
            defaultValue={trip?.destination}
            placeholder="Ex : Marrakech"
            className={inputStyle}
            required
          />
        </div>

        <div>
          <label htmlFor="country" className={labelStyle}>
            Pays
          </label>

          <input
            id="country"
            name="country"
            type="text"
            defaultValue={trip?.country}
            placeholder="Ex : Maroc"
            className={inputStyle}
            required
          />
        </div>
      </div>

      <div>
        <label htmlFor="description" className={labelStyle}>
          Description du séjour
        </label>

        <textarea
          id="description"
          name="description"
          defaultValue={trip?.description}
          placeholder="Décrivez le séjour, les activités et les prestations..."
          rows={5}
          className={inputStyle}
          required
        />
      </div>

      <div className="border-t pt-8">
        <h2 className="text-xl font-extrabold text-[#05203c]">
          Dates du voyage
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          Indiquez les dates de départ et de retour du séjour.
        </p>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div>
            <label htmlFor="departureDate" className={labelStyle}>
              Date de départ
            </label>

            <input
              id="departureDate"
              name="departureDate"
              type="date"
              defaultValue={trip?.departureDate}
              className={inputStyle}
              required
            />
          </div>

          <div>
            <label htmlFor="returnDate" className={labelStyle}>
              Date de retour
            </label>

            <input
              id="returnDate"
              name="returnDate"
              type="date"
              defaultValue={trip?.returnDate}
              className={inputStyle}
              required
            />
          </div>
        </div>
      </div>

      <div className="border-t pt-8">
        <h2 className="text-xl font-extrabold text-[#05203c]">
          Voyageurs et hébergement
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          Indiquez le nombre de voyageurs et de chambres.
        </p>

        <div className="mt-6">
          <GuestFields
            adults={trip?.adults}
            childCount={trip?.children}
            rooms={trip?.rooms}
          />
        </div>

        <div className="mt-6 rounded-xl border border-gray-200 bg-gray-50 p-4">
          <label
            htmlFor="breakfast"
            className="flex cursor-pointer items-center gap-3"
          >
            <input
              id="breakfast"
              name="breakfast"
              type="checkbox"
              defaultChecked={trip?.breakfast ?? false}
              className="h-5 w-5 accent-blue-600"
            />

            <span>
              <span className="block font-semibold text-[#05203c]">
                Petit-déjeuner inclus
              </span>

              <span className="mt-1 block text-sm text-gray-500">
                Le petit-déjeuner est compris dans le prix du séjour.
              </span>
            </span>
          </label>
        </div>
      </div>

      <div className="border-t pt-8">
        <h2 className="text-xl font-extrabold text-[#05203c]">
          Tarif du séjour
        </h2>

        <div className="mt-6">
          <label htmlFor="price" className={labelStyle}>
            Prix en euros
          </label>

          <input
            id="price"
            name="price"
            type="number"
            min="0.01"
            step="0.01"
            defaultValue={trip?.price}
            placeholder="Ex : 599.99"
            className={inputStyle}
            required
          />
        </div>
      </div>

      <div className="border-t pt-6">
        <Button>
          {trip ? "Enregistrer les modifications" : "Ajouter le voyage"}
        </Button>
      </div>
    </form>
  )
}
