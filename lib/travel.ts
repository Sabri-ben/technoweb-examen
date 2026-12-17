export function getTripDuration(departureDate: string, returnDate: string) {
  const departure = new Date(departureDate)
  const arrival = new Date(returnDate)

  return Math.round(
    (arrival.getTime() - departure.getTime()) / (1000 * 60 * 60 * 24),
  )
}

export function isBookingOpen(departureDate: string) {
  const today = new Date().toISOString().slice(0, 10)

  return today <= departureDate
}
