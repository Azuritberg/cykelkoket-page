import { useEffect, useState } from "react"
import { ChevronDown, ArrowRight } from "lucide-react"
import { Link } from "react-router"
import { getEvents } from "../api/wordpressApi"
import {
  formatEventDate,
  isPastEvent,
  decodeHtmlEntities
} from "../utils/eventUtils"

function EventCalendar() {
  const [events, setEvents] = useState([])
  const [openEvent, setOpenEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    getEvents()
      .then((data) => {
        const sortedEvents = data
          .filter((event) => event.acf?.show_on_home)
          .sort((a, b) => {
            return (a.acf?.order_number || 0) - (b.acf?.order_number || 0)
          })

        setEvents(sortedEvents)
      })
      .catch(console.error)
      .finally(() => {
        setLoading(false)
      })
  }, [])

    // Update current time every minute
    useEffect(() => {
      const updateTime = () => {
        setNow(new Date())
      }

      const intervalId = setInterval(updateTime, 60_000)

      // Update time when returning to the browser tab
      document.addEventListener("visibilitychange", updateTime)

      return () => {
        clearInterval(intervalId)
        document.removeEventListener("visibilitychange", updateTime)
      }
    }, [])

    // Hide events that have already ended
    const visibleEvents = events.filter(
      (event) => !isPastEvent(event, now)
    )


  return (
    <section className="relative min-h-[520px] overflow-hidden rounded-2xl bg-[var(--surface-dark)] px-6 py-8 text-white sm:px-8 sm:py-10">
      <h2 className="text-[2.5rem] font-black uppercase leading-none sm:text-[3.2rem]">
        <span>Nyheter</span> 
        <span className="ml-3 text-white">|</span>
        <span className="block text-[var(--lime)] md:ml-3 md:inline">Event</span>
      </h2>

      <div className="relative mt-8">
        {loading ? (
          <p className="text-base text-white/60">
            Laddar event...
          </p>
        ) : visibleEvents.length === 0 ? (
          <div className="py-8">
            <p className="max-w-md text-base leading-relaxed text-white/70 sm:text-lg">
              Här publicerar vi aktuella nyheter, event och aktiviteter. På vår eventsida kan du även ta del av både kommande och tidigare event.
            </p>
          </div>
        ) : (
          <>
            <div className="hide-scrollbar max-h-[520px] space-y-4 overflow-y-auto pb-12">
            {visibleEvents.map((event) => {
              const isOpen = openEvent === event.id
              const acf = event.acf || {}

              const isCancelled = acf.is_cancelled === true
              const hasEventPage = acf.show_on_event_page === true

                return (
                  <article
                    key={event.id}
                    className="rounded-xl border border-[var(--lime)] bg-black/20 p-5 backdrop-blur-sm"
                  >
                    <button
                      onClick={() => setOpenEvent(isOpen ? null : event.id)}
                      className="flex w-full items-start justify-between gap-4 text-left"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">

                          <p className="font-black uppercase text-white">
                            {decodeHtmlEntities(event.title.rendered)}
                          </p>

                          {/* Cancelled event */}
                          {isCancelled && (
                            <span className="text-xs font-bold uppercase text-red-400">
                              Inställt
                            </span>
                          )}

                        </div>

                        <p className="mt-2 text-white/70">
                          {formatEventDate(event)}
                        </p>
                      </div>

                      <ChevronDown
                        size={28}
                        strokeWidth={3}
                        className={`mt-1 shrink-0 text-[var(--lime)] transition-transform duration-300 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    <div
                      className={`overflow-hidden transition-all duration-300 ${
                        isOpen
                          ? "mt-4 max-h-[1200px] opacity-100"
                          : "max-h-0 opacity-0"
                      }`}
                    >
                      <div className="border-t border-white/15 pt-5">
                        {acf.short_description && (
                          <p className="text-sm leading-relaxed text-white sm:text-base">
                            {acf.short_description}
                          </p>
                        )}

                        {isOpen && hasEventPage && (
                          <Link
                            to={`/event/${event.slug}`}
                            className="mt-4 inline-flex items-center gap-2 font-semibold text-[var(--lime)] hover:underline"
                          >
                            Läs mer om eventet
                            <ArrowRight size={18} />
                          </Link>
                        )}

                        {acf.full_description && (
                          <div className="mt-6">
                            <h3 className="text-sm font-black uppercase tracking-wide text-[var(--lime)]">
                              Om eventet
                            </h3>

                            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-white/85 sm:text-base">
                              {acf.full_description}
                            </p>
                          </div>
                        )}

                        {(acf.location ||
                          acf.address ||
                          acf.bring ||
                          acf.limited_places) && (
                          <div className="mt-7 border-t border-white/15 pt-6">
                            <h3 className="text-sm font-black uppercase tracking-wide text-[var(--lime)]">
                              Det praktiska
                            </h3>

                            <div className="mt-4 space-y-4 text-sm leading-relaxed text-white/85 sm:text-base">
                              {(acf.location || acf.address) && (
                                <div>
                                  <p className="font-black text-white">
                                    Plats
                                  </p>

                                  {acf.location && (
                                    <p className="mt-1">
                                      {acf.location}
                                    </p>
                                  )}

                                  {acf.address && (
                                    <p className="text-white/65">
                                      {acf.address}
                                    </p>
                                  )}
                                </div>
                              )}

                              {acf.bring && (
                                <div>
                                  <p className="font-black text-white">
                                    Ta med
                                  </p>

                                  <p className="mt-1">
                                    {acf.bring}
                                  </p>
                                </div>
                              )}

                              {acf.limited_places && (
                                <p className="font-black text-[var(--lime)]">
                                  Begränsat antal platser
                                </p>
                              )}
                            </div>
                          </div>
                        )}

                        {(acf.price ||
                          acf.price_info ||
                          acf.payment_info) && (
                          <div className="mt-7 border-t border-white/15 pt-6">
                            <h3 className="text-sm font-black uppercase tracking-wide text-[var(--lime)]">
                              Pris & betalning
                            </h3>

                            {acf.price && (
                              <p className="mt-4 text-2xl font-black text-white">
                                {acf.price} kr
                              </p>
                            )}

                            {acf.price_info && (
                              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-white/85 sm:text-base">
                                {acf.price_info}
                              </p>
                            )}

                            {acf.payment_info && (
                              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-white/70 sm:text-base">
                                {acf.payment_info}
                              </p>
                            )}
                          </div>
                        )}

                      {!isCancelled && acf.registration_url && (
                        <div className="mt-7 px-4 pb-5 pt-2">
                          <a
                            href={acf.registration_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="
                              inline-flex rounded-xl
                              bg-[var(--lime)]
                              px-6 py-4
                              text-sm font-black uppercase text-black
                              transition-all duration-300
                              hover:-translate-y-1
                              hover:shadow-[0_0_24px_6px_rgba(200,255,40,0.28)]
                            "
                          >
                            Anmäl dig →
                          </a>
                        </div>
                      )}
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>

            <div className="pointer-events-none absolute bottom-0 left-0 h-16 w-full bg-gradient-to-t from-[var(--surface-dark)] via-[var(--surface-dark)]/80 to-transparent" />
          </>
        )}
      </div>

      <div className="mt-2">
        <Link
          to="/event"
          className="inline-flex items-center gap-2 font-bold text-[var(--lime)] hover:underline"
        >
          VISA ALLA EVENT
          <ArrowRight size={20} />
        </Link>
      </div>

    </section>
  )
}

export default EventCalendar


