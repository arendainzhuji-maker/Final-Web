import Database from "better-sqlite3";
const db = new Database("data/last-stop-mail.sqlite");
const row = db.prepare("SELECT id FROM campaigns WHERE slug = ?").get("demo-showcase-16");
console.log(row.id);
db.close();
