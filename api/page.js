// Serves the app page for /a, /m and /r links with the programme's name in the title and share preview.
// Read only: one select by slug, no table setup, no demo rebuild, so a link preview never writes.
// Anything that fails falls back to the plain page, which sets its title in the browser as before.
import { readFile } from "node:fs/promises";
import { withMeta, metaFor, pageTarget } from "../lib/page.js";

let shell = null;
async function plainPage(request) {
  shell ??= await readFile(new URL("../public/index.html", import.meta.url), "utf8").catch(() => null);
  return shell ?? (await fetch(new URL("/", request.url))).text();
}

export async function GET(request) {
  let html = await plainPage(request);
  try {
    const t = pageTarget(request.url, ["a", "m", "r"]);
    if (t && process.env.DATABASE_URL) {
      const { db } = await import("../lib/db.js");
      const [p] = await db()`select name, about from apply_desk.programmes where slug = ${t.slug}`;
      if (p) html = withMeta(html, metaFor(t.view, t.slug, p));
    }
  } catch (e) {
    console.error(e);
  }
  return new Response(html, {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=0, s-maxage=300, stale-while-revalidate=86400" },
  });
}

// Link checkers and some preview bots send HEAD first.
export async function HEAD(request) {
  const res = await GET(request);
  return new Response(null, { status: res.status, headers: res.headers });
}
