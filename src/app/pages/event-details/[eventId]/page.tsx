import Link from "next/link";
import { notFound, redirect } from "next/navigation";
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
import Skeleton from "@/components/ui/skeleton";
import JoinEventButton from "@/components/events/join-event-button";
import { buttonStyles } from "@/lib/ui";
import { type Event } from "@/lib/type";
import { auth } from "@/lib/auth";
import { getServerToken } from "@/lib/getServerToken";

type Props = {
    params: Promise<{
        eventId: string;
    }>;
};

export default async function EventDetailPage({ params }: Props) {
    return (
        <Suspense fallback={<EventDetailSkeleton />}>
            <EventDetails params={params} />
        </Suspense>
    );
}

async function EventDetails({ params }: Props) {
    const { eventId } = await params;

    const response = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/event-info/${eventId}`);
    if (response.status === 404) {
        notFound();
    }
    if (!response.ok) {
        throw new Error(`Could not load events (${response.status})`);
    }
    const event = await response.json();
    if (!event) notFound();

    const allResponse = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/event-info`);
    const allEvents: Event[] = await allResponse.json();

    const relatedEvents: Event[] = allEvents
        .filter((item) => 
            item._id !== event._id &&
            item.category === event.category
        ).slice(0, 5);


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
                                        "border-forest bg-forest text-brand dark:border-brand dark:bg-night dark:text-brand"
                                    )}
                                >
                                    {event.status}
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
                                    value={`${event.attendees} joined`}
                                />
                            </dl>

                            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                                <JoinEventButton
                                    event={event}
                                    className="flex-1"
                                />
                                <Link
                                    href="/pages/all-events"
                                    className={cn(buttonStyles("outline"), "w-full sm:w-auto flex-1")}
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
        <div className="min-h-screen bg-mist pt-28 pb-20 dark:bg-night" aria-busy="true">
            <span className="sr-only">Loading event details…</span>
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <Skeleton className="h-5 w-32" />
                <div className="mt-8 grid gap-10 lg:grid-cols-2">
                    <Skeleton className="aspect-[4/3] w-full border-2 border-forest/15 dark:border-white/15" />
                    <div className="space-y-4">
                        <Skeleton className="h-5 w-28" />
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-4 w-2/3" />
                        <div className="grid gap-4 pt-4 sm:grid-cols-2">
                            {[0, 1, 2, 3].map((item) => (
                                <Skeleton
                                    key={item}
                                    className="h-20 border-2 border-forest/15 dark:border-white/15"
                                />
                            ))}
                        </div>
                        <div className="flex flex-col gap-4 pt-4 sm:flex-row">
                            <Skeleton className="h-12 flex-1" />
                            <Skeleton className="h-12 flex-1" />
                        </div>
                    </div>
                </div>

                <div className="mt-16 border-2 border-forest bg-white p-6 shadow-[8px_8px_0_0_var(--brand)] sm:p-8 dark:border-brand dark:bg-card">
                    <Skeleton className="h-8 w-56" />
                    <div className="mt-4 space-y-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-3/4" />
                    </div>
                </div>

                <div className="mt-20">
                    <div className="mx-auto max-w-2xl text-center">
                        <Skeleton className="mx-auto h-7 w-28" />
                        <Skeleton className="mx-auto mt-4 h-10 w-72 max-w-full" />
                    </div>
                    <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                        {[0, 1, 2].map((item) => (
                            <div
                                key={item}
                                className="border-2 border-forest/15 bg-white dark:border-white/15 dark:bg-card"
                            >
                                <Skeleton className="aspect-[16/10] w-full" />
                                <div className="space-y-3 p-5">
                                    <Skeleton className="h-6 w-4/5" />
                                    <Skeleton className="h-4 w-3/5" />
                                    <Skeleton className="h-4 w-2/3" />
                                    <Skeleton className="mt-5 h-10 w-full" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
