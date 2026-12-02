"use client";

import toast from "react-hot-toast";
import { cn } from "cn";
import { buttonStyles } from "@/lib/ui";

type JoinEventButtonProps = {
  eventTitle: string;
  closed?: boolean;
};

/** Demo join action — shows toast feedback until a join endpoint exists. */
export default function JoinEventButton({
  eventTitle,
  closed = false,
}: JoinEventButtonProps) {
  const handleJoin = () => {
    toast.success(`You're joining “${eventTitle}”!`);
  };

  return (
    <button
      type="button"
      onClick={handleJoin}
      disabled={closed}
      className={cn(
        buttonStyles("primary"),
        "w-full cursor-pointer sm:w-auto",
        closed && "cursor-not-allowed opacity-60",
      )}
    >
      {closed ? "Registration closed" : "Join this event"}
    </button>
  );
}
