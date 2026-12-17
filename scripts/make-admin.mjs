// Gives an existing account the admin role. Usage: node scripts/make-admin.mjs you@example.com
import postgres from "postgres";
import "./load-env.mjs";
const email = process.argv[2];
if (!email || !process.env.DATABASE_URL) { console.error("Usage: DATABASE_URL=... node scripts/make-admin.mjs you@example.com"); process.exit(1); }
const sql = postgres(process.env.DATABASE_URL, { max: 1 });
const rows = await sql`update users set role = 'admin' where email = ${email} returning email`;
console.log(rows.length ? `${email} is now an admin.` : `No account with ${email}. Register first.`);
await sql.end();
