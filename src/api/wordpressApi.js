import { normalizeEvent } from "../utils/eventUtils"

const BASE_URL = import.meta.env.VITE_WORDPRESS_API_URL

// Fetch data from the WordPress REST API
async function fetchFromWordPress(endpoint) {
  const response = await fetch(`${BASE_URL}${endpoint}`)

  if (!response.ok) {
    throw new Error(
      `Kunde inte hämta data från ${endpoint}, Status: ${response.status}`
    )
  }

  return response.json()
}



// Fetch all pages from a paginated WordPress REST API endpoint
async function fetchAllFromWordPress(endpoint) {
  const allItems = []

  let page = 1
  let totalPages

  do {
    const separator = endpoint.includes("?") ? "&" : "?"

    const response = await fetch(
      `${BASE_URL}${endpoint}${separator}per_page=100&page=${page}`
    )

    if (!response.ok) {
      throw new Error(
        `Kunde inte hämta data från ${endpoint}, Status: ${response.status}`
      )
    }

    const items = await response.json()

    allItems.push(...items)

    totalPages = Number(
      response.headers.get("X-WP-TotalPages") || 1
    )

    page++
  } while (page <= totalPages)

  return allItems
}



// Fetch FAQs
export function getFAQs() {
  return fetchFromWordPress("/faq")
}


// Fetch events
export async function getEvents() {
  const events = await fetchAllFromWordPress(
    "/event?acf_format=standard"
  )

  return events.map(normalizeEvent)
}


// Fetch event categories
export function getEventCategories() {
  return fetchAllFromWordPress("/event_category")
}


// Fetch an individual event by slug
export async function getEventBySlug(slug) {
  const events = await fetchFromWordPress(
    `/event?slug=${encodeURIComponent(slug)}&acf_format=standard`
  )

  return events.map(normalizeEvent)
}