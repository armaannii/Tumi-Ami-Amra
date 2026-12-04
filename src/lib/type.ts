export type Event = {
  _id: string;
  title: string;
  category: string;
  description?: string;
  date: string;
  time?: string;
  startTime?: string;
  endTime?: string;
  location: string;
  attendees: number;
  image: string;
  status: "upcoming" | "open" | string;
  createdBy?: string;
  createdAt?: string;
};

/** Handles legacy/capitalised values like "Open" from older records. */
export const isOpenStatus = (status?: string) =>
  status?.toLowerCase() === "open";
