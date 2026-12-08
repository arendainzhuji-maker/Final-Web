import Database from "better-sqlite3";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const db = new Database(path.join(root, "data", "last-stop-mail.sqlite"), { readonly: true });
const c = db.prepare("SELECT id, slug, neighbourhood FROM campaigns WHERE slug = ?").get("demo-showcase-16");
console.log(JSON.stringify(c));
db.close();
