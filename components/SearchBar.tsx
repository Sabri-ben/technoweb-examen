import Link from "next/link"
import type { SearchFilters } from "@/lib/search"

const inputStyle =
  "mt-2 w-full rounded-lg bg-gray-50 px-3 py-3 font-semibold text-[#05203c] outline-none focus:ring-2 focus:ring-blue-500"

const labelStyle = "block text-sm font-bold text-gray-600"

export default function SearchBar({ filters }: { filters: SearchFilters }) {
  return (
    <form
      action="/#destinations"
      method="GET"
      className="mt-10 space-y-4 rounded-2xl bg-white p-5 text-[#05203c] shadow-xl"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="search-destination" className={labelStyle}>
            Destination
          </label>

          <input
            id="search-destination"
            name="destination"
            type="search"
            placeholder="Où partir ?"
            defaultValue={filters.destination}
            className={inputStyle}
          />
        </div>

        <div>
          <label htmlFor="search-country" className={labelStyle}>
            Pays
          </label>

          <input
            id="search-country"
            name="country"
            type="search"
            placeholder="Tous les pays"
            defaultValue={filters.country}
            className={inputStyle}
          />
        </div>

        <div>
          <label htmlFor="search-departure" className={labelStyle}>
            Date de départ
          </label>

          <input
            id="search-departure"
            name="departureDate"
            type="date"
            defaultValue={filters.departureDate}
            className={inputStyle}
          />
        </div>

        <div>
          <label htmlFor="search-return" className={labelStyle}>
            Date de retour
          </label>

          <input
            id="search-return"
            name="returnDate"
            type="date"
            defaultValue={filters.returnDate}
            className={inputStyle}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="search-adults" className={labelStyle}>
            Adultes
          </label>

          <input
            id="search-adults"
            name="adults"
            type="number"
            min="1"
            step="1"
            placeholder="Tous"
            defaultValue={filters.adults}
            className={inputStyle}
          />
        </div>

        <div>
          <label htmlFor="search-children" className={labelStyle}>
            Enfants
          </label>

          <input
            id="search-children"
            name="children"
            type="number"
            min="0"
            step="1"
            placeholder="Tous"
            defaultValue={filters.children}
            className={inputStyle}
          />
        </div>

        <div>
          <label htmlFor="search-rooms" className={labelStyle}>
            Chambres
          </label>

          <input
            id="search-rooms"
            name="rooms"
            type="number"
            min="1"
            step="1"
            placeholder="Toutes"
            defaultValue={filters.rooms}
            className={inputStyle}
          />
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            className="w-full rounded-xl bg-[#0062e3] px-5 py-4 font-bold text-white transition hover:bg-blue-700"
          >
            Rechercher
          </button>
        </div>
      </div>

      <Link
        href="/"
        className="inline-block text-sm font-semibold text-blue-600 hover:underline"
      >
        Réinitialiser les filtres
      </Link>
    </form>
  )
}
