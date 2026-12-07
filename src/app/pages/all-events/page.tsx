import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { cn } from "cn";

import AllEventsExplorer from "@/components/events/all-events-explorer";
import EventsPageShell from "@/components/events/events-page-shell";
import Skeleton from "@/components/ui/skeleton";
import { buttonStyles } from "@/lib/ui";
import { Event } from "@/lib/type";

export const metadata: Metadata = {
  title: "All Events | Tumi Ami Amra",
  description:
    "Browse every volunteer opportunity near you. Search, filter and sort community events by cause, date and status.",
};

export const instant = false;

async function EventsExplorer() {
  const response = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/event-info`, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Could not load events (${response.status})`);
  }
  const events: Event[] = await response.json();
  
  return <AllEventsExplorer events={events}/>;
}

export default function AllEventsPage() {
  return (
    <EventsPageShell>
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-block border-2 border-forest/20 bg-brand/25 px-3 py-1 font-display text-[11px] font-bold tracking-[0.18em] text-forest uppercase dark:border-brand/40 dark:bg-brand/10 dark:text-brand">
            All Events
          </span>
          <h1 className="heading-caps mt-4 text-3xl text-forest sm:text-4xl dark:text-brand">
            Find your next way to help
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Every open and upcoming volunteer opportunity in one place. Search
            by cause, filter your neighbourhood, and join a team near you.
          </p>
        </div>

        <Link
          href="/pages/create-event"
          className={cn(buttonStyles("primary"), "w-full sm:w-auto")}
        >
          <Plus className="size-4" />
          Create Event
        </Link>
      </header>

      <div className="mt-10">
        <Suspense fallback={<ExplorerSkeleton />}>
          <EventsExplorer />
        </Suspense>
      </div>
    </EventsPageShell>
  );
}

function ExplorerSkeleton() {
  return (
    <div aria-busy="true">
      <span className="sr-only">Loading events…</span>
      <div className="border-2 border-forest/15 bg-white p-5 sm:p-6 dark:border-white/15 dark:bg-card">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)]">
          {[0, 1, 2].map((item) => (
            <div key={item} className="space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-12 w-full" />
            </div>
          ))}
        </div>
        <div className="mt-5 space-y-2 border-t-2 border-dashed border-forest/15 pt-4 dark:border-white/15">
          <Skeleton className="h-3 w-32" />
          <div className="flex flex-wrap gap-2">
            {[0, 1, 2, 3, 4].map((item) => (
              <Skeleton key={item} className="h-8 w-20" />
            ))}
          </div>
        </div>
      </div>

      <Skeleton className="mt-8 h-4 w-32" />

      <div className="mt-6 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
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
