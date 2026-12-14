
import { useEffect, useState } from "react"

import Header from "../components/Header"
import Footer from "../components/Footer"
import EventCard from "../components/EventCard"
import EventFilters from "../components/EventFilters"

import {
  getEvents,
  getEventCategories,
} from "../api/wordpressApi"

import {
  sortEventsByDate,
  getEventMonths,
  getAvailableMonths,
  isPastEvent,
  getEventEndDateTime,
} from "../utils/eventUtils"

function EventsPage() {
  const [events, setEvents] = useState([])
  const [categories, setCategories] = useState([])

  const [selectedMonth, setSelectedMonth] = useState("all")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [selectedStatus, setSelectedStatus] = useState("upcoming")

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Fetch events and categories from WordPress
  useEffect(() => {
    let ignore = false

    async function fetchEvents() {
      try {
        const [eventsData, categoriesData] = await Promise.all([
          getEvents(),
          getEventCategories(),
        ])

        const visibleEvents = eventsData.filter(
          (event) => event.acf?.show_on_event_page === true
        )

        if (!ignore) {
          setEvents(sortEventsByDate(visibleEvents))
          setCategories(categoriesData)
        }

      } catch (error) {
        console.error("Could not fetch events:", error)

        if (!ignore) {
          setError(
            "Det gick inte att hämta event. Försök igen senare."
          )
        }

      } finally {
        if (!ignore) {
          setLoading(false)
        }
      }
    }

    fetchEvents()

    return () => {
      ignore = true
    }
  }, [])


  // Filter events by status
  const now = new Date()

  const statusEvents = events.filter((event) => {
    if (selectedStatus === "all") {
      return true
    }

    if (selectedStatus === "past") {
      return isPastEvent(event, now)
    }

    return !isPastEvent(event, now)
  })


  // Separate upcoming and past events
  const upcomingEvents = statusEvents.filter(
    (event) => !isPastEvent(event, now)
  )

  const pastEvents = statusEvents.filter(
    (event) => isPastEvent(event, now)
  )

  // Sort upcoming events by nearest date first
  const sortedUpcomingEvents = sortEventsByDate(upcomingEvents)

  // Sort past events by most recently ended first
  const sortedPastEvents = [...pastEvents].sort(
    (a, b) =>
      getEventEndDateTime(b).getTime() -
      getEventEndDateTime(a).getTime()
  )

  // Combine upcoming and past events
  const sortedEvents = [
    ...sortedUpcomingEvents,
    ...sortedPastEvents,
  ]


  // Generate available months for the selected status
  const months = getAvailableMonths(sortedEvents)

  
  // Filter events by month and category
  const filteredEvents = sortedEvents.filter((event) => {
    const matchesMonth =
      selectedMonth === "all" ||
      getEventMonths(event).includes(selectedMonth)

    const matchesCategory =
      selectedCategory === "all" ||
      event.event_category?.includes(Number(selectedCategory))

    return matchesMonth && matchesCategory
  })


  // Change event status and reset the month filter
  function handleStatusChange(status) {
    setSelectedStatus(status)
    setSelectedMonth("all")
  }

  // Reset all filters
  function resetFilters() {
    setSelectedMonth("all")
    setSelectedCategory("all")
    setSelectedStatus("upcoming")
  }

  return (
    <main className="min-h-screen bg-[var(--bg)] p-3">

      <div className="mx-auto max-w-[1200px] overflow-hidden rounded-2xl bg-[var(--surface)]">

        <Header />

        <section className="px-6 py-10 sm:px-10 md:p-16">

          {/* Page heading */}
          <div className="max-w-3xl">

            <h1 className="text-[clamp(2.5rem,10vw,3.75rem)] font-black uppercase leading-none tracking-tight">
              Event & aktiviteter
            </h1>

            <p className="mt-6 text-base leading-relaxed text-black/80 sm:text-lg">
              Här hittar du Cykelkökets event, workshops,
              cykelturer och gemensamma aktiviteter.
              Hitta något som passar dig och kom och cykla,
              meka och umgås med oss!
            </p>

          </div>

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

          ) : (
            <>
              {/* Event filters */}
              <div className="mt-10">
                <EventFilters
                  months={months}
                  categories={categories}
                  selectedMonth={selectedMonth}
                  selectedCategory={selectedCategory}
                  selectedStatus={selectedStatus}
                  onMonthChange={setSelectedMonth}
                  onCategoryChange={setSelectedCategory}
                  onStatusChange={handleStatusChange}
                  onReset={resetFilters}
                  eventCount={filteredEvents.length}
                />
              </div>

              {/* Event grid */}
              {filteredEvents.length > 0 ? (
                <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">

                  {filteredEvents.map((event) => (
                    <EventCard
                      key={event.id}
                      event={event}
                      categories={categories}
                    />
                  ))}

                </div>

              ) : (
                /* Empty state */
                <div className="mt-8 rounded-2xl border-2 border-dashed border-black/15 px-6 py-12 text-center">

                  <h2 className="text-xl font-black uppercase">
                    Inga event hittades
                  </h2>

                  <p className="mt-3 text-black/70">
                    {events.length === 0
                      ? "När vi har nya event och aktiviteter publiceras de här."
                      : "Inga event matchar din filtrering. Prova att ändra dina filter."}
                  </p>

                  {events.length > 0 && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="mt-6 rounded-xl bg-[var(--lime)] px-6 py-3 font-black uppercase text-black transition hover:-translate-y-1"
                    >
                      Visa alla event
                    </button>
                  )}

                </div>
              )}
            </>
          )}

        </section>

      </div>

      <div className="mx-auto mt-3 max-w-[1200px]">
        <Footer />
      </div>

    </main>
  )
}

export default EventsPage
