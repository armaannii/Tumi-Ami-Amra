import { ObjectId } from "mongodb";

import { getDb } from "@/lib/mongo";
import type { Event } from "@/lib/type";

const EVENTS_COLLECTION = "event-info";

/** The stored document has a real ObjectId; the API exposes it as a string. */
type EventDoc = Omit<Event, "_id"> & { _id: ObjectId };

function events() {
  return getDb().collection<EventDoc>(EVENTS_COLLECTION);
}

function byId(id: string) {
  try {
    return { _id: new ObjectId(id) };
  } catch {
    return null;
  }
}

export async function findEventById(id: string): Promise<Event | null> {
  const filter = byId(id);
  if (!filter) return null;
  const doc = await events().findOne(filter);
  if (!doc) return null;
  return { ...doc, _id: doc._id.toString() };
}

export async function updateEventById(
  id: string,
  patch: Omit<Partial<Event>, "_id">,
): Promise<void> {
  const filter = byId(id);
  if (!filter) return;
  await events().updateOne(filter, { $set: patch });
}

export async function deleteEventById(id: string): Promise<void> {
  const filter = byId(id);
  if (!filter) return;
  await events().deleteOne(filter);
}
