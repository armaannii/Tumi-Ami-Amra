"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Check, Loader2 } from "lucide-react";
import { cn } from "cn";

import { buttonStyles } from "@/lib/ui";
import { useSession } from "@/lib/auth-client";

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

  const { data: session, isPending } = useSession();
  const isLoggedIn = !!session?.user;

  const url = "http://localhost:5000";

  const handleToggle = async () => {
    if (isPending || busy) return;
    if (!isLoggedIn) {
      toast.error("Please log in to continue.");
      router.push("/sign-in");
      return;
    }
    setBusy(true);

    const { name, email} = session.user;

    try {
      const response = await fetch(
        joined ? `${url}/event-joins-user/${eventId}` : `${url}/event-joins-user`,
        {
          method: joined ? "DELETE" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: joined ? JSON.stringify({ email }) : JSON.stringify({ eventId, name, email }),
        }
      );

      // console.log('response', response);

      if (response.status === 401) {
        toast.error("Log in to join this event.");
        return;
      }
      if (!response.ok) {
        throw new Error("Could not update registration");
      }

      const nextJoined = !joined;
      setJoined(nextJoined);
      toast.success(
        nextJoined
          ? `You're joining “${eventTitle}”!`
          : `You left “${eventTitle}”.`,
      );
      if (!nextJoined) onLeave?.();
      router.refresh();
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isPending || busy || (closed && !joined)}
      className={cn(
        buttonStyles(joined ? "outline" : "primary"),
        "w-full cursor-pointer sm:w-auto",
        (isPending || busy || (closed && !joined)) &&
        "cursor-not-allowed opacity-60",
        className,
      )}
    >
      {isPending ? (
        "Checking..."
      ) : !isLoggedIn ? (
        "Log in to join"
      ) : busy ? (
        <>
          <Loader2 className="size-4 animate-spin" />
          Working…
        </>
      ) : closed && !joined ? (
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
