import "server-only";
import postgres from "postgres";

declare global {
  // eslint-disable-next-line no-var
  var __educardSql: postgres.Sql | undefined;
}

function create() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. See README → Environment variables.");
  return postgres(url, {
    max: Number(process.env.DATABASE_POOL_SIZE || 5),
    idle_timeout: 20,
    prepare: !/pooler\.supabase\.com:6543/.test(url),
    onnotice: () => {},
    transform: { undefined: null },
  });
}

/** Lazily created so builds without DATABASE_URL still succeed. */
export const sql: postgres.Sql = new Proxy((() => {}) as unknown as postgres.Sql, {
  get(_t, prop) {
    globalThis.__educardSql ??= create();
    return Reflect.get(globalThis.__educardSql, prop);
  },
  apply(_t, thisArg, args) {
    globalThis.__educardSql ??= create();
    return Reflect.apply(globalThis.__educardSql as unknown as (...a: unknown[]) => unknown, thisArg, args);
  },
});

export type Tx = postgres.TransactionSql;
export const hasDatabase = () => Boolean(process.env.DATABASE_URL);
