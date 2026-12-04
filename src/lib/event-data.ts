import { sampleEvents, type SampleEvent } from "@/lib/sample-events";
import type { Event } from "@/lib/type";

/** Convert "8:00 AM" into the 24h "08:00" format used by the event API. */
function parseClock(value: string): string {
  const match = value.trim().match(/^(\d{1,2}):(\d{2})\s*([ap])\.?m\.?$/i);
  if (!match) return "";

  let hour = Number(match[1]);
  const minute = match[2];
  const isPm = match[3].toLowerCase() === "p";

  if (isPm && hour < 12) hour += 12;
  if (!isPm && hour === 12) hour = 0;

  return `${String(hour).padStart(2, "0")}:${minute}`;
}

/** Shape the static home-page samples like an API event so both render identically. */
function sampleToEvent(sample: SampleEvent): Event {
  const [start, end] = sample.time.split(/\s*(?:–|—|-)\s*/);

  return {
    _id: sample.id,
    title: sample.title,
    category: sample.category,
    description: `Join the ${sample.title.toLowerCase()} initiative in ${sample.location}.`,
    date: sample.date,
    startTime: parseClock(start ?? ""),
    endTime: parseClock(end ?? ""),
    location: sample.location,
    attendees: sample.attendees,
    image: sample.image,
    status: sample.status,
  };
}

/**
 * Events for the all-events board. The backend is the source of truth; if it
 * is unavailable the page still renders with the sample set so the design is
 * usable during development. `isDemo` lets the UI label the fallback.
 */
export async function getAllEvents(): Promise<{
  events: Event[];
  isDemo: boolean;
}> {
  try {
    const response = await fetch(
      process.env.NEXT_PUBLIC_SERVER_EVENT_INFO_URL as string,
      { cache: "no-store" },
    );
    if (!response.ok) {
      throw new Error(`Events service responded with ${response.status}`);
    }

    const events = (await response.json()) as Event[];
    if (!Array.isArray(events)) {
      throw new Error("Events service returned an unexpected payload");
    }

    return { events, isDemo: false };
  } catch (error) {
    console.error("Could not load events, showing samples instead:", error);
    return { events: sampleEvents.map(sampleToEvent), isDemo: true };
  }
}
