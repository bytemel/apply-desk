// Gives /a, /m and /r pages their own title and share preview, so a link pasted in WhatsApp
// names the programme instead of the generic Apply Desk card. Pure, so it is tested offline.
export const SITE = "https://apply-desk-omega.vercel.app";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// Function replacers, so a "$" in a programme name is never read as a replacement pattern.
export function withMeta(html, { title, description, url, heading, noindex }) {
  const t = esc(title), d = esc(description), u = esc(url);
  let out = html
    .replace(/<title>[^<]*<\/title>/, () => `<title>${t}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, (_, a) => a + d)
    .replace(/(<meta property="og:title" content=")[^"]*/, (_, a) => a + t)
    .replace(/(<meta property="og:description" content=")[^"]*/, (_, a) => a + d)
    .replace(/(<meta property="og:url" content=")[^"]*/, (_, a) => a + u)
    .replace(/(<link rel="canonical" href=")[^"]*/, (_, a) => a + u);
  if (heading) out = out.replace(/(<h1 id="title">)[^<]*/, (_, a) => a + esc(heading));
  if (noindex) out = out.replace("</head>", () => '  <meta name="robots" content="noindex">\n</head>');
  return out;
}

export function metaFor(view, slug, p) {
  const name = String(p.name || "").slice(0, 90);
  const about = String(p.about || "").slice(0, 200);
  const url = `${SITE}/${view}/${slug}`;
  if (view === "a") return { title: `Apply: ${name}`, description: about || `Apply to ${name}. Reviewers read your answers without your name.`, url, heading: name };
  if (view === "r") return { title: `Review: ${name}`, description: `Your private reviewer link for ${name}. You see the answers, never the names.`, url, heading: name, noindex: true };
  return { title: `Admin: ${name}`, description: `Programme team view for ${name}.`, url, heading: name, noindex: true };
}

// Which page a request is for: from the rewrite's query, or from the path itself.
export function pageTarget(url, views) {
  const u = new URL(url);
  const m = u.pathname.match(/^\/([a-z])\/([a-z0-9]{3,16})\/?$/i);
  const view = u.searchParams.get("view") || m?.[1] || "";
  const slug = (u.searchParams.get("slug") || m?.[2] || "").toLowerCase();
  return views.includes(view) && /^[a-z0-9]{3,16}$/.test(slug) ? { view, slug } : null;
}
