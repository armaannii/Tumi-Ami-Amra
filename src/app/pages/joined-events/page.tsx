import { headers } from "next/headers";
import Link from "next/link";
import { Lock } from "lucide-react";
import { Suspense } from "react";
import { cn } from "cn";

import EventsPageShell from "@/components/events/events-page-shell";
import EventCard from "@/components/ui/event-card";
import JoinEventButton from "@/components/events/join-event-button";
import Skeleton from "@/components/ui/skeleton";
import { buttonStyles } from "@/lib/ui";
import { Event, isOpenStatus } from "@/lib/type";
import { auth } from "@/lib/auth";

export const instant = false;

export default function JoinedEventsPage() {
  return (
    <EventsPageShell>
      <Suspense fallback={<JoinedEventsSkeleton />}>
        <JoinedEventsList />
      </Suspense>
    </EventsPageShell>
  );
}

async function JoinedEventsList() {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user;
  const email = user?.email;

  if (!user) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center py-6 text-center">
        <span className="inline-block border-2 border-forest/20 bg-brand/25 px-3 py-1 font-display text-[11px] font-bold tracking-[0.18em] text-forest uppercase dark:border-brand/40 dark:bg-brand/10 dark:text-brand">
          Login required
        </span>
        <h1 className="heading-caps mt-4 text-3xl text-forest sm:text-4xl dark:text-brand">
          Sign in to see your events
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
          The events you joined are tied to your account. Log in to see them
          all in one place.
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

  const response = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/joined-events/${email}`);
  if (!response.ok) {
    throw new Error(`Could not load events (${response.status})`);
  }
  const joinedEvents: Event[] = await response.json();
  const events = joinedEvents.sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-block border-2 border-forest/20 bg-brand/25 px-3 py-1 font-display text-[11px] font-bold tracking-[0.18em] text-forest uppercase dark:border-brand/40 dark:bg-brand/10 dark:text-brand">
            Joined Events
          </span>
          <h1 className="heading-caps mt-4 text-3xl text-forest sm:text-4xl dark:text-brand">
            Events you&apos;re part of
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Every event you signed up for, with the current volunteer count.
          </p>
        </div>
        <Link
          href="/pages/upcomming-events"
          className={cn(buttonStyles("outline"), "w-full sm:w-auto")}
        >
          Browse upcomming events
        </Link>
      </div>

      <div className="mt-10">
        {joinedEvents.length === 0 ? (
          <div className="border-2 border-dashed border-forest/25 bg-white/60 p-10 text-center dark:border-brand/30 dark:bg-card/50">
            <p className="font-display text-lg font-bold text-forest uppercase dark:text-brand">
              No joined events yet
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Find an event you care about and join it to see it here.
            </p>
            <Link
              href="/pages/upcomming-events"
              className={cn(buttonStyles("primary"), "mt-6 w-full max-w-xs")}
            >
              Explore upcoming events
            </Link>
          </div>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard
                key={event._id}
                event={event}
                actions={
                  <JoinEventButton
                    event={event}
                    closed={!isOpenStatus(event.status)}
                    initialJoined
                    className="w-full"
                  />
                }
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function JoinedEventsSkeleton() {
  return (
    <div aria-busy="true">
      <span className="sr-only">Loading your joined events…</span>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-3">
          <Skeleton className="h-7 w-32" />
          <Skeleton className="h-10 w-72 max-w-full" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
        <Skeleton className="h-12 w-full sm:w-56" />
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
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
