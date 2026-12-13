
import { useEffect, useState } from "react"
import { Link, useParams } from "react-router"

import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CalendarPlus,
  MapPin,
  Backpack,
  Users,
  Wallet,
  Share2,
  Check,
  History,
} from "lucide-react"

import Header from "../components/Header"
import Footer from "../components/Footer"

import {
  getEventBySlug,
  getEventCategories,
} from "../api/wordpressApi"

import {
  formatEventDetailsDate,
  decodeHtmlEntities,
  isPastEvent,
  parseEventDate,
} from "../utils/eventUtils"

import {
  downloadEventCalendar,
} from "../utils/calendarUtils"

function EventDetailsPage() {
  const { slug } = useParams()

  const [event, setEvent] = useState(null)
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [shareStatus, setShareStatus] = useState("")
  const [calendarError, setCalendarError] = useState("")

  // Fetch the selected event and categories
  useEffect(() => {
    let ignore = false

    async function fetchEvent() {
      setCalendarError("")
      setLoading(true)
      setError(null)
      setEvent(null)
      setShareStatus("")

      try {
        const [eventsData, categoriesData] = await Promise.all([
          getEventBySlug(slug),
          getEventCategories(),
        ])

        const selectedEvent = eventsData.find(
          (item) =>
            item.slug === slug &&
            item.acf?.show_on_event_page === true
        )

        if (!ignore) {
          setEvent(selectedEvent || null)
          setCategories(categoriesData)
        }

      } catch (error) {
        console.error("Could not fetch event:", error)

        if (!ignore) {
          setError(
            "Det gick inte att hämta eventet. Försök igen senare."
          )
        }

      } finally {
        if (!ignore) {
          setLoading(false)
        }
      }
    }

    fetchEvent()

    return () => {
      ignore = true
    }
  }, [slug])


  const acf = event?.acf || {}

  const isCancelled = acf.is_cancelled === true
  const isPast = event ? isPastEvent(event) : false
  const image = acf.event_image

  const eventDate = event
    ? formatEventDetailsDate(event)
    : null

  const canAddToCalendar =
    !isCancelled &&
    !isPast &&
    Boolean(parseEventDate(acf.event_date))

  const canRegister =
  !isCancelled &&
  !isPast &&
  Boolean(acf.registration_url)

  const hasPrice =
    acf.price !== null &&
    acf.price !== undefined &&
    acf.price !== ""

  const eventCategories = categories.filter((category) =>
    event?.event_category?.includes(category.id)
  )

  const hasPracticalInfo =
    acf.location ||
    acf.address ||
    acf.bring ||
    acf.limited_places ||
    hasPrice ||
    acf.price_info ||
    acf.payment_info ||
    canRegister


  // Share the event or copy its URL to the clipboard
  async function handleShareEvent() {
    if (!event) {
      return
    }

    setShareStatus("")

    const shareData = {
      title: decodeHtmlEntities(event.title.rendered),
      url: window.location.href,
    }

    // Use native sharing when available
    if (navigator.share) {
      try {
        await navigator.share(shareData)
        return
      } catch (error) {
        // Do nothing if the user cancels sharing
        if (error.name === "AbortError") {
          return
        }
      }
    }

    // Fall back to copying the event URL
    try {
      await navigator.clipboard.writeText(shareData.url)
      setShareStatus("copied")
    } catch (error) {
      console.error("Could not share event:", error)
      setShareStatus("error")
    }
  }


  // Add the event to the user's calendar
  function handleAddToCalendar() {
    if (!event || !canAddToCalendar) {
      return
    }

    setCalendarError("")

    try {
      downloadEventCalendar(
        event,
        window.location.href
      )
    } catch (error) {
      console.error("Could not create calendar file:", error)

      setCalendarError(
        "Det gick inte att skapa kalenderfilen. Försök igen senare."
      )
    }
  }


  return (
    <main className="min-h-screen bg-[var(--bg)] p-3">

      <div className="mx-auto max-w-[1200px] overflow-hidden rounded-2xl bg-[var(--surface)]">

        <Header />

        <section className="px-6 py-10 sm:px-10 md:p-16">

          {/* Back to events */}
          <Link
            to="/event"
            className="inline-flex items-center gap-2 text-sm font-bold uppercase transition hover:underline"
          >
            <ArrowLeft size={18} />
            Tillbaka till alla event
          </Link>

          {/* Loading state */}
          {loading ? (
            <p className="mt-10 text-lg text-black/60">
              Laddar event...
            </p>

          ) : error ? (
            /* Error state */
            <p role="alert" className="mt-10 font-medium text-red-700">
              {error}
            </p>

          ) : !event ? (
            /* Event not found */
            <div className="mt-10">

              <h1 className="text-4xl font-black uppercase">
                Eventet hittades inte
              </h1>

              <p className="mt-4 text-black/70">
                Eventet finns inte eller är inte längre publicerat.
              </p>

            </div>

          ) : (
            <article className="mt-10">

              {/* Event categories */}
              {eventCategories.length > 0 && (
                <div className="mb-5 flex flex-wrap gap-2">

                  {eventCategories.map((category) => (
                    <span
                      key={category.id}
                      className="rounded-full border-2 border-black px-4 py-1 text-xs font-bold uppercase"
                    >
                      {category.name}
                    </span>
                  ))}

                </div>
              )}

              {/* Event title */}
              <h1 className="text-[clamp(2.5rem,10vw,3.75rem)] font-black uppercase leading-none tracking-tight">
                {decodeHtmlEntities(event.title.rendered)}
              </h1>


              {/* Event date and status */}
              <div className="mt-6 flex flex-col items-stretch gap-4 lg:flex-row">

                {/* Date and time */}
                <div className="inline-flex max-w-full shrink-0 items-center gap-3 self-start rounded-xl border border-black/20 px-4 py-3 sm:px-5 sm:py-4 lg:self-stretch">

                  <CalendarDays
                    size={24}
                    aria-hidden="true"
                    className="shrink-0 text-black/80"
                  />

                  <div>
                    <p className="text-lg font-bold leading-snug text-black sm:text-xl">
                      {eventDate.date}
                    </p>

                    {eventDate.time && (
                      <p className="mt-1 text-sm leading-relaxed text-black/70 sm:text-base">
                        {eventDate.time}
                      </p>
                    )}
                  </div>

                </div>

                {/* Cancelled event */}
                {isCancelled && (
                  <div
                    role="status"
                    className="flex flex-1 items-center rounded-xl border-2 border-red-500 bg-red-100 p-5 text-red-800"
                  >
                    <div>
                      <h2 className="font-black uppercase">
                        Eventet är inställt
                      </h2>

                      <p className="mt-2 text-sm leading-relaxed sm:text-base">
                        Det här eventet kommer inte att genomföras
                        som planerat.
                      </p>
                    </div>
                  </div>
                )}

                {/* Past event */}
                {isPast && !isCancelled && (
                  <div
                    role="status"
                    className="flex flex-1 items-center gap-3 rounded-xl border border-black/15 bg-black/5 p-5 text-black/80"
                  >
                    <History
                      size={24}
                      aria-hidden="true"
                      className="shrink-0"
                    />

                    <div>
                      <h2 className="font-black uppercase">
                        Eventet är avslutat
                      </h2>

                      <p className="mt-2 text-sm leading-relaxed sm:text-base">
                        Det här eventet har redan ägt rum.
                        Informationen finns kvar för dig som vill läsa mer.
                      </p>
                    </div>
                  </div>
                )}

              </div>


              {/* Event image */}
              {image?.url && (
                <div className="mt-8 overflow-hidden rounded-2xl">

                  <img
                    src={image.sizes?.["1536x1536"] || image.url}
                    alt={image.alt || decodeHtmlEntities(event.title.rendered)}
                    className="aspect-video w-full object-cover"
                  />

                </div>
              )}


              {/* Event content */}
              <div
                className={`mt-10 grid items-start gap-8 ${
                  hasPracticalInfo
                    ? "lg:grid-cols-[1.5fr_1fr]"
                    : "grid-cols-1"
                }`}
              >

                {/* Event description */}
                <div>

                  <h2 className="text-3xl font-black uppercase">
                    Om eventet
                  </h2>

                  {acf.short_description && (
                    <p className="mt-5 whitespace-pre-line text-lg font-medium leading-relaxed text-black/80">
                      {acf.short_description}
                    </p>
                  )}

                  {acf.full_description && (
                    <div className="mt-6 whitespace-pre-line text-base leading-relaxed text-black/80 sm:text-lg">
                      {acf.full_description}
                    </div>
                  )}

                  {/* Event actions */}
                  <div className="mt-8 flex flex-wrap items-center gap-3">

                    {/* Add to calendar */}
                    {canAddToCalendar && (
                      <button
                        type="button"
                        onClick={handleAddToCalendar}
                        className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-transparent bg-[var(--lime)] px-5 py-3 text-sm font-black uppercase text-black transition duration-300 hover:-translate-y-1 hover:shadow-[0_0_24px_var(--lime)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
                      >
                        <CalendarPlus size={18} aria-hidden="true" />

                        Lägg till i kalendern
                      </button>
                    )}

                    {/* Share event */}
                    <button
                      type="button"
                      onClick={handleShareEvent}
                      className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-black px-5 py-3 text-sm font-black uppercase text-black transition duration-300 hover:bg-black hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
                    >
                      {shareStatus === "copied" ? (
                        <Check size={18} aria-hidden="true" />
                      ) : (
                        <Share2 size={18} aria-hidden="true" />
                      )}

                      {shareStatus === "copied"
                        ? "Länk kopierad"
                        : "Dela event"}
                    </button>

                  </div>

                  {/* Share feedback */}
                  <p
                    aria-live="polite"
                    className="mt-3 text-sm font-medium text-black/70"
                  >
                    {shareStatus === "copied" &&
                      "Eventlänken har kopierats."}

                    {shareStatus === "error" &&
                      "Det gick inte att dela eventet. Du kan kopiera länken från adressfältet."}
                  </p>


                  {/* Calendar feedback */}
                  <p
                    aria-live="polite"
                    className="text-sm font-medium text-red-700"
                  >
                    {calendarError}
                  </p>

                </div>

                {/* Practical information */}
                {hasPracticalInfo && (
                  <aside className="rounded-2xl bg-[var(--surface-dark)] p-6 text-white sm:p-8">

                    <h2 className="text-2xl font-black uppercase">
                      Praktisk information
                    </h2>

                    <div className="mt-6 space-y-6">

                      {/* Location and address */}
                      {(acf.location || acf.address) && (
                        <div className="flex items-start gap-3">

                          <MapPin
                            size={22}
                            className="shrink-0 text-[var(--lime)]"
                          />

                          <div>
                            <h3 className="font-black uppercase">
                              Plats
                            </h3>

                            {acf.location && (
                              <p className="mt-2 text-white/85">
                                {acf.location}
                              </p>
                            )}

                            {acf.address && (
                              <p className="mt-1 whitespace-pre-line text-white/70">
                                {acf.address}
                              </p>
                            )}
                          </div>

                        </div>
                      )}

                      {/* What to bring */}
                      {acf.bring && (
                        <div className="flex items-start gap-3">

                          <Backpack
                            size={22}
                            className="shrink-0 text-[var(--lime)]"
                          />

                          <div>
                            <h3 className="font-black uppercase">
                              Ta med
                            </h3>

                            <p className="mt-2 whitespace-pre-line text-white/85">
                              {acf.bring}
                            </p>
                          </div>

                        </div>
                      )}

                      {/* Limited places */}
                      {acf.limited_places && (
                        <div className="flex items-start gap-3">

                          <Users
                            size={22}
                            className="shrink-0 text-[var(--lime)]"
                          />

                          <div>
                            <h3 className="font-black uppercase">
                              Antal platser
                            </h3>

                            <p className="mt-2 text-white/85">
                              Begränsat antal platser
                            </p>
                          </div>

                        </div>
                      )}

                      {/* Price and payment */}
                      {(hasPrice ||
                        acf.price_info ||
                        acf.payment_info) && (
                        <div className="flex items-start gap-3">

                          <Wallet
                            size={22}
                            className="shrink-0 text-[var(--lime)]"
                          />

                          <div>
                            <h3 className="font-black uppercase">
                              Pris och betalning
                            </h3>

                            {hasPrice && (
                              <p className="mt-2 text-lg font-bold">
                                {Number(acf.price) === 0
                                  ? "Gratis"
                                  : `${acf.price} kr`}
                              </p>
                            )}

                            {acf.price_info && (
                              <p className="mt-3 whitespace-pre-line text-white/85">
                                {acf.price_info}
                              </p>
                            )}

                            {acf.payment_info && (
                              <p className="mt-3 whitespace-pre-line text-white/70">
                                {acf.payment_info}
                              </p>
                            )}
                          </div>

                        </div>
                      )}

                    </div>

                    {/* Registration */}
                    {canRegister && (
                      <a
                        href={acf.registration_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-8 inline-flex items-center gap-3 rounded-xl bg-[var(--lime)] px-6 py-4 text-sm font-black uppercase text-black transition duration-300 hover:-translate-y-1 hover:shadow-[0_0_24px_var(--lime)]"
                      >
                        Anmäl dig
                        <ArrowRight size={20} />
                      </a>
                    )}

                  </aside>
                )}

              </div>

            </article>
          )}

        </section>

      </div>

      <div className="mx-auto mt-3 max-w-[1200px]">
        <Footer />
      </div>

    </main>
  )
}

export default EventDetailsPage
