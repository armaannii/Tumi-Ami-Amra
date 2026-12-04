import { type NextRequest } from "next/server";

import { getUserFromHeaders } from "@/lib/session";
import {
  getJoinCount,
  getJoinCounts,
  getJoinedEventIds,
  isJoined,
  joinEvent,
  leaveEvent,
} from "@/lib/joins";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const user = await getUserFromHeaders(request.headers);

  if (searchParams.get("mine")) {
    if (!user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    const eventIds = await getJoinedEventIds(user.email);
    return Response.json({ eventIds });
  }

  const idsParam = searchParams.get("ids");
  if (idsParam) {
    const ids = idsParam.split(",").filter(Boolean);
    const [counts, joinedIds] = await Promise.all([
      getJoinCounts(ids),
      user ? getJoinedEventIds(user.email) : Promise.resolve([]),
    ]);
    return Response.json({ counts, joinedIds });
  }

  const eventId = searchParams.get("eventId");
  if (!eventId) {
    return Response.json(
      { error: "Provide eventId, ids or mine" },
      { status: 400 },
    );
  }

  const [count, joined] = await Promise.all([
    getJoinCount(eventId),
    user ? isJoined(eventId, user.email) : Promise.resolve(false),
  ]);
  return Response.json({ count, joined });
}

export async function POST(request: NextRequest) {
  const user = await getUserFromHeaders(request.headers);
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const eventId = String(body.eventId ?? "");
  if (!eventId) {
    return Response.json({ error: "eventId is required" }, { status: 400 });
  }

  const count = await joinEvent(eventId, user.email);
  return Response.json({ count, joined: true });
}

export async function DELETE(request: NextRequest) {
  const user = await getUserFromHeaders(request.headers);
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const eventId = request.nextUrl.searchParams.get("eventId");
  if (!eventId) {
    return Response.json({ error: "eventId is required" }, { status: 400 });
  }

  const count = await leaveEvent(eventId, user.email);
  return Response.json({ count, joined: false });
}
