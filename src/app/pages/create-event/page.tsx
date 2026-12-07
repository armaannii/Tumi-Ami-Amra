"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { cn } from "cn";

import {
  Button,
  Form,
  Input,
  Label,
  ListBox,
  ListBoxItem,
  Select,
  SelectIndicator,
  SelectPopover,
  SelectTrigger,
  SelectValue,
  TextField,
  Description,
  TimeField,
  type TimeValue,
  FieldError,
} from "@heroui/react";
import {
  AlertCircle,
  CalendarDays,
  ImageOff,
  Info,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Users,
} from "lucide-react";

import { authClient, useSession } from "@/lib/auth-client";
import {
  authFieldInput,
  authFieldLabel,
  authOption,
  authSubmitButton,
} from "@/components/auth/auth-shell";
import { buttonStyles } from "@/lib/ui";
import { getClientToken } from "@/lib/getClientToken";
import Skeleton from "@/components/ui/skeleton";

/* ---------- Event type dropdown (plus a manual "Other" option) ---------- */
const EVENT_TYPES = [
  { id: "cleanup", label: "Cleanup" },
  { id: "plantation", label: "Plantation" },
  { id: "donation", label: "Donation" },
  { id: "relief", label: "Relief" },
  { id: "health", label: "Health" },
  { id: "blood-donation", label: "Blood Donation" },
  { id: "education", label: "Education" },
  { id: "community", label: "Community" },
  { id: "custom", label: "Other" },
];

/* ---------- Date helpers: only strictly future dates are allowed ---------- */
const toISODate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;

const TODAY = toISODate(new Date());
const TOMORROW = toISODate(new Date(Date.now() + 24 * 60 * 60 * 1000));

const isValidHttpUrl = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

/** TimeField values are Time objects — send plain 24h HH:mm strings. */
const formatTime = (value: TimeValue | null) =>
  value
    ? `${String(value.hour).padStart(2, "0")}:${String(value.minute).padStart(2, "0")}`
    : "";

type FieldName =
  | "title"
  | "description"
  | "typeKey"
  | "customType"
  | "image"
  | "location"
  | "startTime"
  | "endTime"
  | "date";

type Errors = Partial<Record<FieldName, string>>;

/* ---------- Inline validation message (neobrutalist, matches card style) ---------- */
function FieldMessage({ message }: { message?: string }) {
  if (!message) return null;

  return (
    <p
      role="alert"
      className="mt-1.5 flex items-start gap-1.5 font-display text-[11px] font-bold tracking-wide text-red-600 uppercase dark:text-red-400"
    >
      <AlertCircle className="mt-px size-3.5 shrink-0" />
      {message}
    </p>
  );
}

/** Shared page chrome: mist background, dot grid and bleeding brand blocks —
 *  the same look as the log-in/sign-up pages, but wide enough for a big form. */
function CreateEventShell({
  children,
}: {
  children: React.ReactNode;
}) {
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

export default function CreateEventPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [typeKey, setTypeKey] = useState("");
  const [customType, setCustomType] = useState("");
  const [image, setImage] = useState("");
  const [location, setLocation] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [startTime, setStartTime] = useState<TimeValue | null>(null);
  const [endTime, setEndTime] = useState<TimeValue | null>(null);

  const [errors, setErrors] = useState<Errors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imageBroken, setImageBroken] = useState(false);

  /** Live preview data (what the EventCard will look like once created). */
  const selectedType = EVENT_TYPES.find((t) => t.id === typeKey);
  const categoryLabel =
    typeKey === "custom" ? customType.trim() : (selectedType?.label ?? "");

  const dateLabel = useMemo(() => {
    if (!eventDate) return "";
    const parsed = new Date(`${eventDate}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return "";
    return parsed.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }, [eventDate]);

  const timeRangeLabel = [formatTime(startTime), formatTime(endTime)]
    .filter(Boolean)
    .join(" – ");

  const clearError = (name: FieldName) =>
    setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));

  const fieldCls = (name: FieldName) =>
    cn(
      authFieldInput,
      errors[name] && "border-red-500 dark:border-red-400",
    );

  const validate = (): Errors => {
    const next: Errors = {};

    if (title.trim().length < 4)
      next.title = "Add a title with at least 4 characters.";
    if (description.trim().length < 20)
      next.description = "Tell people more — at least 20 characters.";
    if (!typeKey) next.typeKey = "Choose an event type.";
    if (typeKey === "custom" && !customType.trim())
      next.customType = "Type your own event type.";
    if (!image.trim()) next.image = "Paste a thumbnail image URL.";
    else if (!isValidHttpUrl(image.trim()))
      next.image = "Enter a valid URL starting with http:// or https://.";
    if (location.trim().length < 3)
      next.location = "Where is the event happening?";
    if (!eventDate) next.date = "Pick the event date.";
    else if (eventDate <= TODAY)
      next.date = "The event date must be in the future.";

    return next;
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const nextErrors = validate();
    setErrors(nextErrors);

    if (Object.values(nextErrors).some(Boolean)) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setIsSubmitting(true);

    const formData = new FormData(e.currentTarget);

    const newEventInfo = {
      ...Object.fromEntries(formData.entries()),
      createdBy: session?.user.email,
      createdAt: new Date().toISOString(),
    };

    const token = await getClientToken();

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/event-info`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(newEventInfo),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to create event");
      }
      const result = await response.json();

      console.log("Event created:", result);

      toast.success("Event created successfully!");
    } catch (error) {
      console.error("Could not create the event:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ---------- Loading: checking the session ---------- */
  if (isPending) {
    return (
      <CreateEventShell>
        <CreateEventSkeleton />
      </CreateEventShell>
    );
  }

  /* ---------- Not logged in: only signed-in users can create events ---------- */
  if (!session?.user) {
    return (
      <CreateEventShell>
        <div className="flex min-h-[60vh] flex-col items-center justify-center py-6 text-center">
          <span className="inline-block border-2 border-forest/20 bg-brand/25 px-3 py-1 font-display text-[11px] font-bold tracking-[0.18em] text-forest uppercase dark:border-brand/40 dark:bg-brand/10 dark:text-brand">
            Login required
          </span>
          <h1 className="heading-caps mt-4 text-3xl text-forest sm:text-4xl dark:text-brand">
            Sign in to create an event
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
            Any logged-in user can host an event. Log in or create an account
            first — it only takes a moment.
          </p>

          <div className="mt-8 flex w-full max-w-sm flex-col gap-3 border-2 border-forest bg-white p-6 shadow-[8px_8px_0_0_var(--brand)] dark:border-brand dark:bg-card">
            <Lock className="mx-auto size-6 text-forest dark:text-brand" />
            <Link
              href="/pages/log-in"
              className={cn(buttonStyles("primary"), authSubmitButton)}
            >
              Log in to continue
            </Link>
            <Link
              href="/pages/sign-up"
              className={cn(buttonStyles("outline"), authSubmitButton)}
            >
              Create an account
            </Link>
          </div>
        </div>
      </CreateEventShell>
    );
  }

  /* ---------- Create event form ---------- */
  return (
    <CreateEventShell>
      {/* Page heading */}
      <div className="text-center">
        <span className="inline-block border-2 border-forest/20 bg-brand/25 px-3 py-1 font-display text-[11px] font-bold tracking-[0.18em] text-forest uppercase dark:border-brand/40 dark:bg-brand/10 dark:text-brand">
          Create Event
        </span>

        <h1 className="heading-caps mt-4 text-3xl text-forest sm:text-4xl dark:text-brand">
          Host your next event
        </h1>

        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          Rally your community — describe the cause, set a future date, and
          publish it to the upcoming events board.
        </p>

        {/* Creator identity: this email is stored with the event */}
        <span className="mt-5 inline-flex items-center gap-2 border-2 border-forest/20 bg-white px-3 py-1.5 text-xs font-semibold text-forest dark:border-brand/40 dark:bg-card dark:text-brand">
          <Mail className="size-3.5" />
          Creating as {session.user.email}
        </span>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-5">
        {/* ---------------------------- Form ---------------------------- */}
        <Form
          onSubmit={onSubmit}
          className="flex flex-col gap-4 border-2 border-forest bg-white p-5 shadow-[8px_8px_0_0_var(--brand)] sm:p-7 lg:col-span-3 dark:border-brand dark:bg-card"
        >
          {/* Title */}
          <TextField name="title" isRequired>
            <Label className={authFieldLabel}>Event Title</Label>

            <Input
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                clearError("title");
              }}
              placeholder="e.g. City River Clean-Up Drive"
              className={fieldCls("title")}
            />

            <FieldMessage message={errors.title} />
          </TextField>

          {/* Event type + date */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label className={cn(authFieldLabel, "mb-1.5 block")}>
                Event Type
              </Label>

              <Select
                name="category"
                selectedKey={typeKey || null}
                onSelectionChange={(key) => {
                  setTypeKey(String(key));
                  clearError("typeKey");
                  clearError("customType");
                }}
                placeholder="Select event type"
              >
                <SelectTrigger
                  type="button"
                  className={cn(
                    authFieldInput,
                    "cursor-pointer justify-between text-left",
                    errors.typeKey && "border-red-500 dark:border-red-400 ",
                  )}
                >

                  <SelectValue
                    className={cn(!typeKey && "text-muted-foreground")}
                  />
                  <SelectIndicator className={cn(!typeKey && "text-muted-foreground")} />
                </SelectTrigger>

                <SelectPopover className="z-50 w-[var(--trigger-width)] border-2 border-forest bg-white shadow-[6px_6px_0_0_var(--brand)] dark:border-brand dark:bg-card">
                  <ListBox>
                    {EVENT_TYPES.map((type) => (
                      <ListBoxItem
                        key={type.id}
                        id={type.id}
                        className={authOption}
                      >
                        {type.label}
                      </ListBoxItem>
                    ))}
                  </ListBox>
                </SelectPopover>
              </Select>

              <FieldMessage message={errors.typeKey} />
            </div>

            {/* Date: min is tomorrow (picker + native guard), plus a hard
                future-date check inside validate() */}
            <TextField name="date" isRequired>
              <Label className={authFieldLabel}>Event Date</Label>

              <Input
                type="date"
                value={eventDate}
                min={TOMORROW}
                onChange={(e) => {
                  setEventDate(e.target.value);
                  clearError("date");
                }}
                className={cn(
                  fieldCls("date"),
                  "[color-scheme:light] dark:[color-scheme:dark]",
                )}
              />
              

              <FieldMessage message={errors.date} />
            </TextField>
          </div>

          {/* Manual event type, shown when "Other" is picked */}
          {typeKey === "custom" && (
            <TextField name="customType" isRequired>
              <Label className={authFieldLabel}>Your Event Type</Label>

              <Input
                value={customType}
                onChange={(e) => {
                  setCustomType(e.target.value);
                  clearError("customType");
                }}
                placeholder="e.g. Beach De-Salination"
                className={fieldCls("customType")}
              />

              <FieldMessage message={errors.customType} />
            </TextField>
          )}


          {/* time and status */}
          <div className="grid grid-cols-2 gap-4">
            {/* time */}
            <div className="flex gap-4">
              <TimeField
                className="w-[256px]"
                name="startTime"
                value={startTime}
                onChange={setStartTime}
              >
                <Label className={authFieldLabel}> Start time </Label>
                <TimeField.Group className={fieldCls("startTime")}>
                  <TimeField.Input >{(segment) => <TimeField.Segment segment={segment} />}</TimeField.Input>
                </TimeField.Group>
              </TimeField>

              <TimeField
                className="w-[256px]"
                name="endTime"
                value={endTime}
                onChange={setEndTime}
              >
                <Label className={authFieldLabel}> End time </Label>
                <TimeField.Group className={fieldCls("endTime")}>
                  <TimeField.Input>{(segment) => <TimeField.Segment segment={segment} />}</TimeField.Input>
                </TimeField.Group>
              </TimeField>
            </div>

            {/* status */}
            <div>
              <Select isRequired className="w-full" name="status" placeholder="Select one">
                <Label className={cn(authFieldLabel, "block")}>Status</Label>
                <Select.Trigger
                  className={cn(
                    authFieldInput,
                    "cursor-pointer justify-between text-left",
                    errors.typeKey && "border-red-500 dark:border-red-400 ",
                  )}>
                  <Select.Value />
                  <Select.Indicator />
                </Select.Trigger>
                <Select.Popover className="z-50 w-[var(--trigger-width)] border-2 border-forest bg-white shadow-[6px_6px_0_0_var(--brand)] dark:border-brand dark:bg-card" >
                  <ListBox>
                    <ListBox.Item id="upcoming" className={authOption}>
                      Upcoming
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                    <ListBox.Item id="open" className={authOption}>
                      Open
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                  </ListBox>
                </Select.Popover>
                <FieldError />
              </Select>
            </div>
          </div>


          {/* Description */}
          <div className="flex flex-col gap-1.5">
            <Label className={authFieldLabel} htmlFor="ce-description">
              Description
            </Label>

            <textarea
              id="ce-description"
              name="description"
              rows={5}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                clearError("description");
              }}
              placeholder="What is this event about? What will volunteers do, and why does it matter?"
              className={cn(
                authFieldInput,
                "h-auto resize-y py-3 leading-relaxed",
                errors.description && "border-red-500 dark:border-red-400",
              )}
            />

            <div className="flex items-center justify-between gap-3">
              <FieldMessage message={errors.description} />
              <span className="ml-auto font-display text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
                {description.trim().length} / 20 min
              </span>
            </div>
          </div>

          {/* Thumbnail + location */}
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField name="image">
              <Label className={authFieldLabel}>Thumbnail Image URL</Label>

              <Input
                value={image}
                onChange={(e) => {
                  setImage(e.target.value);
                  setImageBroken(false);
                  clearError("image");
                }}
                placeholder="https://images.pexels.com/…"
                className={fieldCls("image")}
              />

              <FieldMessage message={errors.image} />
            </TextField>

            <TextField name="location">
              <Label className={authFieldLabel}>Location</Label>

              <Input
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  clearError("location");
                }}
                placeholder="e.g. Hatirjheel, Dhaka"
                className={fieldCls("location")}
              />

              <FieldMessage message={errors.location} />
            </TextField>
          </div>

          {/* Submit */}
          <div className="mt-1 flex flex-col gap-3 border-t-2 border-dashed border-forest/15 pt-4 dark:border-white/15 sm:flex-row sm:items-center">
            <Button
              type="submit"
              className={cn(buttonStyles("primary"), authSubmitButton, "sm:flex-1")}
              isDisabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Creating…
                </>
              ) : (
                "Create Event"
              )}
            </Button>

            <Link
              href="/"
              className={cn(
                buttonStyles("outline"),
                authSubmitButton,
                "sm:w-auto",
              )}
            >
              Cancel
            </Link>
          </div>
        </Form>

        {/* -------------------------- Preview -------------------------- */}
        <aside className="lg:col-span-2">
          <div className="lg:sticky lg:top-24">
            <p className="font-display text-[11px] font-bold tracking-[0.2em] text-forest uppercase dark:text-brand">
              Live preview
            </p>

            {/* Same shape as the EventCard on the home page */}
            <article className="group mt-3 flex flex-col border-2 border-forest/15 bg-white dark:border-white/15 dark:bg-card">
              <div className="relative aspect-[16/10] overflow-hidden">
                {image.trim() && isValidHttpUrl(image.trim()) && !imageBroken ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={image.trim()}
                    alt="Event thumbnail preview"
                    onError={() => setImageBroken(true)}
                    className="size-full object-cover"
                  />
                ) : (
                  <div className="flex size-full flex-col items-center justify-center gap-2 bg-forest/5 dark:bg-white/5">
                    <ImageOff className="size-6 text-muted-foreground" />
                    <span className="font-display text-[10px] font-bold tracking-[0.18em] text-muted-foreground uppercase">
                      Thumbnail preview
                    </span>
                  </div>
                )}

                <span className="absolute top-3 left-3 bg-brand px-2.5 py-1 font-display text-[11px] font-bold tracking-wider text-forest uppercase">
                  {categoryLabel || "Event type"}
                </span>
                <span className="absolute top-3 right-3 bg-white/95 px-2.5 py-1 font-display text-[11px] font-bold tracking-wider text-forest uppercase">
                  Upcoming
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h3 className="font-display text-lg leading-snug font-bold text-forest uppercase transition-colors dark:text-brand dark:group-hover:text-white">
                  {title.trim() || "Your event title"}
                </h3>

                <ul className="mt-3.5 space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <CalendarDays className="size-4 shrink-0 text-brand" />
                    <span>
                      {dateLabel || "Event date"}
                      {timeRangeLabel && ` · ${timeRangeLabel}`}
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <MapPin className="size-4 shrink-0 text-brand" />
                    <span>{location.trim() || "Location"}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Users className="size-4 shrink-0 text-brand" />
                    <span>0 volunteers joined</span>
                  </li>
                </ul>

                <span
                  aria-hidden="true"
                  className={cn(
                    buttonStyles("outline"),
                    "mt-5 w-full cursor-not-allowed py-2.5 text-center text-xs opacity-60",
                  )}
                >
                  View Details
                </span>
              </div>
            </article>

            {/* Rules reminder */}
            <div className="mt-4 border-2 border-dashed border-forest/25 p-4 dark:border-brand/30">
              <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                <Info className="mt-0.5 size-3.5 shrink-0 text-brand" />
                <span>
                  Your email is saved as the event creator, and only future
                  dates are accepted — past dates are rejected.
                </span>
              </p>
            </div>
          </div>
        </aside>
      </div>
    </CreateEventShell>
  );
}

function CreateEventSkeleton() {
  return (
    <div aria-busy="true">
      <span className="sr-only">Loading the event form…</span>

      <div className="text-center">
        <Skeleton className="mx-auto h-7 w-32" />
        <Skeleton className="mx-auto mt-4 h-10 w-80 max-w-full" />
        <Skeleton className="mx-auto mt-3 h-4 w-96 max-w-full" />
        <Skeleton className="mx-auto mt-5 h-8 w-60" />
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-5">
        <div className="border-2 border-forest bg-white p-5 shadow-[8px_8px_0_0_var(--brand)] sm:p-7 lg:col-span-3 dark:border-brand dark:bg-card">
          <div className="space-y-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-12 w-full" />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {[0, 1].map((item) => (
              <div key={item} className="space-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-12 w-full" />
              </div>
            ))}
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {[0, 1].map((item) => (
              <div key={item} className="space-y-2">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-12 w-full" />
              </div>
            ))}
          </div>

          <div className="mt-4 space-y-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-32 w-full" />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {[0, 1].map((item) => (
              <div key={item} className="space-y-2">
                <Skeleton className="h-3 w-28" />
                <Skeleton className="h-12 w-full" />
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-col gap-3 border-t-2 border-dashed border-forest/15 pt-4 dark:border-white/15 sm:flex-row">
            <Skeleton className="h-12 flex-1" />
            <Skeleton className="h-12 flex-1" />
          </div>
        </div>

        <div className="lg:col-span-2">
          <Skeleton className="h-3 w-24" />
          <div className="mt-3 border-2 border-forest/15 bg-white dark:border-white/15 dark:bg-card">
            <Skeleton className="aspect-[16/10] w-full" />
            <div className="space-y-3 p-5">
              <Skeleton className="h-6 w-4/5" />
              <Skeleton className="h-4 w-3/5" />
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="mt-5 h-10 w-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
