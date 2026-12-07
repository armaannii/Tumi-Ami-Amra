import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import EventsPageShell from "@/components/events/events-page-shell";
import EventEditForm from "@/components/events/event-edit-form";
import Skeleton from "@/components/ui/skeleton";
import { auth } from "@/lib/auth";

type Props = {
  params: Promise<{ eventId: string }>;
};

export const instant = false;

export default function EditEventPage({ params }: Props) {
  return (
    <EventsPageShell>
      <div className="text-center">
        <span className="inline-block border-2 border-forest/20 bg-brand/25 px-3 py-1 font-display text-[11px] font-bold tracking-[0.18em] text-forest uppercase dark:border-brand/40 dark:bg-brand/10 dark:text-brand">
          Edit Event
        </span>
        <h1 className="heading-caps mt-4 text-3xl text-forest sm:text-4xl dark:text-brand">
          Update your event
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          Keep the details accurate so volunteers know what to expect.
        </p>
      </div>

      <div className="mx-auto mt-10 max-w-3xl">
        <Suspense fallback={<EditEventSkeleton />}>
          <EditEventContent params={params} />
        </Suspense>
      </div>
    </EventsPageShell>
  );
}

async function EditEventContent({ params }: Props) {
  const { eventId } = await params;

  const session = await auth.api.getSession({
    headers: await headers()
  });
  if (!session) {
    redirect("/pages/log-in");
  }

  const response = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/event-info/${eventId}`);
  const event = await response.json();

  if (!event) notFound();

  if (event.createdBy !== session?.user.email) {
    redirect("/");
  }

  return <EventEditForm event={event} />;
}

function EditEventSkeleton() {
  return (
    <div
      className="border-2 border-forest bg-white p-5 shadow-[8px_8px_0_0_var(--brand)] sm:p-7 dark:border-brand dark:bg-card"
      aria-busy="true"
    >
      <span className="sr-only">Loading the event form…</span>

      <div className="grid gap-4 sm:grid-cols-2">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((item) => (
          <div key={item} className="space-y-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-12 w-full" />
          </div>
        ))}
        <div className="space-y-2 sm:col-span-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-32 w-full" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-12 w-full" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 border-t-2 border-dashed border-forest/15 pt-4 dark:border-white/15 sm:flex-row">
        <Skeleton className="h-12 flex-1" />
        <Skeleton className="h-12 flex-1" />
      </div>
    </div>
  );
}
