import { type NextRequest } from "next/server";

import { getUserFromHeaders } from "@/lib/session";
import { deleteJoinsForEvent } from "@/lib/joins";
import { deleteEventById, findEventById, updateEventById } from "@/lib/event-store";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: RouteContext) {
  const { id } = await params;
  const event = await findEventById(id);
  if (!event) {
    return Response.json({ error: "Event not found" }, { status: 404 });
  }
  return Response.json(event);
}

/** Only the logged-in creator of an event may change or remove it. */
async function requireOwner(id: string, email: string) {
  const event = await findEventById(id);
  if (!event) return { error: "Event not found", status: 404 } as const;
  if (!event.createdBy || event.createdBy !== email) {
    return { error: "Forbidden", status: 403 } as const;
  }
  return { event } as const;
}

export async function PUT(request: NextRequest, { params }: RouteContext) {
  const { id } = await params;
  const user = await getUserFromHeaders(request.headers);
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const access = await requireOwner(id, user.email);
  if ("error" in access) {
    return Response.json({ error: access.error }, { status: access.status });
  }

  const patch = await request.json().catch(() => null);
  if (!patch || typeof patch !== "object") {
    return Response.json({ error: "Invalid body" }, { status: 400 });
  }

  await updateEventById(id, patch);
  return Response.json({ ok: true });
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const { id } = await params;
  const user = await getUserFromHeaders(request.headers);
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const access = await requireOwner(id, user.email);
  if ("error" in access) {
    return Response.json({ error: access.error }, { status: access.status });
  }

  await deleteEventById(id);
  await deleteJoinsForEvent(id);
  return Response.json({ ok: true });
}
