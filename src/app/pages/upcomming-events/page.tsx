import { Suspense } from "react";

import EventsPageShell from "@/components/events/events-page-shell";
import EventCard from "@/components/ui/event-card";
import Reveal from "@/components/ui/reveal";
import SectionHeading from "@/components/ui/section-heading";
import Skeleton from "@/components/ui/skeleton";
import type { Event } from "@/lib/type";

export const instant = false;

export default function UpcommingEventPage() {
    return (
        <EventsPageShell>
            <Suspense fallback={<UpcomingEventsSkeleton />}>
                <UpcomingEvents />
            </Suspense>
        </EventsPageShell>
    );
}

async function getUpcomingEvents(): Promise<Event[]> {
    const response = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/event-info`, { cache: "no-store" });
    if (!response.ok) {
        throw new Error(`Could not load events (${response.status})`);
    }
    const eventInfo: Event[] = await response.json();
    const sortedEvents = eventInfo.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    return sortedEvents.filter((event) => new Date(event.date).getTime() >= Date.now());
}

async function UpcomingEvents() {
    const events = await getUpcomingEvents();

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
            </div>
        </section>
    );
}

function UpcomingEventsSkeleton() {
    return (
        <section id="recent-events" className="py-20 lg:py-28" aria-busy="true">
            <span className="sr-only">Loading upcoming events…</span>
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-2xl text-center">
                    <Skeleton className="mx-auto h-7 w-24" />
                    <Skeleton className="mx-auto mt-4 h-10 w-80 max-w-full" />
                    <Skeleton className="mx-auto mt-4 h-4 w-full" />
                </div>

                <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                    {Array.from({ length: 6 }).map((_, index) => (
                        <div
                            key={index}
                            className="border-2 border-forest/15 bg-white dark:border-white/15 dark:bg-card"
                        >
                            <Skeleton className="aspect-[16/10] w-full" />
                            <div className="space-y-3 p-5">
                                <Skeleton className="h-6 w-4/5" />
                                <Skeleton className="h-4 w-3/5" />
                                <Skeleton className="h-4 w-2/3" />
                                <Skeleton className="h-4 w-1/2" />
                                <Skeleton className="mt-5 h-10 w-full" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
