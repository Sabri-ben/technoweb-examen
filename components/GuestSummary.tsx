type GuestSummaryProps = {
  adults: number
  childCount: number
  rooms: number
}

export default function GuestSummary({
  adults,
  childCount,
  rooms,
}: GuestSummaryProps) {
  return (
    <div className="grid grid-cols-2 gap-3 rounded-xl bg-blue-50 p-4">
      <div>
        <p className="text-sm text-gray-500">Voyageurs</p>

        <p className="text-xl font-extrabold text-[#05203c]">
          {adults + childCount}
        </p>

        <p className="mt-1 text-xs text-gray-600">
          {adults} adulte(s), {childCount} enfant(s)
        </p>
      </div>

      <div className="border-l border-blue-200 pl-4">
        <p className="text-sm text-gray-500">Chambres</p>

        <p className="text-xl font-extrabold text-[#05203c]">{rooms}</p>
      </div>
    </div>
  )
}
