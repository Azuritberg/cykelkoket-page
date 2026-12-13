import { Link } from "react-router"
import { ArrowRight, CalendarDays } from "lucide-react"
import {
  formatEventDetailsDate,
  decodeHtmlEntities,
  isPastEvent,
} from "../utils/eventUtils"

function EventCard({ event, categories = [] }) {
  const acf = event.acf || {}

  const isCancelled = acf.is_cancelled === true
  const isPast = isPastEvent(event)
  const image = acf.event_image

  const eventDate = formatEventDetailsDate(event)

  const eventCategories = categories.filter((category) =>
    event.event_category?.includes(category.id)
  )

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl bg-[var(--surface-dark)] text-white">

      {/* Eventbild */}
      {image?.url && (
        <div className="aspect-video overflow-hidden">
          <img
            src={image.sizes?.medium_large || image.url}
            alt={image.alt || event.title.rendered}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        </div>
      )}

      {/* Eventinformation */}
      <div className="flex flex-1 flex-col p-6">

        {/* Event categories and status */}
        {(eventCategories.length > 0 || isCancelled || isPast) && (
          <div className="mb-4 flex flex-wrap items-center gap-2">

            {/* Event categories */}
            {eventCategories.map((category) => (
              <span
                key={category.id}
                className="rounded-full border border-[var(--lime)] px-3 py-1 text-xs font-bold uppercase text-[var(--lime)]"
              >
                {category.name}
              </span>
            ))}

            {/* Cancelled event */}
            {isCancelled && (
              <span className="text-xs font-bold uppercase text-red-400">
                Inställt
              </span>
            )}

            {/* Past event */}
            {isPast && !isCancelled && (
              <span className="text-xs font-bold uppercase text-white/60">
                Avslutat
              </span>
            )}

          </div>
        )}

        {/* Titel */}
        <h2 className="text-2xl font-black uppercase leading-tight sm:text-3xl">
          {decodeHtmlEntities(event.title.rendered)}
        </h2>

        {/* Datum och tid */}
        <div className="mt-4 flex items-start gap-3">

          <CalendarDays
            size={18}
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-white/70"
          />

          <div>
            <p className="text-sm font-medium text-white/90">
              {eventDate.date}
            </p>

            {eventDate.time && (
              <p className="mt-1 text-sm leading-relaxed text-white/70">
                {eventDate.time}
              </p>
            )}
          </div>

        </div>

        {/* Kort beskrivning */}
        {acf.short_description && (
          <p className="mt-5 text-base leading-relaxed text-white/85">
            {acf.short_description}
          </p>
        )}

        {/* Länk till enskilt event */}
        <div className="mt-auto pt-6">
          <Link
            to={`/event/${event.slug}`}
            className="inline-flex items-center gap-2 font-bold text-[var(--lime)] hover:underline"
          >
            Läs mer om eventet
            <ArrowRight size={20} />
          </Link>
        </div>

      </div>
    </article>
  )
}

export default EventCard