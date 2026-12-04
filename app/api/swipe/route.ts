import { CURRENT_USER } from "@/lib/constants";
import { getDb } from "@/lib/db";
import { swipeRequestSchema } from "@/lib/schemas";
import { NotFoundError, swipe } from "@/lib/services/discoverService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Invalid JSON body" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const parsed = swipeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Invalid request body" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const db = getDb();
    const result = swipe(
      db,
      CURRENT_USER.id,
      parsed.data.profileId,
      parsed.data.action
    );

    return Response.json(result, { status: 200, headers: NO_STORE_HEADERS });
  } catch (error) {
    if (error instanceof NotFoundError) {
      return Response.json(
        { error: "Profile not found" },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    return Response.json(
      { error: "Something went wrong" },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}