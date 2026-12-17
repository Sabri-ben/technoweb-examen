export type SearchFilters = {
  destination: string
  country: string
  departureDate: string
  returnDate: string
  adults: string
  children: string
  rooms: string
}

export type RawSearchParams = Record<string, string | string[] | undefined>

function readText(value: unknown): string {
  return typeof value === "string" ? value.trim() : ""
}

function readNumber(value: unknown, min: number): string {
  const text = readText(value)

  if (!/^\d+$/.test(text)) {
    return ""
  }

  const number = Number(text)

  return Number.isInteger(number) && number >= min && number <= 2147483647
    ? String(number)
    : ""
}

function readDate(value: unknown): string {
  const text = readText(value)

  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    return ""
  }

  const date = new Date(text + "T00:00:00Z")

  return !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === text &&
    !text.startsWith("0000")
    ? text
    : ""
}

export function readFilters(params: RawSearchParams): SearchFilters {
  return {
    destination: readText(params.destination),
    country: readText(params.country),
    departureDate: readDate(params.departureDate),
    returnDate: readDate(params.returnDate),
    adults: readNumber(params.adults, 1),
    children: readNumber(params.children, 0),
    rooms: readNumber(params.rooms, 1),
  }
}
