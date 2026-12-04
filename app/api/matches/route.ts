import { CURRENT_USER } from "@/lib/constants";
import { getDb } from "@/lib/db";
import { getMatches } from "@/lib/services/discoverService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function GET() {
  try {
    const db = getDb();
    const matches = getMatches(db, CURRENT_USER.id);

    return Response.json(
      { matches },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch {
    return Response.json(
      { error: "Something went wrong" },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}