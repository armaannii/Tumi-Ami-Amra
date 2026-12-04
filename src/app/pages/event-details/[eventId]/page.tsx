import Link from "next/link";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { Suspense } from "react";
import {
    ArrowLeft,
    CalendarDays,
    Clock,
    MapPin,
    Users,
    type LucideIcon,
} from "lucide-react";
import { cn } from "cn";
import EventCard from "@/components/ui/event-card";
import Reveal from "@/components/ui/reveal";
import SectionHeading from "@/components/ui/section-heading";
import JoinEventButton from "@/components/events/join-event-button";
import { buttonStyles } from "@/lib/ui";
import { isOpenStatus, type Event } from "@/lib/type";
import { getJoinCount, getJoinCounts, isJoined } from "@/lib/joins";
import { getUserFromHeaders } from "@/lib/session";

type Props = {
    params: Promise<{
        eventId: string;
    }>;
};

export default function EventDetailPage({ params }: Props) {
    return (
        <Suspense fallback={<EventDetailSkeleton />}>
            <EventDetails params={params} />
        </Suspense>
    );
}

async function EventDetails({ params }: Props) {
    const { eventId } = await params;
    //   const event = await getEventById(eventId);
    const response = await fetch(`${process.env.NEXT_PUBLIC_SERVER_EVENT_INFO_URL}/${eventId}`);
    if (!response.ok) {
        throw new Error(`Could not load events (${response.status})`);
    }
    const event = await response.json();
    
    const allResponse = await fetch(process.env.NEXT_PUBLIC_SERVER_EVENT_INFO_URL as string);
    const allEvents = await allResponse.json();
    // console.log("first", event)

    if (!event) notFound();

    const relatedEvents: Event[] = (allEvents as Event[])
        .filter((item) => item._id !== event._id)
        .slice(0, 3);

    const [extraJoins, relatedJoins] = await Promise.all([
        getJoinCount(eventId),
        getJoinCounts(relatedEvents.map((item) => item._id)),
    ]);
    const sessionUser = await getUserFromHeaders(new Headers(await headers()));
    const joined = sessionUser
        ? await isJoined(eventId, sessionUser.email)
        : false;

    return (
        <div className="min-h-screen bg-mist pt-28 pb-20 dark:bg-night">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <Link
                    href="/#recent-events"
                    className="inline-flex items-center gap-2 font-display text-xs font-bold tracking-[0.16em] text-forest uppercase transition-colors hover:text-brand dark:text-brand dark:hover:text-white"
                >
                    <ArrowLeft className="size-4" />
                    Back to events
                </Link>

                <div className="mt-8 grid gap-10 lg:grid-cols-2">
                    <Reveal>
                        <div className="relative aspect-[4/3] overflow-hidden border-2 border-forest bg-white shadow-[8px_8px_0_0_var(--brand)] dark:border-brand dark:bg-card">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={event.image}
                                alt={event.title}
                                className="size-full object-cover"
                            />
                            <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                                <span className="border-2 border-forest bg-brand px-3 py-1 font-display text-[11px] font-bold tracking-wider text-forest uppercase dark:border-brand">
                                    {event.category}
                                </span>
                                <span
                                    className={cn(
                                        "border-2 px-3 py-1 font-display text-[11px] font-bold tracking-wider uppercase",
                                        isOpenStatus(event.status)
                                            ? "border-forest bg-forest text-brand dark:border-brand dark:bg-night dark:text-brand"
                                            : "border-forest bg-white text-forest dark:border-brand dark:bg-card dark:text-brand",
                                    )}
                                >
                                    {isOpenStatus(event.status) ? "Open" : "Upcoming"}
                                </span>
                            </div>
                        </div>
                    </Reveal>

                    <Reveal delay={100}>
                        <div>
                            <span className="inline-block border-2 border-forest/20 bg-brand/25 px-3 py-1 font-display text-[11px] font-bold tracking-[0.18em] text-forest uppercase dark:border-brand/40 dark:bg-brand/10 dark:text-brand">
                                Event details
                            </span>
                            <h1 className="heading-caps mt-4 text-4xl text-forest sm:text-5xl dark:text-brand">
                                {event.title}
                            </h1>
                            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
                                Join this {event?.category.toLowerCase()} initiative in{" "}
                                {event.location}. Every helping hand counts — bring a friend
                                and be part of something good in your neighbourhood.
                            </p>

                            <dl className="mt-8 grid gap-4 sm:grid-cols-2">
                                <MetaItem
                                    icon={CalendarDays}
                                    label="Date"
                                    value={event.date}
                                />
                                <MetaItem
                                    icon={Clock}
                                    label="Time"
                                    value={
                                        event.time ??
                                        (event.startTime || event.endTime
                                            ? `${event.startTime?.slice(0, 5) ?? "—"} – ${event.endTime?.slice(0, 5) ?? "—"}`
                                            : "—")
                                    }
                                />
                                <MetaItem
                                    icon={MapPin}
                                    label="Location"
                                    value={event.location}
                                />
                                <MetaItem
                                    icon={Users}
                                    label="Volunteers"
                                    value={`${event.attendees + extraJoins} joined`}
                                />
                            </dl>

                            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                                <JoinEventButton
                                    eventId={event._id}
                                    eventTitle={event.title}
                                    closed={!isOpenStatus(event.status)}
                                    initialJoined={joined}
                                />
                                <Link
                                    href="/#recent-events"
                                    className={cn(buttonStyles("outline"), "w-full sm:w-auto")}
                                >
                                    Browse all events
                                </Link>
                            </div>
                        </div>
                    </Reveal>
                </div>

                <Reveal className="mt-16">
                    <div className="border-2 border-forest bg-white p-6 shadow-[8px_8px_0_0_var(--brand)] sm:p-8 dark:border-brand dark:bg-card">
                        <h2 className="heading-caps text-2xl text-forest dark:text-brand">
                            About this event
                        </h2>
                        <p className="mt-4  text-sm leading-relaxed text-muted-foreground sm:text-base">
                            {/* {event.title} is a community-driven{" "}
                            {event.category.toLowerCase()} event happening in{" "}
                            {event.location}. Volunteers come together to give their time and
                            skills where they are needed most. Whether it is your first time
                            or you are a regular, you are welcome here. */}
                            {event.description}
                        </p>
                    </div>
                </Reveal>

                <section className="mt-20">
                    <SectionHeading
                        eyebrow="Keep exploring"
                        title="More events near you"
                        subtitle="There is always another way to make a difference."
                    />
                    <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                        {relatedEvents.map((item, index) => (
                            <Reveal key={item._id} delay={(index % 3) * 110}>
                                <EventCard
                                    event={item}
                                    joinsCount={relatedJoins[item._id] ?? 0}
                                />
                            </Reveal>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
}

function MetaItem({
    icon: Icon,
    label,
    value,
}: {
    icon: LucideIcon;
    label: string;
    value: string;
}) {
    return (
        <div className="flex items-start gap-3 border-2 border-forest/15 bg-white p-4 dark:border-white/15 dark:bg-card">
            <Icon className="mt-0.5 size-5 shrink-0 text-brand" />
            <div>
                <dt className="font-display text-[10px] font-bold tracking-[0.18em] text-muted-foreground uppercase">
                    {label}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-forest dark:text-brand">
                    {value}
                </dd>
            </div>
        </div>
    );
}

function EventDetailSkeleton() {
    return (
        <div className="min-h-screen bg-mist pt-28 pb-20 dark:bg-night">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="h-5 w-32 animate-pulse bg-forest/10 dark:bg-white/10" />
                <div className="mt-8 grid gap-10 lg:grid-cols-2">
                    <div className="aspect-[4/3] animate-pulse border-2 border-forest/15 bg-forest/5 dark:border-white/15 dark:bg-white/5" />
                    <div className="space-y-4">
                        <div className="h-5 w-28 animate-pulse bg-forest/10 dark:bg-white/10" />
                        <div className="h-12 w-full animate-pulse bg-forest/10 dark:bg-white/10" />
                        <div className="h-4 w-2/3 animate-pulse bg-forest/10 dark:bg-white/10" />
                        <div className="grid gap-4 sm:grid-cols-2">
                            {[0, 1, 2, 3].map((item) => (
                                <div
                                    key={item}
                                    className="h-20 animate-pulse bg-forest/5 dark:bg-white/5"
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
