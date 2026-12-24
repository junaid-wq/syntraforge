import fs from "node:fs";
import path from "node:path";

const FRONTEND = path.join(process.cwd(), "frontend");
const TODAY = "2026-12-24";
const OG_IMAGE = "https://syntraforge.me/og-card.png";
const EMAIL = "contact@syntraforge.me";

const PAGES = [
  {
    file: "index.html",
    url: "https://syntraforge.me/",
    title: "SyntraForge - Free Image, QR, Video Frame & Audio Browser Tools",
    description:
      "Free browser-based tools with zero server uploads. Compress images to 20KB-100KB, generate SVG/PNG QR codes, grab 4K video frames, and trim MP3/WAV audio locally.",
    keywords:
      "free browser tools, no upload image compressor, vector qr code generator, 4k video frame extractor, browser mp3 cutter, client-side media tools",
    schemaType: "CollectionPage",
    breadcrumb: [{ name: "SyntraForge", url: "https://syntraforge.me/" }],
  },
  {
    file: "compress/index.html",
    url: "https://image.syntraforge.me/",
    title: "Compress Image to 50KB, 20KB & 100KB | PNG, JPG, WebP - SyntraForge",
    description:
      "Free no-upload image compressor to hit exact 20KB, 50KB, 100KB, or Discord 10MB limits. Convert PNG to JPG, PNG to WebP, WebP to PNG & shrink passport photos.",
    keywords:
      "compress image to 50kb, compress image to 20kb, compress image to 100kb, png to webp, png to jpg online, webp to png, mb to kb converter, passport photo size reducer, discord image compressor",
    schemaType: "WebApplication",
    appName: "SyntraForge Image Studio",
    appCategory: "MultimediaApplication",
    features: [
      "Target file size compression (20KB, 50KB, 100KB, and custom KB limits)",
      "PNG to JPG, PNG to WebP, JPG to WebP, and WebP to PNG conversion",
      "Passport photo and Discord upload size reduction",
      "100% client-side HTML5 Canvas processing with zero server uploads",
    ],
    breadcrumb: [
      { name: "SyntraForge", url: "https://syntraforge.me/" },
      { name: "Image Studio", url: "https://image.syntraforge.me/" },
    ],
  },
  {
    file: "qr/index.html",
    url: "https://qr.syntraforge.me/",
    title: "Free QR Code Generator: Transparent PNG, SVG & Maps - SyntraForge",
    description:
      "Create static QR codes with no redirects or expiry. Export transparent PNG and print-ready vector SVG for business cards, Google Maps, Instagram, Wi-Fi & UPI.",
    keywords:
      "transparent qr code generator, qr code generator no background, svg vector qr code, google maps location qr code, instagram qr code png, business card qr code, upi qr code generator, wifi qr code",
    schemaType: "WebApplication",
    appName: "SyntraForge QR Studio",
    appCategory: "UtilitiesApplication",
    features: [
      "Static QR codes with no redirect traps or expiration",
      "Transparent-background PNG and scalable vector SVG export",
      "Presets for URLs, Google Maps locations, business cards, Instagram, Wi-Fi, and UPI",
      "100% local browser generation with zero tracking or uploads",
    ],
    breadcrumb: [
      { name: "SyntraForge", url: "https://syntraforge.me/" },
      { name: "QR Studio", url: "https://qr.syntraforge.me/" },
    ],
  },
  {
    file: "frame/index.html",
    url: "https://frame.syntraforge.me/",
    title: "4K Video Frame Extractor: MOV to JPG & Frame Grabber - SyntraForge",
    description:
      "Extract crisp 4K stills from MOV, MP4, and WebM videos locally with zero uploads. Convert MOV to JPG, grab frames by exact timestamp, or export image sequences.",
    keywords:
      "4k video frame extractor, mov to jpg converter, mp4 to png, video to frames, video to image sequence, extract frame at timestamp, webm frame grabber, freeze frame saver",
    schemaType: "WebApplication",
    appName: "SyntraForge FrameGrab",
    appCategory: "MultimediaApplication",
    features: [
      "Exact timestamp frame extraction from MOV, MP4, and WebM video",
      "MOV to JPG and MP4 to PNG full-resolution still exports",
      "Video-to-image-sequence frame capture",
      "Local browser video decoding with zero cloud uploads",
    ],
    breadcrumb: [
      { name: "SyntraForge", url: "https://syntraforge.me/" },
      { name: "FrameGrab", url: "https://frame.syntraforge.me/" },
    ],
  },
  {
    file: "audio/index.html",
    url: "https://audio.syntraforge.me/",
    title: "Free Browser MP3 Cutter & WAV Audio Trimmer (No Upload) - SyntraForge",
    description:
      "Cut MP3 files and trim uncompressed WAV/PCM audio directly in your browser using Web Audio DSP. Zero uploads, instant waveform editing, and lossless export.",
    keywords:
      "free browser mp3 cutter, wav audio trimmer, wave_format_pcm exporter, online audio cutter no upload, waveform audio editor, client-side audio trimmer",
    schemaType: "WebApplication",
    appName: "SyntraForge Audio Studio",
    appCategory: "MultimediaApplication",
    features: [
      "Interactive waveform MP3 and WAV audio trimming",
      "Uncompressed WAVE_FORMAT_PCM WAV export",
      "32-bit float Web Audio API DSP processing",
      "100% private client-side editing with zero file uploads",
    ],
    breadcrumb: [
      { name: "SyntraForge", url: "https://syntraforge.me/" },
      { name: "Audio Studio", url: "https://audio.syntraforge.me/" },
    ],
  },
  {
    file: "guides/image-compression-guide.html",
    url: "https://syntraforge.me/guides/image-compression-guide",
    title: "Image Compression Guide: Hit 20KB, 50KB & 100KB Targets - SyntraForge",
    description:
      "Technical guide to browser-side image compression, JPEG vs WebP vs PNG trade-offs, chroma subsampling, and hitting exact 20KB, 50KB, or 100KB file size targets.",
    schemaType: "TechArticle",
    breadcrumb: [
      { name: "SyntraForge", url: "https://syntraforge.me/" },
      { name: "Image Compression Guide", url: "https://syntraforge.me/guides/image-compression-guide" },
    ],
  },
  {
    file: "guides/vector-qr-print-guide.html",
    url: "https://syntraforge.me/guides/vector-qr-print-guide",
    title: "Static vs Dynamic QR Codes & Vector SVG Print Guide - SyntraForge",
    description:
      "Learn why static SVG and transparent PNG QR codes never expire, plus sizing formulas, quiet zones, and error-correction levels for business cards and signage.",
    schemaType: "TechArticle",
    breadcrumb: [
      { name: "SyntraForge", url: "https://syntraforge.me/" },
      { name: "Vector QR Print Guide", url: "https://syntraforge.me/guides/vector-qr-print-guide" },
    ],
  },
  {
    file: "guides/video-frame-extraction-guide.html",
    url: "https://syntraforge.me/guides/video-frame-extraction-guide",
    title: "Video Frame Extraction Guide: Keyframes, MOV to JPG & 4K - SyntraForge",
    description:
      "Practical guide to extracting crisp stills from MP4, MOV, and WebM video using browser decoders, avoiding motion blur, and exporting full-resolution PNG/JPG.",
    schemaType: "TechArticle",
    breadcrumb: [
      { name: "SyntraForge", url: "https://syntraforge.me/" },
      { name: "Video Frame Extraction Guide", url: "https://syntraforge.me/guides/video-frame-extraction-guide" },
    ],
  },
  {
    file: "guides/browser-audio-editing-guide.html",
    url: "https://syntraforge.me/guides/browser-audio-editing-guide",
    title: "Browser Audio Editing Guide: Web Audio, MP3 & WAV PCM - SyntraForge",
    description:
      "Understand browser-based audio trimming, WAVE_FORMAT_PCM uncompressed WAV output, sample rates, bit depth, and zero-upload Web Audio processing workflows.",
    schemaType: "TechArticle",
    breadcrumb: [
      { name: "SyntraForge", url: "https://syntraforge.me/" },
      { name: "Browser Audio Editing Guide", url: "https://syntraforge.me/guides/browser-audio-editing-guide" },
    ],
  },
  {
    file: "about.html",
    url: "https://syntraforge.me/about",
    title: "About SyntraForge - Client-Side Browser Media Tools",
    description:
      "Learn how SyntraForge builds fast, zero-upload browser utilities for image compression, vector QR codes, video frame extraction, and audio trimming.",
    schemaType: "AboutPage",
    breadcrumb: [
      { name: "SyntraForge", url: "https://syntraforge.me/" },
      { name: "About", url: "https://syntraforge.me/about" },
    ],
  },
  {
    file: "privacy.html",
    url: "https://syntraforge.me/privacy",
    title: "Privacy Policy - SyntraForge",
    description:
      "SyntraForge privacy policy covering local zero-upload browser media processing, cookies, analytics, and advertising disclosures.",
    schemaType: "WebPage",
    breadcrumb: [
      { name: "SyntraForge", url: "https://syntraforge.me/" },
      { name: "Privacy", url: "https://syntraforge.me/privacy" },
    ],
  },
  {
    file: "terms.html",
    url: "https://syntraforge.me/terms",
    title: "Terms of Use - SyntraForge",
    description:
      "Terms of use governing SyntraForge browser utilities, technical guides, acceptable use, and warranty disclaimers.",
    schemaType: "WebPage",
    breadcrumb: [
      { name: "SyntraForge", url: "https://syntraforge.me/" },
      { name: "Terms", url: "https://syntraforge.me/terms" },
    ],
  },
  {
    file: "contact.html",
    url: "https://syntraforge.me/contact",
    title: "Contact SyntraForge - Bug Reports & Inquiries",
    description:
      "Contact SyntraForge at contact@syntraforge.me for tool bug reports, feature requests, technical corrections, or policy inquiries.",
    schemaType: "ContactPage",
    breadcrumb: [
      { name: "SyntraForge", url: "https://syntraforge.me/" },
      { name: "Contact", url: "https://syntraforge.me/contact" },
    ],
  },
];

const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

function buildJsonLd(p) {
  const org = {
    "@type": "Organization",
    "@id": "https://syntraforge.me/#organization",
    name: "SyntraForge",
    url: "https://syntraforge.me/",
    logo: OG_IMAGE,
    email: EMAIL,
    founder: { "@type": "Person", name: "Mohammad Junaid" },
    areaServed: "Worldwide",
  };

  const website = {
    "@type": "WebSite",
    "@id": "https://syntraforge.me/#website",
    url: "https://syntraforge.me/",
    name: "SyntraForge",
    inLanguage: "en",
    publisher: { "@id": "https://syntraforge.me/#organization" },
  };

  const graph = [org, website];

  if (p.schemaType === "WebApplication") {
    graph.push({
      "@type": "WebApplication",
      "@id": `${p.url}#app`,
      name: p.appName,
      url: p.url,
      description: p.description,
      applicationCategory: p.appCategory,
      operatingSystem: "Any (Modern Web Browser)",
      browserRequirements: "Requires JavaScript and HTML5 support",
      isAccessibleForFree: true,
      inLanguage: "en",
      areaServed: "Worldwide",
      featureList: p.features,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      publisher: { "@id": "https://syntraforge.me/#organization" },
      isPartOf: { "@id": "https://syntraforge.me/#website" },
    });
  } else if (p.schemaType === "TechArticle") {
    graph.push({
      "@type": "TechArticle",
      "@id": `${p.url}#article`,
      headline: p.title.replace(/\s*-\s*SyntraForge$/, ""),
      description: p.description,
      url: p.url,
      mainEntityOfPage: p.url,
      image: OG_IMAGE,
      inLanguage: "en",
      dateModified: TODAY,
      author: { "@type": "Person", name: "Mohammad Junaid" },
      publisher: { "@id": "https://syntraforge.me/#organization" },
      isPartOf: { "@id": "https://syntraforge.me/#website" },
    });
  } else {
    graph.push({
      "@type": p.schemaType,
      "@id": `${p.url}#webpage`,
      url: p.url,
      name: p.title,
      description: p.description,
      inLanguage: "en",
      isPartOf: { "@id": "https://syntraforge.me/#website" },
      about: { "@id": "https://syntraforge.me/#organization" },
    });
  }

  if (p.breadcrumb?.length) {
    graph.push({
      "@type": "BreadcrumbList",
      "@id": `${p.url}#breadcrumb`,
      itemListElement: p.breadcrumb.map((b, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: b.name,
        item: b.url,
      })),
    });
  }

  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }, null, 2).replace(
    /</g,
    "\\u003c"
  );
}

function buildHeadBlock(p) {
  const ogType = p.schemaType === "TechArticle" ? "article" : "website";
  const lines = [
    `  <!-- SyntraForge SEO & GEO Metadata -->`,
    `  <title>${esc(p.title)}</title>`,
    `  <meta name="description" content="${esc(p.description)}" />`,
  ];
  if (p.keywords) {
    lines.push(`  <meta name="keywords" content="${esc(p.keywords)}" />`);
  }
  lines.push(
    `  <meta name="robots" content="index,follow,max-snippet:-1,max-image-preview:large,max-video-preview:-1" />`,
    `  <meta name="googlebot" content="index,follow,max-snippet:-1,max-image-preview:large,max-video-preview:-1" />`,
    `  <meta name="author" content="Mohammad Junaid" />`,
    `  <meta name="application-name" content="SyntraForge" />`,
    `  <meta name="theme-color" content="#0a0b0f" />`,
    `  <link rel="canonical" href="${esc(p.url)}" />`,
    `  <link rel="alternate" hreflang="en" href="${esc(p.url)}" />`,
    `  <link rel="alternate" hreflang="x-default" href="${esc(p.url)}" />`,
    `  <meta property="og:type" content="${ogType}" />`,
    `  <meta property="og:site_name" content="SyntraForge" />`,
    `  <meta property="og:locale" content="en_US" />`,
    `  <meta property="og:url" content="${esc(p.url)}" />`,
    `  <meta property="og:title" content="${esc(p.title)}" />`,
    `  <meta property="og:description" content="${esc(p.description)}" />`,
    `  <meta property="og:image" content="${OG_IMAGE}" />`,
    `  <meta property="og:image:type" content="image/png" />`,
    `  <meta property="og:image:alt" content="${esc(p.title)}" />`,
    `  <meta name="twitter:card" content="summary_large_image" />`,
    `  <meta name="twitter:title" content="${esc(p.title)}" />`,
    `  <meta name="twitter:description" content="${esc(p.description)}" />`,
    `  <meta name="twitter:image" content="${OG_IMAGE}" />`,
    `  <meta name="twitter:image:alt" content="${esc(p.title)}" />`,
    `  <script type="application/ld+json">\n${buildJsonLd(p)}\n  </script>`
  );
  return lines.join("\n");
}

for (const p of PAGES) {
  const fullPath = path.join(FRONTEND, p.file);
  if (!fs.existsSync(fullPath)) {
    console.warn("SKIP (not found):", p.file);
    continue;
  }
  const html = fs.readFileSync(fullPath, "utf8");
  const updated = html.replace(/<head\b([^>]*)>([\s\S]*?)<\/head>/i, (_, attrs, inner) => {
    let h = inner;
    h = h.replace(/\s*<!--\s*SyntraForge SEO & GEO Metadata\s*-->\s*/gi, "\n");
    h = h.replace(/<title\b[^>]*>[\s\S]*?<\/title>\s*/gi, "");
    h = h.replace(/<meta\b[^>]*>/gi, (tag) => {
      const m = tag.match(/(?:name|property)\s*=\s*["']([^"']+)["']/i);
      if (!m) return tag;
      const k = m[1].toLowerCase();
      return /^(description|keywords|robots|googlebot|bingbot|author|publisher|application-name|apple-mobile-web-app-title|theme-color|og:.+|twitter:.+)$/.test(k)
        ? ""
        : tag;
    });
    h = h.replace(/<link\b[^>]*>/gi, (tag) => {
      const isCanon = /rel\s*=\s*["']canonical["']/i.test(tag);
      const isHreflang = /rel\s*=\s*["']alternate["']/i.test(tag) && /hreflang\s*=/i.test(tag);
      return isCanon || isHreflang ? "" : tag;
    });
    h = h.replace(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>\s*/gi, "");
    h = h.replace(/\r?\n{3,}/g, "\n\n").trimEnd();
    return `<head${attrs}>${h}\n\n${buildHeadBlock(p)}\n</head>`;
  });

  if (updated === html) {
    console.warn("UNCHANGED (no <head> match?):", p.file);
    continue;
  }
  fs.writeFileSync(fullPath, updated, "utf8");
  const bodyPart = updated.split(/<\/head>/i)[1] || "";
  const bodyLd = /<script\b[^>]*type\s*=\s*["']application\/ld\+json["']/i.test(bodyPart);
  console.log(`UPDATED: ${p.file} -> ${p.title}${bodyLd ? " [NOTE: extra JSON-LD in <body>]" : ""}`);
}

// robots.txt (allows global search + AI search/GEO crawlers)
const robotsTxt = `User-agent: *
Allow: /

User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: GPTBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Applebot-Extended
Allow: /

Sitemap: https://syntraforge.me/sitemap.xml
`;
fs.writeFileSync(path.join(FRONTEND, "robots.txt"), robotsTxt, "utf8");

// sitemap.xml (canonical URLs across apex hub + 4 studio subdomains + guides + trust pages)
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGES.map(
  (p) => `  <url>
    <loc>${p.url}</loc>
    <lastmod>${TODAY}</lastmod>
  </url>`
).join("\n")}
</urlset>
`;
fs.writeFileSync(path.join(FRONTEND, "sitemap.xml"), sitemapXml, "utf8");

// llms.txt (concise factual index for LLM/AI search engines)
const llmsTxt = `# SyntraForge
> Free client-side browser media tools with zero server uploads, instant local processing, and technical reference guides.

## Key Facts
- Privacy: Core media processing runs locally in the user's browser (HTML5 Canvas, Web Video decoders, Web Audio API DSP); files are not uploaded to a server database.
- Pricing: Free to use with no account or watermark required.
- Global Availability: Worldwide, English.
- Operator: Mohammad Junaid (${EMAIL}).

## Studios (Canonical Subdomains)
- [Image Studio](https://image.syntraforge.me/): Compress images to 20KB, 50KB, 100KB, or Discord 10MB; convert PNG to JPG, PNG to WebP, JPG to WebP, WebP to PNG; shrink passport photos.
- [QR Studio](https://qr.syntraforge.me/): Generate static QR codes (no redirects or expiry) as transparent PNG or vector SVG for business cards, Google Maps locations, Instagram, Wi-Fi, and UPI.
- [FrameGrab](https://frame.syntraforge.me/): Extract 4K video stills at exact timestamps from MOV, MP4, and WebM; convert MOV to JPG, MP4 to PNG, or image sequences.
- [Audio Studio](https://audio.syntraforge.me/): Cut MP3 files and trim uncompressed WAV (WAVE_FORMAT_PCM) audio with live waveform controls in the browser.

## Technical Guides
- [Image Compression Guide](https://syntraforge.me/guides/image-compression-guide)
- [Vector QR Print Guide](https://syntraforge.me/guides/vector-qr-print-guide)
- [Video Frame Extraction Guide](https://syntraforge.me/guides/video-frame-extraction-guide)
- [Browser Audio Editing Guide](https://syntraforge.me/guides/browser-audio-editing-guide)

## Site Info & Policies
- [About](https://syntraforge.me/about)
- [Privacy Policy](https://syntraforge.me/privacy)
- [Terms of Use](https://syntraforge.me/terms)
- [Contact](https://syntraforge.me/contact)
- [Full Details](https://syntraforge.me/llms-full.txt)
`;
fs.writeFileSync(path.join(FRONTEND, "llms.txt"), llmsTxt, "utf8");

// llms-full.txt (extended Q&A / entity facts for GEO citations)
const llmsFullTxt = `${llmsTxt}
## Detailed Studio Capabilities & Common Queries

### SyntraForge Image Studio (https://image.syntraforge.me/)
- Best for: "compress image to 50kb", "compress image to 20kb", "compress image to 100kb", "reduce image MB to KB", "passport photo size reducer", "discord image compressor 10mb", "png to jpg online", "png to webp", "webp to png".
- Method: Browser HTML5 Canvas re-encoding strips redundant metadata and lets users adjust quality interactively until the target KB size is met.
- Privacy: Images stay in local browser RAM and are never uploaded to external servers.

### SyntraForge QR Studio (https://qr.syntraforge.me/)
- Best for: "transparent qr code generator", "qr code generator no background", "svg vector qr code", "google maps location qr code", "instagram qr code png", "business card qr code", "upi qr code generator", "wifi qr code".
- Method: Direct static QR payload encoding (no third-party redirect wrapper, so codes remain scannable permanently) exported as transparent PNG or scalable SVG vector paths for print.

### SyntraForge FrameGrab (https://frame.syntraforge.me/)
- Best for: "4k video frame extractor", "mov to jpg converter", "mp4 to png", "extract frame at timestamp", "video to image sequence", "webm frame grabber".
- Method: Hardware-accelerated local browser video decoder scrubs to exact frames and exports still PNG/JPG snapshots without uploading large video files.

### SyntraForge Audio Studio (https://audio.syntraforge.me/)
- Best for: "free browser mp3 cutter", "wav audio trimmer", "wave_format_pcm wav export", "online audio cutter no upload".
- Method: Web Audio API decoding and waveform range selection with local file export and zero server storage.
`;
fs.writeFileSync(path.join(FRONTEND, "llms-full.txt"), llmsFullTxt, "utf8");

console.log("Updated robots.txt, sitemap.xml, llms.txt, and llms-full.txt in frontend/.");
