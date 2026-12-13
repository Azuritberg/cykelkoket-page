
import { SlidersHorizontal, RotateCcw } from "lucide-react"

function EventFilters({
  months = [],
  categories = [],
  selectedMonth,
  selectedCategory,
  selectedStatus,
  onMonthChange,
  onCategoryChange,
  onStatusChange,
  onReset,
  eventCount = 0,
}) {
  const hasActiveFilters =
    selectedMonth !== "all" ||
    selectedCategory !== "all" ||
    selectedStatus !== "upcoming"

  return (
    <div className="rounded-2xl border-2 border-black/10 bg-white/30 p-5 sm:p-6">

      {/* Filter heading */}
      <div className="flex items-center gap-2">
        <SlidersHorizontal size={20} />

        <h2 className="text-lg font-black uppercase">
          Filtrera event
        </h2>
      </div>

      {/* Filter controls */}
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

        {/* Month filter */}
        <div>
          <label
            htmlFor="event-month"
            className="mb-2 block text-sm font-bold uppercase"
          >
            Månad
          </label>

          <select
            id="event-month"
            value={selectedMonth}
            onChange={(e) => onMonthChange(e.target.value)}
            className="w-full cursor-pointer rounded-xl border-2 border-black/10 bg-white/50 p-3 font-medium outline-none transition focus:border-[var(--lime)]"
          >
            <option value="all">
              Alla månader
            </option>

            {months.map((month) => (
              <option
                key={month.value}
                value={month.value}
              >
                {month.label}
              </option>
            ))}
          </select>
        </div>

        {/* Category filter */}
        <div>
          <label
            htmlFor="event-category"
            className="mb-2 block text-sm font-bold uppercase"
          >
            Eventkategori
          </label>

          <select
            id="event-category"
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="w-full cursor-pointer rounded-xl border-2 border-black/10 bg-white/50 p-3 font-medium outline-none transition focus:border-[var(--lime)]"
          >
            <option value="all">
              Alla kategorier
            </option>

            {categories.map((category) => (
              <option
                key={category.id}
                value={category.id}
              >
                {category.name}
              </option>
            ))}
          </select>
        </div>

        {/* Status filter */}
        <div>
          <label
            htmlFor="event-status"
            className="mb-2 block text-sm font-bold uppercase"
          >
            Status
          </label>

          <select
            id="event-status"
            value={selectedStatus}
            onChange={(e) => onStatusChange(e.target.value)}
            className="w-full cursor-pointer rounded-xl border-2 border-black/10 bg-white/50 p-3 font-medium outline-none transition focus:border-[var(--lime)]"
          >
            <option value="upcoming">
              Kommande event
            </option>

            <option value="past">
              Tidigare event
            </option>

            <option value="all">
              Alla event
            </option>
          </select>
        </div>

      </div>

      {/* Results and reset */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">

        <p
          className="text-sm font-medium text-black/60"
          aria-live="polite"
        >
          {eventCount} event
        </p>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-2 text-sm font-bold uppercase transition hover:underline"
          >
            <RotateCcw size={16} />
            Återställ filter
          </button>
        )}

      </div>

    </div>
  )
}

export default EventFilters
