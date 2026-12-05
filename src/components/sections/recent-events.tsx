import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SectionHeading from "@/components/ui/section-heading";
import Reveal from "@/components/ui/reveal";
import EventCard from "@/components/ui/event-card";
import { buttonStyles } from "@/lib/ui";
import type { Event } from "@/lib/type";


export const instant = false;

export default async function RecentEvents() {
  const response = await fetch(process.env.NEXT_PUBLIC_SERVER_EVENT_INFO_URL as string, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Could not load events (${response.status})`);
  }
  const eventInfo: Event[] = await response.json();
  const sortedEvents = eventInfo.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const events = sortedEvents.filter(
    (event) => new Date(event.date).getTime() >= Date.now()
  ).slice(0, 6);

  return (
    <section id="recent-events" className="py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Upcoming"
            title="Events happening soon"
            subtitle="Hand-picked opportunities from verified organisers across Bangladesh — reserve your spot before the slots run out."
          />
        </Reveal>

        <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event, i) => (
            <Reveal key={event._id} delay={(i % 3) * 110}>
              <EventCard event={event} />
            </Reveal>
          ))}
        </div>

        <div className="flex gap-10 justify-center">
          <Reveal className="mt-12 text-center">
            <Link href="/pages/upcomming-events" className={buttonStyles("primary")}>
              Upcomming Events
              <ArrowRight className="size-4" />
            </Link>
          </Reveal>

          <Reveal className="mt-12 text-center">
            <Link href="/pages/all-events" className={buttonStyles("primary")}>
              View All Events
              <ArrowRight className="size-4" />
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
