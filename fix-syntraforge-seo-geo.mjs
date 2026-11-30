import fs from 'fs';
import path from 'path';

const FRONTEND = 'D:\\syntraforge\\frontend';
const PUB_ID = 'ca-pub-4317028384309274';
const TODAY = '2026-11-30';

function fixMojibake(str) {
  return (str || '')
    .replace(/\u00e2\u20ac\u201d/g, '\u2014')
    .replace(/\u00e2\u20ac\u201c/g, '\u2013')
    .replace(/\u00e2\u20ac\u2122/g, "'")
    .replace(/\u00e2\u20ac\u0153/g, '"')
    .replace(/\u00e2\u20ac\u009d/g, '"')
    .replace(/\u00c2\u00b7/g, '\u00b7')
    .replace(/\u00c2\u00a9/g, '\u00a9')
    .replace(/\u00e2\u2020\u2019/g, '\u2192');
}

function escapeAttr(str) {
  return (str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function decodeBasic(str) {
  return (str || '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&mdash;/g, '\u2014')
    .replace(/&ndash;/g, '\u2013')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// 1. Add 308 redirect for /p-frame-<slug> -> https://frame.syntraforge.me/<slug> in vercel.json
const vercelPath = path.join(FRONTEND, 'vercel.json');
const vercelCfg = JSON.parse(fs.readFileSync(vercelPath, 'utf8'));

if (Array.isArray(vercelCfg.routes)) {
  // Remove any conflicting p-frame 404/redirect rule if already added
  vercelCfg.routes = vercelCfg.routes.filter(
    (r) => !(r.src && String(r.src).includes('p-frame-') && (r.status === 308 || r.status === 301 || r.status === 404))
  );
  const pFrameRule = {
    src: '^/p-frame-([a-z0-9-]+?)(?:\\.html)?/?$',
    status: 308,
    headers: { Location: 'https://frame.syntraforge.me/$1' }
  };
  vercelCfg.routes.unshift(pFrameRule);
  fs.writeFileSync(vercelPath, JSON.stringify(vercelCfg, null, 2) + '\n', 'utf8');
  console.log('Updated frontend/vercel.json: added 308 redirect for /p-frame-* -> https://frame.syntraforge.me/$1');
} else if (Array.isArray(vercelCfg.redirects)) {
  const exists = vercelCfg.redirects.some((r) => r.source && r.source.includes('p-frame-'));
  if (!exists) {
    vercelCfg.redirects.unshift({
      source: '/p-frame-:slug',
      destination: 'https://frame.syntraforge.me/:slug',
      permanent: true
    });
    fs.writeFileSync(vercelPath, JSON.stringify(vercelCfg, null, 2) + '\n', 'utf8');
    console.log('Updated frontend/vercel.json redirects for /p-frame-*');
  }
}

// 2. Helper to derive canonical URL, hub metadata, and page type
function resolvePageMeta(relPath) {
  const norm = relPath.replace(/\\/g, '/');
  if (norm === 'index.html') {
    return { url: 'https://syntraforge.me/', kind: 'home', hub: null, category: 'UtilitiesApplication' };
  }
  if (/^(about|contact|privacy|terms)\.html$/.test(norm)) {
    const slug = norm.replace(/\.html$/, '');
    return { url: `https://syntraforge.me/${slug}`, kind: 'policy', hub: null, category: 'WebPage' };
  }
  if (norm.startsWith('guides/')) {
    const slug = norm.replace(/^guides\//, '').replace(/\.html$/, '');
    return { url: `https://syntraforge.me/guides/${slug}`, kind: 'guide', hub: null, category: 'TechArticle' };
  }
  if (norm === 'frame/index.html') {
    return { url: 'https://frame.syntraforge.me/', kind: 'hub', hub: { name: 'FrameGrab', url: 'https://frame.syntraforge.me/' }, category: 'MultimediaApplication' };
  }
  if (norm.startsWith('p-frame-')) {
    const slug = norm.replace(/^p-frame-/, '').replace(/\.html$/, '');
    return { url: `https://frame.syntraforge.me/${slug}`, kind: 'tool', hub: { name: 'FrameGrab', url: 'https://frame.syntraforge.me/' }, category: 'MultimediaApplication' };
  }
  if (norm === 'audio/index.html') {
    return { url: 'https://audio.syntraforge.me/', kind: 'hub', hub: { name: 'AudioTrim', url: 'https://audio.syntraforge.me/' }, category: 'MultimediaApplication' };
  }
  if (norm.startsWith('audio/')) {
    const slug = norm.replace(/^audio\//, '').replace(/\.html$/, '');
    return { url: `https://audio.syntraforge.me/${slug}`, kind: 'tool', hub: { name: 'AudioTrim', url: 'https://audio.syntraforge.me/' }, category: 'MultimediaApplication' };
  }
  if (norm === 'compress/index.html') {
    return { url: 'https://image.syntraforge.me/', kind: 'hub', hub: { name: 'Image Studio', url: 'https://image.syntraforge.me/' }, category: 'MultimediaApplication' };
  }
  if (norm.startsWith('compress/')) {
    const slug = norm.replace(/^compress\//, '').replace(/\.html$/, '');
    return { url: `https://image.syntraforge.me/${slug}`, kind: 'tool', hub: { name: 'Image Studio', url: 'https://image.syntraforge.me/' }, category: 'MultimediaApplication' };
  }
  if (norm === 'qr/index.html') {
    return { url: 'https://qr.syntraforge.me/', kind: 'hub', hub: { name: 'QR Studio', url: 'https://qr.syntraforge.me/' }, category: 'UtilitiesApplication' };
  }
  if (norm.startsWith('qr/')) {
    const slug = norm.replace(/^qr\//, '').replace(/\.html$/, '');
    return { url: `https://qr.syntraforge.me/${slug}`, kind: 'tool', hub: { name: 'QR Studio', url: 'https://qr.syntraforge.me/' }, category: 'UtilitiesApplication' };
  }
  return null;
}

function walkHtml(dir, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'src' || entry.name === 'sitemaps') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkHtml(full, list);
    } else if (entry.name.endsWith('.html') && !entry.name.startsWith('google')) {
      list.push(full);
    }
  }
  return list;
}

const htmlFiles = walkHtml(FRONTEND);
let fixedCount = 0;
let brokenLinksFixed = 0;

for (const filePath of htmlFiles) {
  const rel = path.relative(FRONTEND, filePath);
  const meta = resolvePageMeta(rel);
  if (!meta) continue;

  let html = fixMojibake(fs.readFileSync(filePath, 'utf8'));

  // Fix any broken /p-frame- href links in body
  const beforeLinks = html;
  html = html.replace(/https:\/\/(?:frame\.)?syntraforge\.me\/p-frame-([a-z0-9-]+)(?:\.html)?/gi, 'https://frame.syntraforge.me/$1');
  if (html !== beforeLinks) brokenLinksFixed++;

  html = html.replace(/<html(?![^>]*\blang=)/i, '<html lang="en"');

  const headMatch = html.match(/<head[^>]*>([\s\S]*?)<\/head>/i);
  if (!headMatch) continue;
  let head = headMatch[1];

  // Extract existing title, description, and page-specific FAQs before deduplicating
  const titleM = head.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const descM = head.match(/<meta\s+name=["']description["']\s+content=["']([\s\S]*?)["']\s*\/?>/i);

  let rawTitle = decodeBasic(titleM ? titleM[1] : 'SyntraForge');
  let rawDesc = decodeBasic(descM ? descM[1] : 'Free 100% client-side browser utility by SyntraForge with zero uploads and no watermarks.');

  // Enrich short tool descriptions to optimal 130-158 char CTR length
  if ((meta.kind === 'tool' || meta.kind === 'hub') && rawDesc.length < 110) {
    const suffix = ' 100% free browser tool with zero server uploads, no signup, and no watermarks.';
    const combined = (rawDesc.endsWith('.') ? rawDesc : rawDesc + '.') + suffix;
    rawDesc = combined.length <= 165 ? combined : (rawDesc.endsWith('.') ? rawDesc : rawDesc + '.') + ' Free, zero-upload browser tool with no watermarks.';
  }

  // Extract clean tool/page display name from title (before em-dash or pipe)
  const cleanName = rawTitle.split(/\s[\u2014\u2013|]\s/)[0].trim() || rawTitle;

  // Preserve page-specific FAQ entries from SYNTRAFORGE-SEO-HEAD if present
  let faqEntities = [];
  const legacyBlock = head.match(/<!--\s*SYNTRAFORGE-SEO-HEAD-START\s*-->([\s\S]*?)<!--\s*SYNTRAFORGE-SEO-HEAD-END\s*-->/i);
  if (legacyBlock) {
    const ldMatch = legacyBlock[1].match(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/i);
    if (ldMatch) {
      try {
        const parsed = JSON.parse(ldMatch[1]);
        const graph = Array.isArray(parsed['@graph']) ? parsed['@graph'] : [parsed];
        const faqNode = graph.find((n) => n['@type'] === 'FAQPage' && Array.isArray(n.mainEntity));
        if (faqNode) faqEntities = faqNode.mainEntity;
      } catch {}
    }
  }
  if (faqEntities.length === 0 && (meta.kind === 'tool' || meta.kind === 'hub')) {
    faqEntities = [
      {
        '@type': 'Question',
        name: `Does ${cleanName} upload my files to a server?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `No. ${cleanName} runs 100% locally in your web browser using client-side Web APIs. Your files never leave your device.`
        }
      },
      {
        '@type': 'Question',
        name: `Is ${cleanName} free with no watermarks or signup?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. Every SyntraForge utility is free to use with no account required, no file count limits, and zero watermarks.'
        }
      }
    ];
  }

  // Strip ALL old duplicate SEO/GEO/JSON-LD blocks and individual meta/title/canonical/og/twitter tags
  head = head
    .replace(/<!--\s*SYNTRAFORGE-SEO-HEAD-START\s*-->[\s\S]*?<!--\s*SYNTRAFORGE-SEO-HEAD-END\s*-->\s*/gi, '')
    .replace(/<!--\s*SEO-GEO-START\s*-->[\s\S]*?<!--\s*SEO-GEO-END\s*-->\s*/gi, '')
    .replace(/<script\s+id=["'](sf-seo-schema|sf-faq-schema)["'][\s\S]*?<\/script>\s*/gi, '')
    .replace(/<script\s+type=["']application\/ld\+json["'][\s\S]*?<\/script>\s*/gi, '')
    .replace(/<title[^>]*>[\s\S]*?<\/title>\s*/gi, '')
    .replace(/<meta\s+name=["'](description|robots|author|application-name|google-adsense-account|twitter:[^"']+)["'][^>]*>\s*/gi, '')
    .replace(/<meta\s+property=["']og:[^"']+["'][^>]*>\s*/gi, '')
    .replace(/<link\s+rel=["']canonical["'][^>]*>\s*/gi, '');

  // Build ONE unified, valid @graph JSON-LD block (zero duplicate FAQPage / SoftwareApplication nodes)
  const graph = [
    {
      '@type': 'Organization',
      '@id': 'https://syntraforge.me/#org',
      name: 'SyntraForge',
      url: 'https://syntraforge.me/',
      sameAs: [
        'https://github.com/junaid-wq',
        'https://hashvex.tech/',
        'https://skewlux.dev/'
      ]
    }
  ];

  if (meta.kind === 'home') {
    graph.push({
      '@type': 'WebSite',
      '@id': 'https://syntraforge.me/#website',
      name: 'SyntraForge',
      url: 'https://syntraforge.me/',
      description: rawDesc,
      publisher: { '@id': 'https://syntraforge.me/#org' }
    });
  } else if (meta.kind === 'tool' || meta.kind === 'hub') {
    graph.push({
      '@type': 'WebApplication',
      '@id': `${meta.url}#app`,
      name: cleanName,
      url: meta.url,
      description: rawDesc,
      applicationCategory: meta.category,
      operatingSystem: 'All (Chrome, Edge, Safari, Firefox)',
      browserRequirements: 'Requires HTML5 Canvas, Web Audio API, or WebCodecs',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      featureList: [
        '100% client-side browser processing',
        'Zero file uploads to external servers',
        'No watermarks, no signup, and no daily caps'
      ],
      dateModified: TODAY,
      publisher: { '@id': 'https://syntraforge.me/#org' }
    });
  } else if (meta.kind === 'guide') {
    graph.push({
      '@type': 'TechArticle',
      '@id': `${meta.url}#article`,
      headline: cleanName,
      url: meta.url,
      description: rawDesc,
      author: { '@type': 'Person', name: 'Mohammad Junaid' },
      publisher: { '@id': 'https://syntraforge.me/#org' },
      dateModified: TODAY
    });
  }

  // Breadcrumbs (skip on root homepage)
  if (meta.kind !== 'home') {
    const items = [{ '@type': 'ListItem', position: 1, name: 'SyntraForge', item: 'https://syntraforge.me/' }];
    if (meta.kind === 'tool' && meta.hub) {
      items.push({ '@type': 'ListItem', position: 2, name: meta.hub.name, item: meta.hub.url });
      items.push({ '@type': 'ListItem', position: 3, name: cleanName, item: meta.url });
    } else {
      items.push({ '@type': 'ListItem', position: 2, name: cleanName, item: meta.url });
    }
    graph.push({ '@type': 'BreadcrumbList', itemListElement: items });
  }

  // Single FAQPage node (only when relevant)
  if (faqEntities.length > 0) {
    graph.push({ '@type': 'FAQPage', mainEntity: faqEntities });
  }

  const ogType = meta.kind === 'guide' ? 'article' : 'website';
  const unifiedSeoBlock = `<!-- SEO-GEO-START -->
  <title>${escapeAttr(rawTitle)}</title>
  <meta name="description" content="${escapeAttr(rawDesc)}" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
  <meta name="author" content="Mohammad Junaid" />
  <meta name="application-name" content="SyntraForge" />
  <meta name="google-adsense-account" content="${PUB_ID}" />
  <link rel="canonical" href="${meta.url}" />
  <meta property="og:type" content="${ogType}" />
  <meta property="og:site_name" content="SyntraForge" />
  <meta property="og:locale" content="en_US" />
  <meta property="og:title" content="${escapeAttr(rawTitle)}" />
  <meta property="og:description" content="${escapeAttr(rawDesc)}" />
  <meta property="og:url" content="${meta.url}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeAttr(rawTitle)}" />
  <meta name="twitter:description" content="${escapeAttr(rawDesc)}" />
  <script type="application/ld+json" data-syntra-geo="1">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}</script>
<!-- SEO-GEO-END -->`;

  // Inject right after <meta charset="UTF-8"> so Googlebot sees title/canonical immediately
  if (/<meta\s+charset=["']utf-8["']\s*\/?>/i.test(head)) {
    head = head.replace(/(<meta\s+charset=["']utf-8["']\s*\/?>)/i, `$1\n${unifiedSeoBlock}`);
  } else {
    head = `<meta charset="UTF-8" />\n${unifiedSeoBlock}\n${head}`;
  }

  html = html.replace(/<head[^>]*>[\s\S]*?<\/head>/i, `<head>\n${head.trim()}\n</head>`);
  fs.writeFileSync(filePath, html, 'utf8');
  fixedCount++;
}

// 3. Clean robots.txt and mojibake in llms.txt / llms-full.txt & refresh sitemap lastmod dates
fs.writeFileSync(
  path.join(FRONTEND, 'robots.txt'),
  `User-agent: *
Allow: /
Disallow: /cdn-cgi/

User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: GPTBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: PerplexityBot
Allow: /

Sitemap: https://syntraforge.me/sitemap.xml
`,
  'utf8'
);

for (const txtFile of ['llms.txt', 'llms-full.txt']) {
  const p = path.join(FRONTEND, txtFile);
  if (fs.existsSync(p)) {
    let txt = fixMojibake(fs.readFileSync(p, 'utf8'));
    txt = txt.replace(/https:\/\/(?:frame\.)?syntraforge\.me\/p-frame-([a-z0-9-]+)/gi, 'https://frame.syntraforge.me/$1');
    fs.writeFileSync(p, txt, 'utf8');
  }
}

const sitemapDir = path.join(FRONTEND, 'sitemaps');
if (fs.existsSync(sitemapDir)) {
  for (const sm of fs.readdirSync(sitemapDir).filter((f) => f.endsWith('.xml'))) {
    const p = path.join(sitemapDir, sm);
    let xml = fs.readFileSync(p, 'utf8').replace(/<lastmod>[0-9-]+<\/lastmod>/g, `<lastmod>${TODAY}</lastmod>`);
    fs.writeFileSync(p, xml, 'utf8');
  }
}
const rootSm = path.join(FRONTEND, 'sitemap.xml');
if (fs.existsSync(rootSm)) {
  let xml = fs.readFileSync(rootSm, 'utf8').replace(/<lastmod>[0-9-]+<\/lastmod>/g, `<lastmod>${TODAY}</lastmod>`);
  fs.writeFileSync(rootSm, xml, 'utf8');
}

console.log(`Optimized ${fixedCount} HTML pages, repaired ${brokenLinksFixed} broken p-frame links, unified JSON-LD, fixed UTF-8 mojibake, and refreshed sitemaps.`);