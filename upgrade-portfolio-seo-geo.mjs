import fs from 'fs';
import path from 'path';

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

function buildGeoSummaryBlock(toolName, desc, steps, domainLabel) {
  return `<!-- GEO-SUMMARY-START -->
<section aria-label="${escapeAttr(toolName)} technical summary" style="max-width:960px;margin:32px auto;padding:20px 24px;background:#0f172a;border:1px solid #1e293b;border-radius:12px;color:#cbd5e1;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;line-height:1.6;">
  <h2 style="margin:0 0 8px;color:#f8fafc;font-size:1.15rem;">${escapeAttr(toolName)} — Quick Specs &amp; Workflow</h2>
  <p style="margin:0 0 14px;font-size:0.95rem;">${escapeAttr(desc)} All processing executes locally in your browser via client-side Web APIs, meaning 0 bytes leave your device, upload time is 0 seconds, and output has no watermarks or account caps.</p>
  <table style="width:100%;border-collapse:collapse;font-size:0.88rem;margin:0 0 14px;">
    <tbody>
      <tr><td style="padding:6px 10px;border:1px solid #1e293b;color:#94a3b8;width:32%;">Processing Mode</td><td style="padding:6px 10px;border:1px solid #1e293b;color:#f8fafc;">100% Client-Side Browser Memory (Zero Server Uploads)</td></tr>
      <tr><td style="padding:6px 10px;border:1px solid #1e293b;color:#94a3b8;">Cost &amp; Limits</td><td style="padding:6px 10px;border:1px solid #1e293b;color:#f8fafc;">Free, Unlimited Local Runs, No Signup, Zero Watermarks</td></tr>
      <tr><td style="padding:6px 10px;border:1px solid #1e293b;color:#94a3b8;">Maintained By</td><td style="padding:6px 10px;border:1px solid #1e293b;color:#f8fafc;">${escapeAttr(domainLabel)} (Updated ${TODAY})</td></tr>
    </tbody>
  </table>
  <ol style="margin:0;padding-left:20px;font-size:0.92rem;">
    ${steps.map((s) => `<li style="margin-bottom:4px;"><strong>${escapeAttr(s.name)}:</strong> ${escapeAttr(s.text)}</li>`).join('\n    ')}
  </ol>
</section>
<!-- GEO-SUMMARY-END -->`;
}

function injectGeoSummary(html, block) {
  let clean = html.replace(/<!--\s*GEO-SUMMARY-START\s*-->[\s\S]*?<!--\s*GEO-SUMMARY-END\s*-->\s*/gi, '');
  if (/<footer\b/i.test(clean)) {
    return clean.replace(/<footer\b/i, `${block}\n<footer`);
  }
  if (/<\/main>/i.test(clean)) {
    return clean.replace(/<\/main>/i, `${block}\n</main>`);
  }
  return clean.replace(/<\/body>/i, `${block}\n</body>`);
}

// =========================================================================
// PART A: SYNTRAFORGE.ME (D:\syntraforge\frontend)
// =========================================================================
const SF_FRONTEND = 'D:\\syntraforge\\frontend';
if (fs.existsSync(SF_FRONTEND)) {
  // 1. Add 308 redirect for /p-frame-<slug> -> https://frame.syntraforge.me/<slug>
  const vercelPath = path.join(SF_FRONTEND, 'vercel.json');
  if (fs.existsSync(vercelPath)) {
    const cfg = JSON.parse(fs.readFileSync(vercelPath, 'utf8'));
    if (Array.isArray(cfg.routes)) {
      cfg.routes = cfg.routes.filter(
        (r) => !(r.src && String(r.src).includes('p-frame-') && (r.status === 308 || r.status === 301 || r.status === 404))
      );
      cfg.routes.unshift({
        src: '^/p-frame-([a-z0-9-]+?)(?:\\.html)?/?$',
        status: 308,
        headers: { Location: 'https://frame.syntraforge.me/$1' }
      });
      fs.writeFileSync(vercelPath, JSON.stringify(cfg, null, 2) + '\n', 'utf8');
      console.log('[SyntraForge] Added 308 redirect for /p-frame-* -> https://frame.syntraforge.me/$1');
    }
  }

  function resolveSfMeta(relPath) {
    const norm = relPath.replace(/\\/g, '/');
    if (norm === 'index.html') return { url: 'https://syntraforge.me/', kind: 'home', hub: null, category: 'UtilitiesApplication' };
    if (/^(about|contact|privacy|terms)\.html$/.test(norm)) return { url: `https://syntraforge.me/${norm.replace(/\.html$/, '')}`, kind: 'policy', hub: null, category: 'WebPage' };
    if (norm.startsWith('guides/')) return { url: `https://syntraforge.me/guides/${norm.replace(/^guides\//, '').replace(/\.html$/, '')}`, kind: 'guide', hub: null, category: 'TechArticle' };
    if (norm === 'frame/index.html') return { url: 'https://frame.syntraforge.me/', kind: 'hub', hub: { name: 'FrameGrab', url: 'https://frame.syntraforge.me/' }, category: 'MultimediaApplication' };
    if (norm.startsWith('p-frame-')) return { url: `https://frame.syntraforge.me/${norm.replace(/^p-frame-/, '').replace(/\.html$/, '')}`, kind: 'tool', hub: { name: 'FrameGrab', url: 'https://frame.syntraforge.me/' }, category: 'MultimediaApplication' };
    if (norm === 'audio/index.html') return { url: 'https://audio.syntraforge.me/', kind: 'hub', hub: { name: 'AudioTrim', url: 'https://audio.syntraforge.me/' }, category: 'MultimediaApplication' };
    if (norm.startsWith('audio/')) return { url: `https://audio.syntraforge.me/${norm.replace(/^audio\//, '').replace(/\.html$/, '')}`, kind: 'tool', hub: { name: 'AudioTrim', url: 'https://audio.syntraforge.me/' }, category: 'MultimediaApplication' };
    if (norm === 'compress/index.html') return { url: 'https://image.syntraforge.me/', kind: 'hub', hub: { name: 'Image Studio', url: 'https://image.syntraforge.me/' }, category: 'MultimediaApplication' };
    if (norm.startsWith('compress/')) return { url: `https://image.syntraforge.me/${norm.replace(/^compress\//, '').replace(/\.html$/, '')}`, kind: 'tool', hub: { name: 'Image Studio', url: 'https://image.syntraforge.me/' }, category: 'MultimediaApplication' };
    if (norm === 'qr/index.html') return { url: 'https://qr.syntraforge.me/', kind: 'hub', hub: { name: 'QR Studio', url: 'https://qr.syntraforge.me/' }, category: 'UtilitiesApplication' };
    if (norm.startsWith('qr/')) return { url: `https://qr.syntraforge.me/${norm.replace(/^qr\//, '').replace(/\.html$/, '')}`, kind: 'tool', hub: { name: 'QR Studio', url: 'https://qr.syntraforge.me/' }, category: 'UtilitiesApplication' };
    return null;
  }

  function walkSfHtml(dir, list = []) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (['node_modules', 'src', 'sitemaps'].includes(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walkSfHtml(full, list);
      else if (entry.name.endsWith('.html') && !entry.name.startsWith('google')) list.push(full);
    }
    return list;
  }

  let sfCount = 0;
  let sfBrokenFixed = 0;

  for (const filePath of walkSfHtml(SF_FRONTEND)) {
    const rel = path.relative(SF_FRONTEND, filePath);
    const meta = resolveSfMeta(rel);
    if (!meta) continue;

    let html = fixMojibake(fs.readFileSync(filePath, 'utf8'));
    const before = html;
    html = html.replace(/https:\/\/(?:frame\.)?syntraforge\.me\/p-frame-([a-z0-9-]+)(?:\.html)?/gi, 'https://frame.syntraforge.me/$1');
    if (html !== before) sfBrokenFixed++;

    html = html.replace(/<html(?![^>]*\blang=)/i, '<html lang="en"');
    const headMatch = html.match(/<head[^>]*>([\s\S]*?)<\/head>/i);
    if (!headMatch) continue;
    let head = headMatch[1];

    const titleM = head.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const descM = head.match(/<meta\s+name=["']description["']\s+content=["']([\s\S]*?)["']\s*\/?>/i);

    let rawTitle = decodeBasic(titleM ? titleM[1] : 'SyntraForge');
    let rawDesc = decodeBasic(descM ? descM[1] : 'Free 100% client-side browser tool by SyntraForge with zero uploads.');

    if ((meta.kind === 'tool' || meta.kind === 'hub') && rawDesc.length < 115) {
      const base = rawDesc.endsWith('.') ? rawDesc : rawDesc + '.';
      const ext = `${base} 100% free browser tool with zero uploads, no signup, and no watermarks.`;
      rawDesc = ext.length <= 165 ? ext : `${base} Free zero-upload browser tool with no watermarks.`;
    }

    const cleanName = rawTitle.split(/\s[\u2014\u2013|]\s/)[0].trim() || rawTitle;

    // Strip all old duplicate SEO/GEO/JSON-LD blocks and meta tags
    head = head
      .replace(/<!--\s*SYNTRAFORGE-SEO-HEAD-START\s*-->[\s\S]*?<!--\s*SYNTRAFORGE-SEO-HEAD-END\s*-->\s*/gi, '')
      .replace(/<!--\s*SEO-GEO-START\s*-->[\s\S]*?<!--\s*SEO-GEO-END\s*-->\s*/gi, '')
      .replace(/<script\s+id=["'](sf-seo-schema|sf-faq-schema)["'][\s\S]*?<\/script>\s*/gi, '')
      .replace(/<script\s+type=["']application\/ld\+json["'][\s\S]*?<\/script>\s*/gi, '')
      .replace(/<title[^>]*>[\s\S]*?<\/title>\s*/gi, '')
      .replace(/<meta\s+name=["'](description|robots|author|application-name|google-adsense-account|twitter:[^"']+)["'][^>]*>\s*/gi, '')
      .replace(/<meta\s+property=["']og:[^"']+["'][^>]*>\s*/gi, '')
      .replace(/<link\s+rel=["']canonical["'][^>]*>\s*/gi, '');

    const ogImg = 'https://syntraforge.me/og-card.png';
    const graph = [
      {
        '@type': 'Organization',
        '@id': 'https://syntraforge.me/#org',
        name: 'SyntraForge',
        url: 'https://syntraforge.me/',
        logo: ogImg,
        sameAs: ['https://github.com/junaid-wq', 'https://hashvex.tech/', 'https://pdf.hashvex.tech/', 'https://skewlux.dev/']
      }
    ];

    const howToSteps = [
      { name: 'Load File Locally', text: `Open or drag your media file into ${cleanName}. Your file remains in local browser memory.` },
      { name: 'Configure Output Settings', text: 'Select your target format, size limit, or timestamp directly inside the browser workspace.' },
      { name: 'Download Instantly', text: 'Export your processed result immediately with zero uploads and no watermarks.' }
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
        image: ogImg,
        description: rawDesc,
        applicationCategory: meta.category,
        operatingSystem: 'Windows, macOS, Linux, iOS, Android (Chrome, Edge, Safari, Firefox)',
        browserRequirements: 'Requires HTML5 Canvas, Web Audio API, or WebCodecs',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        featureList: [
          '100% client-side browser execution with 0 bytes uploaded',
          'Instant local download with zero watermarks or signup',
          'No daily file caps'
        ],
        dateModified: TODAY,
        publisher: { '@id': 'https://syntraforge.me/#org' }
      });
      graph.push({
        '@type': 'HowTo',
        name: `How to Use ${cleanName} Without Uploading Files`,
        totalTime: 'PT20S',
        step: howToSteps.map((s, idx) => ({ '@type': 'HowToStep', position: idx + 1, name: s.name, text: s.text }))
      });
    } else if (meta.kind === 'guide') {
      graph.push({
        '@type': 'TechArticle',
        '@id': `${meta.url}#article`,
        headline: cleanName,
        url: meta.url,
        image: ogImg,
        description: rawDesc,
        author: { '@type': 'Person', name: 'Mohammad Junaid' },
        publisher: { '@id': 'https://syntraforge.me/#org' },
        dateModified: TODAY
      });
    }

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

    const ogType = meta.kind === 'guide' ? 'article' : 'website';
    const seoHead = `<!-- SEO-GEO-START -->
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
  <meta property="og:image" content="${ogImg}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="${escapeAttr(cleanName)} — SyntraForge client-side browser tool" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeAttr(rawTitle)}" />
  <meta name="twitter:description" content="${escapeAttr(rawDesc)}" />
  <meta name="twitter:image" content="${ogImg}" />
  <script type="application/ld+json" data-syntra-geo="1">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}</script>
<!-- SEO-GEO-END -->`;

    if (/<meta\s+charset=["']utf-8["']\s*\/?>/i.test(head)) {
      head = head.replace(/(<meta\s+charset=["']utf-8["']\s*\/?>)/i, `$1\n${seoHead}`);
    } else {
      head = `<meta charset="UTF-8" />\n${seoHead}\n${head}`;
    }

    html = html.replace(/<head[^>]*>[\s\S]*?<\/head>/i, `<head>\n${head.trim()}\n</head>`);
    if (meta.kind === 'tool') {
      html = injectGeoSummary(html, buildGeoSummaryBlock(cleanName, rawDesc, howToSteps, 'SyntraForge'));
    }

    fs.writeFileSync(filePath, html, 'utf8');
    sfCount++;
  }

  // Update robots.txt, llms*.txt & sitemap lastmod dates
  fs.writeFileSync(
    path.join(SF_FRONTEND, 'robots.txt'),
    `User-agent: *\nAllow: /\nDisallow: /cdn-cgi/\n\nUser-agent: Googlebot\nAllow: /\n\nUser-agent: Bingbot\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: GPTBot\nAllow: /\n\nUser-agent: ClaudeBot\nAllow: /\n\nUser-agent: PerplexityBot\nAllow: /\n\nSitemap: https://syntraforge.me/sitemap.xml\n`,
    'utf8'
  );
  for (const tf of ['llms.txt', 'llms-full.txt']) {
    const p = path.join(SF_FRONTEND, tf);
    if (fs.existsSync(p)) {
      let txt = fixMojibake(fs.readFileSync(p, 'utf8'));
      txt = txt.replace(/https:\/\/(?:frame\.)?syntraforge\.me\/p-frame-([a-z0-9-]+)/gi, 'https://frame.syntraforge.me/$1');
      fs.writeFileSync(p, txt, 'utf8');
    }
  }
  const smDir = path.join(SF_FRONTEND, 'sitemaps');
  const smList = [path.join(SF_FRONTEND, 'sitemap.xml')];
  if (fs.existsSync(smDir)) {
    for (const f of fs.readdirSync(smDir).filter((x) => x.endsWith('.xml'))) smList.push(path.join(smDir, f));
  }
  for (const sm of smList) {
    if (fs.existsSync(sm)) {
      fs.writeFileSync(sm, fs.readFileSync(sm, 'utf8').replace(/<lastmod>[0-9-]+<\/lastmod>/g, `<lastmod>${TODAY}</lastmod>`), 'utf8');
    }
  }
  console.log(`[SyntraForge] Upgraded ${sfCount} HTML pages, repaired ${sfBrokenFixed} legacy p-frame links, unified JSON-LD & refreshed sitemaps.`);
}

// =========================================================================
// PART B: HASHVEX.TECH (D:\Startup\kinetic-hash)
// =========================================================================
const HV_ROOT = 'D:\\Startup\\kinetic-hash';
const HV_PUBLIC = path.join(HV_ROOT, 'public');
const HV_OG_IMG = 'https://hashvex.tech/og-card.png';

if (fs.existsSync(HV_ROOT)) {
  const hvTargets = [path.join(HV_ROOT, 'index.html')];
  function walkHv(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walkHv(full);
      else if (entry.name === 'index.html') hvTargets.push(full);
    }
  }
  if (fs.existsSync(HV_PUBLIC)) walkHv(HV_PUBLIC);

  let hvCount = 0;
  for (const fp of hvTargets) {
    let html = fixMojibake(fs.readFileSync(fp, 'utf8'));
    const headMatch = html.match(/<head[^>]*>([\s\S]*?)<\/head>/i);
    if (!headMatch) continue;
    let head = headMatch[1];

    const titleM = head.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const descM = head.match(/<meta\s+name=["']description["']\s+content=["']([\s\S]*?)["']\s*\/?>/i);
    const rawTitle = decodeBasic(titleM ? titleM[1] : 'HASHVEX');
    const rawDesc = decodeBasic(descM ? descM[1] : '100% client-side browser video analysis and post-production lab with zero server uploads.');
    const cleanName = rawTitle.split(/\s[\u2014\u2013|]\s/)[0].trim() || rawTitle;

    head = head
      .replace(/<!--\s*HV-OG-IMG-START\s*-->[\s\S]*?<!--\s*HV-OG-IMG-END\s*-->\s*/gi, '')
      .replace(/<meta\s+property=["']og:image(:width|:height|:alt)?["'][^>]*>\s*/gi, '')
      .replace(/<meta\s+name=["']twitter:image["'][^>]*>\s*/gi, '');

    const ogImgTags = `<!-- HV-OG-IMG-START -->
  <meta property="og:image" content="${HV_OG_IMG}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="${escapeAttr(cleanName)} — HASHVEX Local Video Lab" />
  <meta name="twitter:image" content="${HV_OG_IMG}" />
<!-- HV-OG-IMG-END -->`;

    head = `${head.trim()}\n${ogImgTags}\n`;
    html = html.replace(/<head[^>]*>[\s\S]*?<\/head>/i, `<head>\n${head}</head>`);

    const rel = path.relative(HV_ROOT, fp).replace(/\\/g, '/');
    if (/^public\/(duplicate-video-finder|beat-marker-generator|video-metadata-remover)\/index\.html$/.test(rel)) {
      const steps = [
        { name: 'Load Local MP4/MOV Clips', text: 'Drag and drop video files directly into HASHVEX. Processing stays strictly inside local browser memory.' },
        { name: 'Run Client-Side Analysis', text: 'Execute 64-bit dHash comparison, Web Audio beat transient detection, or lossless ISO BMFF atom scrubbing.' },
        { name: 'Export Clean Output', text: 'Download sanitized MP4/MOV clips or Premiere Pro / DaVinci Resolve XML beat markers with zero quality loss.' }
      ];
      html = injectGeoSummary(html, buildGeoSummaryBlock(cleanName, rawDesc, steps, 'HASHVEX'));
    }

    fs.writeFileSync(fp, html, 'utf8');
    hvCount++;
  }

  const hvSm = path.join(HV_PUBLIC, 'sitemap.xml');
  if (fs.existsSync(hvSm)) {
    fs.writeFileSync(hvSm, fs.readFileSync(hvSm, 'utf8').replace(/<lastmod>[0-9-]+<\/lastmod>/g, `<lastmod>${TODAY}</lastmod>`), 'utf8');
  }
  console.log(`[HASHVEX] Added 1200x630 og:image/twitter:image & GEO specs across ${hvCount} pages.`);
}