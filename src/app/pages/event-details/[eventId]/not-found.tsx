import Link from "next/link";
import { cn } from "cn";
import { buttonStyles } from "@/lib/ui";

export default function EventNotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-mist px-4 pt-28 pb-20 dark:bg-night">
      <div className="w-full max-w-lg border-2 border-forest bg-white p-8 text-center shadow-[8px_8px_0_0_var(--brand)] dark:border-brand dark:bg-card">
        <span className="inline-block border-2 border-forest/20 bg-brand/25 px-3 py-1 font-display text-[11px] font-bold tracking-[0.18em] text-forest uppercase dark:border-brand/40 dark:bg-brand/10 dark:text-brand">
          404
        </span>
        <h1 className="heading-caps mt-4 text-3xl text-forest dark:text-brand">
          Event not found
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          This event may have been removed or the link is incorrect. Head back
          to the events board to find something else to join.
        </p>
        <Link
          href="/#recent-events"
          className={cn(buttonStyles("primary"), "mt-7 w-full")}
        >
          Back to events
        </Link>
      </div>
    </div>
  );
}
