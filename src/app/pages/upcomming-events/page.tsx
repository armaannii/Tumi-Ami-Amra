import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SectionHeading from "@/components/ui/section-heading";
import Reveal from "@/components/ui/reveal";
import EventCard from "@/components/ui/event-card";
import { buttonStyles } from "@/lib/ui";
import type { Event } from "@/lib/type";
import EventsPageShell from "@/components/events/events-page-shell";
import { Suspense } from "react";

export const instant = false;

async function UpcommingEventPage() {

    const response = await fetch(process.env.NEXT_PUBLIC_SERVER_EVENT_INFO_URL as string, { cache: "no-store" });
    if (!response.ok) {
        throw new Error(`Could not load events (${response.status})`);
    }
    const eventInfo: Event[] = await response.json();
    const sortedEvents = eventInfo.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const events = sortedEvents.filter((event) => new Date(event.date).getTime() >= Date.now());

    return (
        <Suspense fallback={<p>Loading...</p>}>
            <EventsPageShell>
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
                    </div>
                </section>
            </EventsPageShell>
        </Suspense>
    );
}


export default UpcommingEventPage