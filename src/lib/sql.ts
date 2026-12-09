import { createClient, type Client, type InStatement, type ResultSet, type Transaction } from "@libsql/client";
import { AsyncLocalStorage } from "async_hooks";
import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";

type SqlValue = string | number | bigint | boolean | null | Uint8Array;
export type SqlArgs = SqlValue[] | Record<string, SqlValue>;
type Executor = Pick<Client, "execute" | "batch">;

const globalSql = globalThis as unknown as { lsmSql?: Client };
const txStore = new AsyncLocalStorage<Transaction>();

function databaseUrl() {
  const configured = process.env.TURSO_DATABASE_URL?.trim() || process.env.LIBSQL_URL?.trim();
  if (configured) return configured;
  const filename = path.resolve(process.cwd(), "data", "turso-local.db");
  fs.mkdirSync(path.dirname(filename), { recursive: true });
  return pathToFileURL(filename).href;
}

export function getSql(): Client {
  if (!globalSql.lsmSql) {
    const url = databaseUrl();
    globalSql.lsmSql = createClient({
      url,
      authToken: url.startsWith("file:") ? undefined : process.env.TURSO_AUTH_TOKEN?.trim() || undefined,
    });
  }
  return globalSql.lsmSql;
}

function executor(): Executor {
  return txStore.getStore() || getSql();
}

function statement(sql: string, args: SqlArgs = []): InStatement {
  return { sql, args };
}

export function sqlExecute(sql: string, args: SqlArgs = []): Promise<ResultSet> {
  return executor().execute(statement(sql, args));
}

export async function sqlAll<T>(sql: string, args: SqlArgs = []): Promise<T[]> {
  const result = await sqlExecute(sql, args);
  return result.rows as unknown as T[];
}

export async function sqlGet<T>(sql: string, args: SqlArgs = []): Promise<T | undefined> {
  const rows = await sqlAll<T>(sql, args);
  return rows[0];
}

export function sqlRun(sql: string, args: SqlArgs = []): Promise<ResultSet> {
  return sqlExecute(sql, args);
}

export function sqlBatch(statements: InStatement[]): Promise<ResultSet[]> {
  return executor().batch(statements, "write");
}

function argsOf(args: unknown[]): SqlArgs {
  if (args.length === 1 && args[0] && typeof args[0] === "object" && !Array.isArray(args[0]) && !(args[0] instanceof Uint8Array)) {
    return args[0] as Record<string, SqlValue>;
  }
  return args as SqlValue[];
}

class SqlStatement {
  constructor(private readonly query: string) {}

  all<T>(...args: unknown[]) {
    return sqlAll<T>(this.query, argsOf(args));
  }

  get<T>(...args: unknown[]) {
    return sqlGet<T>(this.query, argsOf(args));
  }

  run(...args: unknown[]) {
    return sqlRun(this.query, argsOf(args));
  }
}

export class SqlDatabase {
  prepare(query: string) {
    return new SqlStatement(query);
  }

  async exec(script: string) {
    const statements = script
      .split(";")
      .map((query) => query.trim())
      .filter(Boolean)
      .map((sql) => ({ sql, args: [] as SqlArgs }));
    if (statements.length) await sqlBatch(statements);
  }

  /** Returns a runner that executes callback inside a real write transaction. */
  transaction<T>(callback: () => Promise<T>) {
    return async () => {
      if (txStore.getStore()) return callback();
      const tx = await getSql().transaction("write");
      try {
        const result = await txStore.run(tx, callback);
        await tx.commit();
        return result;
      } catch (error) {
        try {
          await tx.rollback();
        } catch {
          /* already aborted */
        }
        throw error;
      }
    };
  }
}

const database = new SqlDatabase();

export function getSqlDatabase() {
  return database;
}

/** Reset cached client (tests / migration scripts). */
export function resetSqlClient() {
  globalSql.lsmSql?.close();
  globalSql.lsmSql = undefined;
}
