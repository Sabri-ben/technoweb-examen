type GuestFieldsProps = {
  adults?: number
  childCount?: number
  rooms?: number
}

const inputStyle =
  "mt-2 w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-4 font-bold text-[#05203c] outline-none focus:ring-2 focus:ring-blue-500"

export default function GuestFields({
  adults = 2,
  childCount = 0,
  rooms = 1,
}: GuestFieldsProps) {
  return (
    <div className="grid gap-5 sm:grid-cols-3">
      <div>
        <label
          htmlFor="adults"
          className="block text-sm font-bold text-[#05203c]"
        >
          Adultes
        </label>

        <input
          id="adults"
          name="adults"
          type="number"
          min="1"
          step="1"
          defaultValue={adults}
          className={inputStyle}
          required
        />

        <p className="mt-2 text-xs text-gray-500">Nombre d&apos;adultes</p>
      </div>

      <div>
        <label
          htmlFor="children"
          className="block text-sm font-bold text-[#05203c]"
        >
          Enfants
        </label>

        <input
          id="children"
          name="children"
          type="number"
          min="0"
          step="1"
          defaultValue={childCount}
          className={inputStyle}
          required
        />

        <p className="mt-2 text-xs text-gray-500">Nombre d&apos;enfants</p>
      </div>

      <div>
        <label
          htmlFor="rooms"
          className="block text-sm font-bold text-[#05203c]"
        >
          Chambres
        </label>

        <input
          id="rooms"
          name="rooms"
          type="number"
          min="1"
          step="1"
          defaultValue={rooms}
          className={inputStyle}
          required
        />

        <p className="mt-2 text-xs text-gray-500">Nombre de chambres</p>
      </div>
    </div>
  )
}
