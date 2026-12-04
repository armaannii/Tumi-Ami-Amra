"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Check, Loader2 } from "lucide-react";
import { cn } from "cn";

import { buttonStyles } from "@/lib/ui";

type JoinEventButtonProps = {
  eventId: string;
  eventTitle: string;
  closed?: boolean;
  initialJoined?: boolean;
  onLeave?: () => void;
  className?: string;
};

/** Joins or leaves an event. Membership is stored per signed-in user. */
export default function JoinEventButton({
  eventId,
  eventTitle,
  closed = false,
  initialJoined = false,
  onLeave,
  className,
}: JoinEventButtonProps) {
  const router = useRouter();
  const [joined, setJoined] = useState(initialJoined);
  const [busy, setBusy] = useState(false);

  const url = process.env.NEXT_PUBLIC_SERVER_EVENT_INFO_URL;

  const handleToggle = async () => {
    
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={closed || busy}
      className={cn(
        buttonStyles(joined ? "outline" : "primary"),
        "w-full cursor-pointer sm:w-auto",
        (closed || busy) && "cursor-not-allowed opacity-60",
        className,
      )}
    >
      {busy ? (
        <>
          <Loader2 className="size-4 animate-spin" />
          Working…
        </>
      ) : closed ? (
        "Registration closed"
      ) : joined ? (
        <>
          <Check className="size-4" />
          Joined — Leave
        </>
      ) : (
        "Join this event"
      )}
    </button>
  );
}
