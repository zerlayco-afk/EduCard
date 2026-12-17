// Adds the clearly-labelled demonstration partners (is_demo = true) so the directory and map have something to show.
// Remove them any time: Admin → Partners → "Remove all demo entries", or: delete from partners where is_demo;
import postgres from "postgres";
import { readFileSync } from "node:fs";
import "./load-env.mjs";
if (!process.env.DATABASE_URL) { console.error("DATABASE_URL is not set"); process.exit(1); }
const sql = postgres(process.env.DATABASE_URL, { max: 1, onnotice: () => {} });
const rows = JSON.parse(readFileSync("data/demo-partners.json", "utf8"));
for (const p of rows) {
  await sql`
    insert into partners (slug, name, category, description, discount_pct, discount_terms, address, district, lat, lng, is_demo, featured)
    values (${p.slug}, ${p.name}, ${p.category}, ${p.description}, ${p.discount_pct}, ${p.discount_terms},
            ${"Sample address (demo) · " + p.district + " district"}, ${p.district}, ${p.lat}, ${p.lng}, true, ${p.featured ?? false})
    on conflict (slug) do nothing`;
}
console.log(`Demo partners ready (${rows.length}).`);
await sql.end();
