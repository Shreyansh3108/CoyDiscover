import { createDb, getDatabasePath } from "@/lib/db";
import { resetDemo } from "@/lib/seed";

const dbPath = getDatabasePath();
const db = createDb(dbPath);

try {
  resetDemo(db);
  const { count } = db
    .prepare("SELECT COUNT(*) AS count FROM profiles")
    .get() as { count: number };
  console.log(`Seeded ${count} profiles in ${dbPath}`);
} finally {
  db.close();
}