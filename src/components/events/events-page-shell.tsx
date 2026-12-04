import type { ReactNode } from "react";

/** Shared mist/dot-grid page chrome for the events dashboard pages. */
export default function EventsPageShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative isolate min-h-screen overflow-hidden bg-mist px-4 pt-28 pb-16 sm:px-6 dark:bg-night">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 opacity-30 dark:opacity-[0.07]"
        style={{
          backgroundImage: "radial-gradient(var(--forest) 1px, transparent 1px)",
          backgroundSize: "26px 26px",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute -top-16 -left-16 -z-10 size-56 rotate-12 border-2 border-forest/15 bg-brand/25 dark:border-white/10 dark:bg-brand/10"
      />
      <div
        aria-hidden="true"
        className="absolute -right-20 -bottom-24 -z-10 size-72 -rotate-12 border-2 border-forest/15 bg-secondary/30 dark:border-white/10 dark:bg-secondary/10"
      />

      <div className="relative mx-auto w-full max-w-6xl">{children}</div>
    </div>
  );
}
