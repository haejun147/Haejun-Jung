import { writeFileSync } from 'node:fs';

const SITE_URL = 'https://www.haejunjung.com/';
const dist = new URL('../dist/', import.meta.url);

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE_URL}</loc>
  </url>
</urlset>`;

// Keep existing subscriptions valid without republishing archived blog posts.
const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Haejun Jung</title>
    <link>${SITE_URL}</link>
    <description>Personal website of Haejun Jung, Ph.D. Candidate at KAIST.</description>
    <atom:link href="${SITE_URL}rss.xml" rel="self" type="application/rss+xml"/>
  </channel>
</rss>`;

writeFileSync(new URL('sitemap.xml', dist), sitemap);
writeFileSync(new URL('rss.xml', dist), rss);
console.log('Generated homepage sitemap and empty RSS feed.');
