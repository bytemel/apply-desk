import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { withMeta, metaFor, pageTarget } from "../lib/page.js";

const html = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");

test("a programme link gets its own title, preview and heading", () => {
  const out = withMeta(html, metaFor("a", "abc123", { name: "Women in Tech Fellowship", about: "Six months, KES 200,000." }));
  assert.match(out, /<title>Apply: Women in Tech Fellowship<\/title>/);
  assert.match(out, /<meta property="og:title" content="Apply: Women in Tech Fellowship">/);
  assert.match(out, /<meta property="og:description" content="Six months, KES 200,000.">/);
  assert.match(out, /<meta property="og:url" content="https:\/\/apply-desk-omega.vercel.app\/a\/abc123">/);
  assert.match(out, /<link rel="canonical" href="https:\/\/apply-desk-omega.vercel.app\/a\/abc123">/);
  assert.match(out, /<h1 id="title">Women in Tech Fellowship<\/h1>/);
  assert.doesNotMatch(out, /noindex/);
});

test("private pages are kept out of search", () => {
  assert.match(withMeta(html, metaFor("r", "abc123", { name: "X" })), /<meta name="robots" content="noindex">\n<\/head>/);
  assert.match(withMeta(html, metaFor("m", "abc123", { name: "X" })), /<title>Admin: X<\/title>/);
});

test("names are escaped and never read as replacement patterns", () => {
  const out = withMeta(html, metaFor("a", "abc123", { name: `<script>alert(1)</script> "$1" & $&`, about: "" }));
  assert.ok(!out.includes("<script>alert"));
  assert.match(out, /<title>Apply: &lt;script&gt;alert\(1\)&lt;\/script&gt; &quot;\$1&quot; &amp; \$&amp;<\/title>/);
  assert.match(out, /content="Apply to &lt;script&gt;/);
});

test("the page and slug come from the rewrite query or the path", () => {
  const v = ["a", "m", "r"];
  assert.deepEqual(pageTarget("https://x.app/api/page?view=a&slug=Demo", v), { view: "a", slug: "demo" });
  assert.deepEqual(pageTarget("https://x.app/r/demo", v), { view: "r", slug: "demo" });
  assert.equal(pageTarget("https://x.app/api/page?view=x&slug=demo", v), null);
  assert.equal(pageTarget("https://x.app/api/page?view=a&slug=../etc", v), null);
  assert.equal(pageTarget("https://x.app/", v), null);
});
