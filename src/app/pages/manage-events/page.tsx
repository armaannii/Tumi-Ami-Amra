import { headers } from "next/headers";
import Link from "next/link";
import { Lock, Pencil, Plus } from "lucide-react";
import { Suspense } from "react";
import { cn } from "cn";

import EventsPageShell from "@/components/events/events-page-shell";
import DeleteEventButton from "@/components/events/delete-event-button";
import EventCard from "@/components/ui/event-card";
import Skeleton from "@/components/ui/skeleton";
import { buttonStyles } from "@/lib/ui";
import { Event } from "@/lib/type";
import { auth } from "@/lib/auth";

export const instant = false;

export default function ManageEventsPage() {
    return (
        <EventsPageShell>
            <Suspense fallback={<ManageEventsSkeleton />}>
                <ManageEventsList />
            </Suspense>
        </EventsPageShell>
    );
}

async function ManageEventsList() {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session?.user) {
        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center py-6 text-center">
                <span className="inline-block border-2 border-forest/20 bg-brand/25 px-3 py-1 font-display text-[11px] font-bold tracking-[0.18em] text-forest uppercase dark:border-brand/40 dark:bg-brand/10 dark:text-brand">
                    Login required
                </span>
                <h1 className="heading-caps mt-4 text-3xl text-forest sm:text-4xl dark:text-brand">
                    Sign in to manage events
                </h1>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
                    Events you create are only visible to you here. Log in to edit or
                    remove them.
                </p>
                <Link
                    href="/pages/log-in"
                    className={cn(buttonStyles("primary"), "mt-8 w-full max-w-sm")}
                >
                    <Lock className="size-4" />
                    Log in to continue
                </Link>
            </div>
        );
    }

    const response = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/event-info`, { cache: "no-store" });
    if (!response.ok) {
        throw new Error(`Could not load events (${response.status})`);
    }
    const allEvents: Event[] = await response.json();
    const myEvents = allEvents.filter((event) => event.createdBy === session.user.email);

    return (
        <>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <span className="inline-block border-2 border-forest/20 bg-brand/25 px-3 py-1 font-display text-[11px] font-bold tracking-[0.18em] text-forest uppercase dark:border-brand/40 dark:bg-brand/10 dark:text-brand">
                        Manage Events
                    </span>
                    <h1 className="heading-caps mt-4 text-3xl text-forest sm:text-4xl dark:text-brand">
                        Your events
                    </h1>
                    <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                        Events you created, their volunteer counts, and everything you need
                        to keep them up to date.
                    </p>
                </div>
                <Link
                    href="/pages/create-event"
                    className={cn(buttonStyles("primary"), "w-full sm:w-auto")}
                >
                    <Plus className="size-4" />
                    Create Event
                </Link>
            </div>

            <div className="mt-10">
                {myEvents.length === 0 ? (
                    <div className="border-2 border-dashed border-forest/25 bg-white/60 p-10 text-center dark:border-brand/30 dark:bg-card/50">
                        <p className="font-display text-lg font-bold text-forest uppercase dark:text-brand">
                            No events yet
                        </p>
                        <p className="mt-2 text-sm text-muted-foreground">
                            Create your first event and it will show up here.
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                        {myEvents.map((event) => (
                            <EventCard
                                key={event._id}
                                event={event}
                                actions={
                                    <>
                                        <Link
                                            href={`/pages/manage-events/${event._id}/update`}
                                            className={cn(
                                                buttonStyles("outline"),
                                                "flex-1 py-2.5 text-xs",
                                            )}
                                        >
                                            <Pencil className="size-3.5" />
                                            Edit
                                        </Link>
                                        <DeleteEventButton
                                            eventId={event._id}
                                            title={event.title}
                                        />
                                    </>
                                }
                            />
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}

function ManageEventsSkeleton() {
    return (
        <div aria-busy="true">
            <span className="sr-only">Loading the events you manage…</span>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="space-y-3">
                    <Skeleton className="h-7 w-36" />
                    <Skeleton className="h-10 w-56 max-w-full" />
                    <Skeleton className="h-4 w-96 max-w-full" />
                </div>
                <Skeleton className="h-12 w-full sm:w-40" />
            </div>

            <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2, 3, 4, 5].map((item) => (
                    <div
                        key={item}
                        className="border-2 border-forest/15 bg-white dark:border-white/15 dark:bg-card"
                    >
                        <Skeleton className="aspect-[16/10] w-full" />
                        <div className="space-y-3 p-5">
                            <Skeleton className="h-6 w-4/5" />
                            <Skeleton className="h-4 w-3/5" />
                            <Skeleton className="h-4 w-2/3" />
                            <Skeleton className="h-4 w-1/2" />
                            <Skeleton className="mt-5 h-10 w-full" />
                            <div className="flex gap-2">
                                <Skeleton className="h-10 flex-1" />
                                <Skeleton className="h-10 flex-1" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
