import { CURRENT_USER } from "@/lib/constants";
import { getDb } from "@/lib/db";
import { feedLimitSchema } from "@/lib/schemas";
import { getFeed } from "@/lib/services/discoverService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawLimit = searchParams.get("limit");

    let limit: number | undefined;
    if (rawLimit !== null) {
      const parsed = feedLimitSchema.safeParse(rawLimit);
      if (!parsed.success) {
        return Response.json(
          { error: "Invalid limit parameter" },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      limit = parsed.data;
    }

    const db = getDb();
    const profiles = getFeed(db, CURRENT_USER.id, limit);

    return Response.json(
      { profiles },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch {
    return Response.json(
      { error: "Something went wrong" },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}