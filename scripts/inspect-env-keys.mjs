import fs from "fs";

const file = process.argv[2] || ".env.vercel";
const text = fs.readFileSync(file, "utf8");
const keys = [
  "TURSO_DATABASE_URL",
  "TURSO_AUTH_TOKEN",
  "SESSION_SECRET",
  "ADMIN_EMAIL",
  "BLOB_STORE_ID",
  "BLOB_READ_WRITE_TOKEN",
  "BLOB_WEBHOOK_PUBLIC_KEY",
  "NEXT_PUBLIC_SITE_URL",
];

for (const key of keys) {
  const match = text.match(new RegExp(`^${key}=(.*)$`, "m"));
  if (!match) {
    console.log(`${key}: MISSING`);
    continue;
  }
  let value = match[1].trim();
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    value = value.slice(1, -1);
  }
  const placeholder = /SENSITIVE|replace them with local/i.test(value);
  console.log(
    `${key}: len=${value.length} placeholder=${placeholder} starts=${JSON.stringify(value.slice(0, 18))}`,
  );
}
