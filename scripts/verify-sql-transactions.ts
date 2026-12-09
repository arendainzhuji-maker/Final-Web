import { getSqlDatabase, resetSqlClient, sqlAll, sqlRun } from "../src/lib/sql";

async function main() {
  resetSqlClient();
  const db = getSqlDatabase();
  await sqlRun("CREATE TABLE IF NOT EXISTS _tx_probe (id TEXT PRIMARY KEY)");
  await sqlRun("DELETE FROM _tx_probe");

  await db.transaction(async () => {
    await db.prepare("INSERT INTO _tx_probe(id) VALUES (?)").run("a");
  })();

  let rolled = false;
  try {
    await db.transaction(async () => {
      await db.prepare("INSERT INTO _tx_probe(id) VALUES (?)").run("b");
      throw new Error("boom");
    })();
  } catch {
    rolled = true;
  }

  const rows = await sqlAll<{ id: string }>("SELECT id FROM _tx_probe ORDER BY id");
  await sqlRun("DROP TABLE IF EXISTS _tx_probe");
  resetSqlClient();

  const ids = rows.map((r) => r.id);
  if (!rolled || ids.length !== 1 || ids[0] !== "a") {
    console.error({ rolled, ids });
    process.exit(1);
  }
  console.log(JSON.stringify({ ok: true, commit: true, rollback: true, ids }));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
