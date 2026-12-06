"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Loader2, Trash2 } from "lucide-react";
import { cn } from "cn";

import { buttonStyles } from "@/lib/ui";
import { getClientToken } from "@/lib/getClientToken";

export default function DeleteEventButton({
  eventId,
  title,
}: {
  eventId: string;
  title: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const handleDelete = async () => {
    if (
      !window.confirm(
        `Delete “${title}”? Volunteers who joined will be removed too.`,
      )
    ) {
      return;
    }
    setBusy(true);

    const token = await getClientToken();

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/event-info/${eventId}`,
        {
          method: "DELETE",
          headers: {
            authorization: `Bearer ${token}`,
          }
        },
      );
      if (!response.ok) throw new Error("Delete failed");
      toast.success("Event deleted.");
      router.refresh();
    } catch (error) {
      console.error(error);
      toast.error("Could not delete this event.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleDelete()}
      disabled={busy}
      className={cn(
        buttonStyles("outline"),
        "hover:bg-red-500 flex-1 py-2.5 text-xs text-red-600 disabled:opacity-60 dark:text-red-400",
      )}
    >
      {busy ? (
        <Loader2 className="size-3.5 animate-spin" />
      ) : (
        <Trash2 className="size-3.5" />
      )}
      Delete
    </button>
  );
}
