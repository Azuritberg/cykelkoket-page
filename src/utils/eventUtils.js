
// Convert an ACF date (YYYYMMDD) into a JavaScript Date
export function parseEventDate(rawDate) {
  if (!rawDate || !/^\d{8}$/.test(rawDate)) {
    return null
  }

  const year = Number(rawDate.slice(0, 4))
  const month = Number(rawDate.slice(4, 6))
  const day = Number(rawDate.slice(6, 8))

  const date = new Date(year, month - 1, day)

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null
  }

  return date
}

// Format a date using Swedish weekday and date
export function formatDate(rawDate) {
  const date = parseEventDate(rawDate)

  if (!date) {
    return ""
  }

  const weekday = date.toLocaleDateString("sv-SE", {
    weekday: "long",
  })

  const formattedWeekday =
    weekday.charAt(0).toUpperCase() + weekday.slice(1)

  return `${formattedWeekday} ${date.getDate()}/${date.getMonth() + 1}`
}

// Format a time (HH:mm:ss) into HH:mm
export function formatTime(time) {
  return time ? time.slice(0, 5) : ""
}

// Format the complete event date and time
export function formatEventDate(event) {
  const acf = event.acf || {}

  const startDate = formatDate(acf.event_date)
  const endDate = formatDate(acf.event_end_date)

  const startTime = formatTime(acf.start_time)
  const endTime = formatTime(acf.end_time)

  if (!startDate) {
    return "Kommer snart"
  }

  // Events spanning multiple days
  if (endDate && acf.event_end_date !== acf.event_date) {
    const start = startTime
      ? `${startDate} kl. ${startTime}`
      : startDate

    const end = endTime
      ? `${endDate} kl. ${endTime}`
      : endDate

    return `${start} – ${end}`
  }

  // Events with a start and end time
  if (startTime && endTime) {
    return `${startDate} · ${startTime}–${endTime}`
  }

  // Events with only a start time
  if (startTime) {
    return `${startDate} · ${startTime}`
  }

  // Events without a specified time
  return startDate
}



// Format date and time separately for the event details page
export function formatEventDetailsDate(event) {
  const acf = event.acf || {}

  const start = parseEventDate(acf.event_date)
  const end = parseEventDate(acf.event_end_date)

  const startTime = formatTime(acf.start_time)
  const endTime = formatTime(acf.end_time)

  if (!start) {
    return {
      date: "Kommer snart",
      time: "",
    }
  }

  const formatFullDate = (date) =>
    date.toLocaleDateString("sv-SE", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })

  const formatWeekday = (date) =>
    date.toLocaleDateString("sv-SE", {
      weekday: "long",
    })

  // Events spanning multiple days
  if (end && end.getTime() > start.getTime()) {
    const sameYear =
      start.getFullYear() === end.getFullYear()

    const sameMonth =
      sameYear && start.getMonth() === end.getMonth()

    let date

    if (sameMonth) {
      date = `${start.getDate()}–${formatFullDate(end)}`
    } else {
      date = `${formatFullDate(start)} – ${formatFullDate(end)}`
    }

    const time = [
      startTime
        ? `Start ${formatWeekday(start)} ${startTime}`
        : "",
      endTime
        ? `Slut ${formatWeekday(end)} ${endTime}`
        : "",
    ].filter(Boolean).join(" · ")

    return { date, time }
  }

  // Single-day events
  const date = formatFullDate(start)

  const time = startTime && endTime
    ? `${startTime}–${endTime}`
    : startTime
      ? `Start ${startTime}`
      : endTime
        ? `Slut ${endTime}`
        : ""

  return { date, time }
}



// Sort events chronologically, placing undated events last
export function sortEventsByDate(events) {
  return [...events].sort((a, b) => {
    const dateA = parseEventDate(a.acf?.event_date)
    const dateB = parseEventDate(b.acf?.event_date)

    return (
      (dateA?.getTime() ?? Infinity) -
      (dateB?.getTime() ?? Infinity)
    )
  })
}

// Get all months covered by an event
export function getEventMonths(event) {
  const start = parseEventDate(event.acf?.event_date)
  const end = parseEventDate(event.acf?.event_end_date) || start

  if (!start) {
    return []
  }

  const months = []

  const current = new Date(
    start.getFullYear(),
    start.getMonth(),
    1
  )

  const last = new Date(
    end.getFullYear(),
    end.getMonth(),
    1
  )

  while (current <= last) {
    const year = current.getFullYear()
    const month = String(current.getMonth() + 1).padStart(2, "0")

    months.push(`${year}-${month}`)

    current.setMonth(current.getMonth() + 1)
  }

  return months
}

// Generate unique month options from all events
export function getAvailableMonths(events) {
  const months = [
    ...new Set(events.flatMap(getEventMonths))
  ].sort()

  return months.map((value) => {
    const [year, month] = value.split("-").map(Number)

    const date = new Date(year, month - 1, 1)

    const label = date.toLocaleDateString("sv-SE", {
      month: "long",
      year: "numeric",
    })

    return {
      value,
      label: label.charAt(0).toUpperCase() + label.slice(1),
    }
  })
}


// Decode HTML entities returned by the WordPress REST API
export function decodeHtmlEntities(value) {
  if (!value) return ""

  const parser = new DOMParser()
  const document = parser.parseFromString(value, "text/html")

  return document.body.textContent || ""
}


// Normalize event data returned by the WordPress REST API
export function normalizeEvent(event) {
  const acf = event.acf || {}

  return {
    ...event,
    acf: {
      ...acf,

      event_date: acf.event_date
        ? acf.event_date.replaceAll("-", "")
        : acf.event_date,

      event_end_date: acf.event_end_date
        ? acf.event_end_date.replaceAll("-", "")
        : acf.event_end_date,

      start_time: acf.start_time?.length === 5
        ? `${acf.start_time}:00`
        : acf.start_time,

      end_time: acf.end_time?.length === 5
        ? `${acf.end_time}:00`
        : acf.end_time,

      order_number: Number(acf.order_number || 0),

      price:
        acf.price === null ||
        acf.price === undefined ||
        acf.price === ""
          ? null
          : Number(acf.price),
    },
  }
}


// Get the date and time when an event ends
export function getEventEndDateTime(event) {
  const acf = event.acf || {}

  const startDate = parseEventDate(acf.event_date)

  if (!startDate) {
    return null
  }

  const endDate =
    parseEventDate(acf.event_end_date) || startDate

  const endTime = formatTime(acf.end_time)

  if (endTime) {
    const [hours, minutes] = endTime.split(":").map(Number)

    endDate.setHours(hours, minutes, 0, 0)
  } else {
    endDate.setHours(23, 59, 59, 999)
  }

  return endDate
}


// Check whether an event has ended
export function isPastEvent(event, now = new Date()) {
  const endDateTime = getEventEndDateTime(event)

  if (!endDateTime) {
    return false
  }

  return endDateTime < now
}


// Check whether an event is upcoming or ongoing
export function isUpcomingEvent(event, now = new Date()) {
  return !isPastEvent(event, now)
}


// // Check whether an event has ended
// export function isPastEvent(event) {
//   const acf = event.acf || {}

//   const endDate =
//     parseEventDate(acf.event_end_date) ||
//     parseEventDate(acf.event_date)

//   if (!endDate) {
//     return false
//   }

//   if (acf.end_time) {
//     const [hours, minutes] = acf.end_time
//       .split(":")
//       .map(Number)

//     endDate.setHours(hours, minutes, 0, 0)
//   } else {
//     endDate.setHours(23, 59, 59, 999)
//   }

//   return endDate < new Date()
// }