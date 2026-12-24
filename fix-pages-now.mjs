import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const FRONTEND = fs.existsSync(path.join(ROOT, "frontend")) ? path.join(ROOT, "frontend") : ROOT;
const PUBLIC_DIR = fs.existsSync(path.join(FRONTEND, "public")) ? path.join(FRONTEND, "public") : FRONTEND;

console.log("Frontend root:", FRONTEND);
console.log("Static/Public dir:", PUBLIC_DIR);

// 1. Copy root ads.txt & Google verification HTML into the deployed static folder
for (const file of fs.readdirSync(ROOT)) {
  if (file === "ads.txt" || /^google[a-z0-9]+\.html$/i.test(file)) {
    const src = path.join(ROOT, file);
    const dest = path.join(PUBLIC_DIR, file);
    if (path.resolve(src) !== path.resolve(dest)) {
      fs.copyFileSync(src, dest);
      console.log("Synced:", path.relative(ROOT, dest));
    }
  }
}

// 2. Detect where Image, QR, Frame, and Audio studios live
const IGNORE = new Set(["node_modules", ".git", "dist", "build", ".next", ".vercel"]);
const studios = { image: [], qr: [], frame: [], audio: [] };

function walk(dir, depth = 0) {
  if (depth > 4 || !fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    const rel = path.relative(ROOT, full).replace(/\\/g, "/");
    const lower = entry.name.toLowerCase();
    for (const key of Object.keys(studios)) {
      if (lower.includes(key) && (entry.isDirectory() || /\.(html|tsx|jsx|ts|js)$/i.test(lower))) {
        studios[key].push(rel);
      }
    }
    if (entry.isDirectory()) walk(full, depth + 1);
  }
}
walk(FRONTEND);
if (fs.existsSync(path.join(ROOT, "src"))) walk(path.join(ROOT, "src"));

console.log("\nDetected studio files/folders:");
for (const [k, items] of Object.entries(studios)) {
  console.log(`  ${k}:`, items.length ? items.slice(0, 5).join(", ") : "NONE FOUND IN THIS REPO");
}

// 3. Generate missing AdSense trust pages cleanly in PUBLIC_DIR
const EMAIL = "contact@syntraforge.me";
const shell = (title, body) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${title} | SyntraForge</title>
  <meta name="robots" content="index,follow" />
  <style>
    body{margin:0;background:#0a0b0f;color:#e5e7eb;font-family:system-ui,-apple-system,sans-serif;line-height:1.65}
    main{max-width:760px;margin:0 auto;padding:48px 20px}
    a{color:#38bdf8} h1{color:#fff} nav{margin-bottom:28px;font-size:14px}
  </style>
</head>
<body>
  <main>
    <nav><a href="/">← Back to SyntraForge</a></nav>
    <h1>${title}</h1>
    ${body}
  </main>
</body>
</html>`;

const trustPages = {
  "about.html": shell("About SyntraForge", `<p>SyntraForge offers browser-based image compression, QR code generation, video frame extraction, and audio utilities that process files locally in your browser with no account required.</p>`),
  "privacy.html": shell("Privacy Policy", `<p>Last updated: December 24, 2026.</p><p>Core utilities on SyntraForge run client-side in your browser so media files are not stored on our servers. Third-party analytics and Google AdSense (when active) may use cookies to measure traffic and serve ads.</p><p>Contact: <a href="mailto:${EMAIL}">${EMAIL}</a></p>`),
  "terms.html": shell("Terms of Use", `<p>Last updated: December 24, 2026.</p><p>All browser utilities and technical guides on SyntraForge are provided &ldquo;as is&rdquo; without warranties. Automated scraping or abusive request volume is not permitted.</p>`),
  "contact.html": shell("Contact", `<p>Report broken tools, bugs, or policy inquiries at <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>`)
};

for (const [filename, html] of Object.entries(trustPages)) {
  const out = path.join(PUBLIC_DIR, filename);
  if (!fs.existsSync(out)) {
    fs.writeFileSync(out, html, "utf8");
    console.log("Created:", path.relative(ROOT, out));
  }
}

// 4. Patch vercel.json (with .bak backup): www redirect + subdomain & trust-page rewrites
const vercelFile = [path.join(FRONTEND, "vercel.json"), path.join(ROOT, "vercel.json")]
  .find((p) => fs.existsSync(p)) || path.join(FRONTEND, "vercel.json");

let cfg = {};
if (fs.existsSync(vercelFile)) {
  fs.copyFileSync(vercelFile, `${vercelFile}.bak`);
  try {
    cfg = JSON.parse(fs.readFileSync(vercelFile, "utf8"));
  } catch {
    console.log("Backed up invalid vercel.json and created a clean config.");
  }
}

cfg.redirects = Array.isArray(cfg.redirects) ? cfg.redirects : [];
if (!cfg.redirects.some((r) => JSON.stringify(r).includes("www.syntraforge.me"))) {
  cfg.redirects.unshift({
    source: "/:path*",
    has: [{ type: "host", value: "www.syntraforge.me" }],
    destination: "https://syntraforge.me/:path*",
    permanent: true
  });
}

const subRewrites = [];
for (const sub of ["image", "qr", "frame", "audio"]) {
  const candidates = [
    path.join(FRONTEND, sub, "index.html"),
    path.join(FRONTEND, `${sub}-studio`, "index.html"),
    path.join(FRONTEND, "studios", sub, "index.html"),
    path.join(FRONTEND, "tools", sub, "index.html")
  ];
  const found = candidates.find((c) => fs.existsSync(c));
  if (found) {
    const webDir = "/" + path.relative(FRONTEND, path.dirname(found)).replace(/\\/g, "/");
    const escaped = webDir.replace(/^\//, "");
    subRewrites.push(
      { source: "/", has: [{ type: "host", value: `${sub}.syntraforge.me` }], destination: `${webDir}/index.html` },
      { source: `/((?!${escaped}/|ads\\.txt|robots\\.txt|sitemap\\.xml).*)`, has: [{ type: "host", value: `${sub}.syntraforge.me` }], destination: `${webDir}/$1` }
    );
    console.log(`Wired ${sub}.syntraforge.me -> ${webDir}/`);
  }
}

cfg.rewrites = Array.isArray(cfg.rewrites) ? cfg.rewrites : [];
if (subRewrites.length) {
  const cleaned = cfg.rewrites.filter(
    (r) => !["image", "qr", "frame", "audio"].some((s) => JSON.stringify(r).includes(`${s}.syntraforge.me`))
  );
  cfg.rewrites = [...subRewrites, ...cleaned];
}

for (const slug of ["about", "privacy", "terms", "contact"]) {
  if (!cfg.rewrites.some((r) => r.source === `/${slug}`)) {
    cfg.rewrites.push({ source: `/${slug}`, destination: `/${slug}.html` });
  }
}

fs.writeFileSync(vercelFile, JSON.stringify(cfg, null, 2) + "\n", "utf8");
console.log("\nUpdated:", path.relative(ROOT, vercelFile));

if (!subRewrites.length) {
  console.log("\nACTION NEEDED FOR SUBDOMAINS:");
  console.log("No static studio folders (image/qr/frame/audio) were found inside frontend/.");
  console.log("Paste the 'Detected studio files/folders' lines above so we can patch your router or Vercel domain binding.");
}
