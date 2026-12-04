import { getDb } from "@/lib/mongo";

export type EventJoin = {
  eventId: string;
  email: string;
  joinedAt: string;
};

let indexReady: Promise<unknown> | null = null;

async function joinCollection() {
  const collection = getDb().collection<EventJoin>("event_joins");

  if (!indexReady) {
    indexReady = collection.createIndex({ eventId: 1, email: 1 }, { unique: true });
  }
  await indexReady;
  return collection;
}

/** Number of real join records for one event. */
export async function getJoinCount(eventId: string): Promise<number> {
  const collection = await joinCollection();
  return collection.countDocuments({ eventId });
}

/** Counts for several events in a single query. */
export async function getJoinCounts(
  eventIds: string[],
): Promise<Record<string, number>> {
  if (eventIds.length === 0) return {};
  const collection = await joinCollection();
  const rows = await collection
    .aggregate<{ _id: string; count: number }>([
      { $match: { eventId: { $in: eventIds } } },
      { $group: { _id: "$eventId", count: { $sum: 1 } } },
    ])
    .toArray();

  return Object.fromEntries(rows.map((row) => [row._id, row.count]));
}

/** Event IDs the given user has joined. */
export async function getJoinedEventIds(email: string): Promise<string[]> {
  const collection = await joinCollection();
  return collection.distinct("eventId", { email });
}

export async function isJoined(eventId: string, email: string): Promise<boolean> {
  const collection = await joinCollection();
  return (await collection.countDocuments({ eventId, email })) > 0;
}

export async function joinEvent(eventId: string, email: string): Promise<number> {
  const collection = await joinCollection();
  await collection.updateOne(
    { eventId, email },
    { $setOnInsert: { eventId, email, joinedAt: new Date().toISOString() } },
    { upsert: true },
  );
  return getJoinCount(eventId);
}

export async function leaveEvent(eventId: string, email: string): Promise<number> {
  const collection = await joinCollection();
  await collection.deleteOne({ eventId, email });
  return getJoinCount(eventId);
}

export async function deleteJoinsForEvent(eventId: string): Promise<void> {
  const collection = await joinCollection();
  await collection.deleteMany({ eventId });
}
