"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";
import { cn } from "cn";

import {
  authFieldInput,
  authFieldLabel,
  authSubmitButton,
} from "@/components/auth/auth-shell";
import { buttonStyles } from "@/lib/ui";
import { Event, isOpenStatus } from "@/lib/type";
import { getClientToken } from "@/lib/getClientToken";
import { useSession } from "@/lib/auth-client";

const CATEGORIES = [
  "Cleanup",
  "Plantation",
  "Donation",
  "Relief",
  "Health",
  "Blood Donation",
  "Education",
  "Community",
];

const toInputDate = (value?: string) => {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, "0")}-${String(parsed.getDate()).padStart(2, "0")}`;
};

const inputTime = (value?: string) => value?.slice(0, 5) ?? "";

const isValidHttpUrl = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

/** Prefilled form for updating an event the signed-in user created. */
export default function EventEditForm({ event }: { event: Event }) {
  const router = useRouter();
  const { data: session } = useSession();

  const matchingCategory = CATEGORIES.find(
    (category) => category.toLowerCase() === event.category?.toLowerCase(),
  );

  const [title, setTitle] = useState(event.title ?? "");
  const [category, setCategory] = useState(matchingCategory ?? "Other");
  const [customCategory, setCustomCategory] = useState(
    matchingCategory ? "" : (event.category ?? ""),
  );
  const [description, setDescription] = useState(event.description ?? "");
  const [image, setImage] = useState(event.image ?? "");
  const [location, setLocation] = useState(event.location ?? "");
  const [date, setDate] = useState(toInputDate(event.date));
  const [startTime, setStartTime] = useState(inputTime(event.startTime));
  const [endTime, setEndTime] = useState(inputTime(event.endTime));
  const [status, setStatus] = useState(
    isOpenStatus(event.status) ? "open" : "upcoming",
  );
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (title.trim().length < 4) return toast.error("Add a longer title.");
    if (description.trim().length < 20)
      return toast.error("Add at least 20 characters of description.");
    if (location.trim().length < 3) return toast.error("Add a location.");
    if (!date) return toast.error("Pick an event date.");
    if (!isValidHttpUrl(image.trim()))
      return toast.error("Enter a valid thumbnail URL.");
    if (category === "Other" && !customCategory.trim())
      return toast.error("Type your event type.");

    const formData = new FormData(e.currentTarget);
    const newData = Object.fromEntries(formData.entries());

    if (!session) {
      router.push("/pages/log-in");
      return;
    }

    setBusy(true);

    const token = await getClientToken();

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/event-info/${event._id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(newData),
        },
      );

      if (!response.ok) throw new Error("Update failed");
      toast.success("Event updated.");
      router.push("/pages/manage-events");
      router.refresh();
    } catch (error) {
      console.error(error);
      toast.error("Could not update this event.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 border-2 border-forest bg-white p-5 shadow-[8px_8px_0_0_var(--brand)] sm:p-7 dark:border-brand dark:bg-card"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className={authFieldLabel}>Event Title</span>
          <input
            name="title"
            className={authFieldInput}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className={authFieldLabel}>Event Type</span>
          <select
            name="category"
            className={authFieldInput}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
            <option value="Other">Other</option>
          </select>
        </label>

        {category === "Other" && (
          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className={authFieldLabel}>Your Event Type</span>
            <input
              name="category"
              className={authFieldInput}
              value={customCategory}
              onChange={(e) => setCustomCategory(e.target.value)}
              placeholder="e.g. Food Distribution"
            />
          </label>
        )}

        <label className="flex flex-col gap-1.5">
          <span className={authFieldLabel}>Event Date</span>
          <input
            name="date"
            type="date"
            className={authFieldInput}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className={authFieldLabel}>Status</span>
          <select
            name="status"
            className={authFieldInput}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="upcoming">Upcoming</option>
            <option value="open">Open</option>
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className={authFieldLabel}>Start Time</span>
          <input
            name="startTime"
            type="time"
            className={authFieldInput}
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className={authFieldLabel}>End Time</span>
          <input
            name="endTime"
            type="time"
            className={authFieldInput}
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
          />
        </label>

        <label className="flex flex-col gap-1.5 sm:col-span-2">
          <span className={authFieldLabel}>Description</span>
          <textarea
            name="description"
            rows={5}
            className={cn(authFieldInput, "h-auto resize-y py-3")}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className={authFieldLabel}>Thumbnail Image URL</span>
          <input
            name="image"
            className={authFieldInput}
            value={image}
            onChange={(e) => setImage(e.target.value)}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className={authFieldLabel}>Location</span>
          <input
            name="location"
            className={authFieldInput}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </label>
      </div>

      <div className="mt-1 flex flex-col gap-3 border-t-2 border-dashed border-forest/15 pt-4 dark:border-white/15 sm:flex-row sm:items-center">
        <button
          type="submit"
          disabled={busy}
          className={cn(buttonStyles("primary"), authSubmitButton, "sm:flex-1 flex-1")}
        >
          {busy ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Saving…
            </>
          ) : (
            "Save Changes"
          )}
        </button>
        <button
          type="button"
          onClick={() => router.push("/pages/manage-events")}
          className={cn(buttonStyles("outline"), authSubmitButton, "flex-1")}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
