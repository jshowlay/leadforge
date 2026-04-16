/**
 * Applies SQL migrations in db/migrations/ in filename order.
 * Usage: DATABASE_URL=... npm run db:migrate
 */
const fs = require("fs");
const path = require("path");
const pg = require("pg");

const root = path.join(__dirname, "..");
const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is required");
  process.exit(1);
}

const ssl =
  url.includes("localhost") || url.includes("127.0.0.1")
    ? undefined
    : { rejectUnauthorized: false };

async function main() {
  const client = new pg.Client({ connectionString: url, ssl });
  await client.connect();

  const dir = path.join(root, "db", "migrations");
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  for (const file of files) {
    const sql = fs.readFileSync(path.join(dir, file), "utf8");
    console.log("Applying:", file);
    await client.query(sql);
  }

  await client.end();
  console.log("Migrations complete.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
