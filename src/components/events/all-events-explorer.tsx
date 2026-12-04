"use client";

import { useMemo, useState } from "react";
import { cn } from "cn";
import {
  ChevronDown,
  Info,
  Search,
  SearchX,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { authFieldLabel } from "@/components/auth/auth-shell";
import EventCard from "@/components/ui/event-card";
import Reveal from "@/components/ui/reveal";
import { isOpenStatus, type Event } from "@/lib/type";
import { buttonStyles } from "@/lib/ui";

const statusOptions = [
  { value: "all", label: "All" },
  { value: "open", label: "Open" },
  { value: "upcoming", label: "Upcoming" },
];

const sortOptions = [
  { value: "soonest", label: "Date — soonest first" },
  { value: "latest", label: "Date — latest first" },
  { value: "volunteers", label: "Most volunteers" },
  { value: "az", label: "Title — A to Z" },
];

/** Invalid or missing dates sink to the bottom whichever direction we sort. */
function eventTime(event: Event): number {
  const time = new Date(event.date).getTime();
  return Number.isNaN(time) ? Number.MAX_SAFE_INTEGER : time;
}

export default function AllEventsExplorer({
  events,
  isDemo = false,
}: {
  events: Event[];
  isDemo?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("soonest");

  /** Category chips come from the data, deduplicated case-insensitively. */
  const categories = useMemo(() => {
    const seen = new Map<string, string>();
    for (const event of events) {
      const label = event.category?.trim();
      if (!label) continue;
      const key = label.toLowerCase();
      if (!seen.has(key)) seen.set(key, label);
    }
    return [...seen.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([, label]) => label);
  }, [events]);

  const visibleEvents = useMemo(() => {
    const q = query.trim().toLowerCase();

    const matches = events.filter((event) => {
      if (q) {
        const haystack = [event.title, event.location, event.category, event.description]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (
        category !== "all" &&
        event.category?.toLowerCase() !== category.toLowerCase()
      ) {
        return false;
      }
      if (status === "open" && !isOpenStatus(event.status)) return false;
      if (status === "upcoming" && isOpenStatus(event.status)) return false;
      return true;
    });

    return matches.sort((a, b) => {
      switch (sort) {
        case "latest":
          return eventTime(b) - eventTime(a);
        case "volunteers":
          return (b.attendees ?? 0) - (a.attendees ?? 0);
        case "az":
          return a.title.localeCompare(b.title);
        default:
          return eventTime(a) - eventTime(b);
      }
    });
  }, [events, query, category, status, sort]);

  const hasFilters =
    query.trim() !== "" || category !== "all" || status !== "all";

  const clearFilters = () => {
    setQuery("");
    setCategory("all");
    setStatus("all");
    setSort("soonest");
  };

  return (
    <>
      {/* ---------------------------- Filter bar ---------------------------- */}
      <div className="border-2 border-forest bg-white p-5 shadow-[6px_6px_0_0_var(--brand)] sm:p-6 dark:border-brand dark:bg-card">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)]">
          {/* Search */}
          <label className="block min-w-0">
            <span className={authFieldLabel}>Search events</span>
            <div className="relative mt-1.5">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Title, location or cause…"
                aria-label="Search events"
                className="h-12 w-full rounded-none border-2 border-forest/25 bg-white pr-3 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-forest dark:border-white/20 dark:bg-transparent dark:focus:border-brand"
              />
            </div>
          </label>

          {/* Status */}
          <div>
            <span className={authFieldLabel}>Status</span>
            <div
              role="group"
              aria-label="Filter by status"
              className="mt-1.5 flex h-12 border-2 border-forest/25 dark:border-white/20"
            >
              {statusOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setStatus(option.value)}
                  aria-pressed={status === option.value}
                  className={cn(
                    "flex-1 border-r-2 border-forest/15 px-2 font-display text-[11px] font-bold tracking-wide uppercase transition-colors last:border-r-0 dark:border-white/15",
                    status === option.value
                      ? "bg-forest text-brand dark:bg-brand dark:text-forest"
                      : "bg-white text-forest hover:bg-brand/25 dark:bg-transparent dark:text-brand dark:hover:bg-brand/15",
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {/* Sort */}
          <label className="block">
            <span className={authFieldLabel}>Sort by</span>
            <div className="relative mt-1.5">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sort events"
                className="h-12 w-full appearance-none rounded-none border-2 border-forest/25 bg-white pr-10 pl-3 text-sm font-medium text-foreground focus:border-forest dark:border-white/20 dark:bg-night dark:focus:border-brand"
              >
                {sortOptions.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                    className="bg-white text-forest dark:bg-night dark:text-brand"
                  >
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-forest dark:text-brand" />
            </div>
          </label>
        </div>

        {/* Category chips */}
        <div className="mt-5 border-t-2 border-dashed border-forest/15 pt-4 dark:border-white/15">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="size-3.5 text-brand" />
            <span className={authFieldLabel}>Filter by category</span>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {["all", ...categories].map((item) => {
              const active = category === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  aria-pressed={active}
                  className={cn(
                    "border-2 px-3 py-1.5 font-display text-[11px] font-bold tracking-wider uppercase transition-colors",
                    active
                      ? "border-forest bg-brand text-forest dark:border-brand dark:bg-brand dark:text-forest"
                      : "border-forest/20 bg-white text-forest hover:border-brand hover:bg-brand/25 dark:border-white/20 dark:bg-transparent dark:text-brand dark:hover:bg-brand/15",
                  )}
                >
                  {item === "all" ? "All events" : item}
                </button>
              );
            })}
          </div>
        </div>

        {isDemo && (
          <p className="mt-4 flex items-start gap-2 border-l-4 border-brand bg-brand/10 px-3 py-2 text-xs leading-relaxed text-forest dark:text-brand">
            <Info className="mt-px size-3.5 shrink-0" />
            The events service isn&apos;t available right now — showing sample
            events.
          </p>
        )}
      </div>

      {/* --------------------------- Results bar --------------------------- */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <p className="font-display text-xs font-bold tracking-[0.16em] text-forest uppercase dark:text-brand">
          {visibleEvents.length} {visibleEvents.length === 1 ? "event" : "events"}{" "}
          {hasFilters ? "found" : "available"}
        </p>
        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1.5 font-display text-xs font-bold tracking-wider text-forest uppercase underline-offset-4 transition-colors hover:text-brand hover:underline dark:text-brand"
          >
            <X className="size-3.5" />
            Clear filters
          </button>
        )}
      </div>

      {/* ------------------------------ Grid ------------------------------- */}
      {visibleEvents.length === 0 ? (
        <div className="mt-6 flex flex-col items-center border-2 border-dashed border-forest/25 bg-white/60 px-6 py-14 text-center dark:border-brand/30 dark:bg-card/50">
          <SearchX className="size-9 text-brand" />
          <h2 className="heading-caps mt-4 text-xl text-forest dark:text-brand">
            {events.length === 0
              ? "No events yet"
              : "No events match your filters"}
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            {events.length === 0
              ? "Be the first to publish a volunteer opportunity in your neighbourhood."
              : "Try a different search, category or status — or start again from scratch."}
          </p>
          {hasFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className={cn(buttonStyles("primary"), "mt-6")}
            >
              Clear filters
            </button>
          ) : (
            <p className="mt-6 font-display text-[11px] font-bold tracking-[0.18em] text-muted-foreground uppercase">
              Check back soon
            </p>
          )}
        </div>
      ) : (
        <div className="mt-6 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {visibleEvents.map((event, index) => (
            <Reveal key={event._id} delay={(index % 3) * 90}>
              <EventCard event={event} />
            </Reveal>
          ))}
        </div>
      )}
    </>
  );
}
