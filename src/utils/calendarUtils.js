import {
  parseEventDate,
  decodeHtmlEntities,
} from "./eventUtils"

// Escape special characters for the iCalendar format
function escapeCalendarText(value = "") {
  return String(value)
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
}

// Format a date as YYYYMMDD
function formatCalendarDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")

  return `${year}${month}${day}`
}

// Format a time as HHMMSS
function formatCalendarTime(time) {
  const digits = time.replaceAll(":", "")
  return digits.padEnd(6, "0")
}

// Format the current timestamp in UTC
function formatTimestamp(date) {
  return date.toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "")
}

// Fold long calendar lines according to the iCalendar format
function foldCalendarLine(line) {
  const encoder = new TextEncoder()
  const lines = []

  let current = ""

  for (const character of line) {
    if (encoder.encode(current + character).length > 75) {
      lines.push(current)
      current = " " + character
    } else {
      current += character
    }
  }

  lines.push(current)

  return lines.join("\r\n")
}

// Create iCalendar content from WordPress event data
export function createCalendarContent(event, eventUrl) {
  const acf = event.acf || {}

  const startDate = parseEventDate(acf.event_date)
  const endDate = parseEventDate(acf.event_end_date) || startDate

  if (!startDate) {
    throw new Error("Eventet saknar ett giltigt startdatum.")
  }

  const title = decodeHtmlEntities(event.title.rendered)

  const location = [
    acf.location,
    acf.address,
  ].filter(Boolean).join(", ")

  const description = [
    acf.short_description,
    acf.full_description,
    eventUrl,
  ].filter(Boolean).join("\n\n")

  const dateLines = []

  // Timed events
  if (acf.start_time) {
    const start = formatCalendarDate(startDate)
    const startTime = formatCalendarTime(acf.start_time)

    dateLines.push(
      `DTSTART;TZID=Europe/Stockholm:${start}T${startTime}`
    )

    if (acf.end_time) {
      const end = formatCalendarDate(endDate)
      const endTime = formatCalendarTime(acf.end_time)

      dateLines.push(
        `DTEND;TZID=Europe/Stockholm:${end}T${endTime}`
      )
    }

  } else {
    // All-day events
    const exclusiveEndDate = new Date(endDate)
    exclusiveEndDate.setDate(exclusiveEndDate.getDate() + 1)

    dateLines.push(
      `DTSTART;VALUE=DATE:${formatCalendarDate(startDate)}`,
      `DTEND;VALUE=DATE:${formatCalendarDate(exclusiveEndDate)}`
    )
  }

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Cykelkoket Malmo//Events//SV",
    "CALSCALE:GREGORIAN",

    // Swedish time zone and daylight saving time
    "BEGIN:VTIMEZONE",
    "TZID:Europe/Stockholm",

    "BEGIN:DAYLIGHT",
    "DTSTART:19960331T020000",
    "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU",
    "TZOFFSETFROM:+0100",
    "TZOFFSETTO:+0200",
    "TZNAME:CEST",
    "END:DAYLIGHT",

    "BEGIN:STANDARD",
    "DTSTART:19961027T030000",
    "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU",
    "TZOFFSETFROM:+0200",
    "TZOFFSETTO:+0100",
    "TZNAME:CET",
    "END:STANDARD",

    "END:VTIMEZONE",

    "BEGIN:VEVENT",
    `UID:event-${event.id}@cykelkoket.com`,
    `DTSTAMP:${formatTimestamp(new Date())}`,

    ...dateLines,

    `SUMMARY:${escapeCalendarText(title)}`,
    `DESCRIPTION:${escapeCalendarText(description)}`,
    `LOCATION:${escapeCalendarText(location)}`,
    `URL:${eventUrl}`,

    "END:VEVENT",
    "END:VCALENDAR",
  ]

  return lines.map(foldCalendarLine).join("\r\n") + "\r\n"
}

// Generate and download the calendar file
export function downloadEventCalendar(event, eventUrl) {
  const content = createCalendarContent(event, eventUrl)

  const blob = new Blob([content], {
    type: "text/calendar;charset=utf-8",
  })

  const url = URL.createObjectURL(blob)

  const link = document.createElement("a")

  link.href = url
  link.download = `${event.slug || "cykelkoket-event"}.ics`

  document.body.appendChild(link)
  link.click()
  link.remove()

  setTimeout(() => URL.revokeObjectURL(url), 1000)
}