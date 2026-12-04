import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";

import EventsPageShell from "@/components/events/events-page-shell";
import EventEditForm from "@/components/events/event-edit-form";
import { getUserFromHeaders } from "@/lib/session";
import { Suspense } from "react";

type Props = {
  params: Promise<{ eventId: string }>;
};

export const instant = false;

export default async function EditEventPage({ params }: Props) {
  const { eventId } = await params;
  const user = await getUserFromHeaders(new Headers(await headers()));

  if (!user) {
    redirect("/pages/log-in");
  }

  const response = await fetch(`${process.env.NEXT_PUBLIC_SERVER_EVENT_INFO_URL}/${eventId}`);
  const event = await response.json();

  if (!event) notFound();

  if (event.createdBy !== user.email) {
    redirect("/pages/manage-events");
  }

  return (
    <Suspense fallback={<p>Loading...</p>}>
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
          <EventEditForm event={event} />
        </div>
      </EventsPageShell>
    </Suspense>
  );
}
