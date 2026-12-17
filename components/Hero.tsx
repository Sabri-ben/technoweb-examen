import SearchBar from "@/components/SearchBar"
import type { SearchFilters } from "@/lib/search"

export default function Hero({ filters }: { filters: SearchFilters }) {
  return (
    <section className="bg-[#05203c] text-white">
      <div className="mx-auto max-w-7xl px-6 pb-16 pt-12">
        <p className="mb-5 text-sm font-bold uppercase tracking-widest text-blue-300">
          Votre prochaine aventure commence ici
        </p>

        <h1 className="max-w-4xl text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">
          Trouvez votre prochaine
          <span className="block text-blue-400">destination.</span>
        </h1>

        <p className="mt-5 text-lg text-blue-100">
          Explorez le monde et trouvez le voyage qui vous correspond.
        </p>

        <SearchBar filters={filters} />
      </div>
    </section>
  )
}
