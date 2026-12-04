import { auth } from "@/lib/auth";

/** The signed-in user behind a request, or null when there is no session. */
export async function getUserFromHeaders(headers: Headers) {
  const session = await auth.api.getSession({ headers });
  return session?.user ?? null;
}
