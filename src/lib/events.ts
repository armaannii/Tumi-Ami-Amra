
export type Event = {
  _id: string;
  title: string;
  category: string;
  date: string;
  time: string;
  location: string;
  attendees: number;
  image: string;
  status: "upcoming" | "open";
};

