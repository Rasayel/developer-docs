// Generates assets/sitemap.xml from the hand-written guides in /pages.
// The auto-generated GraphQL reference pages are deliberately left out:
// they are noindexed in assets/_headers, and a sitemap should only list
// pages we want indexed.
//
// Run before `magidoc generate` (see the `build` script in package.json).
import { readdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const SITE = 'https://developers.rasayel.io'
const pagesDir = fileURLToPath(new URL('../pages', import.meta.url))
const outFile = fileURLToPath(new URL('../assets/sitemap.xml', import.meta.url))

// Same title rule as pages.mjs: "01.Introduction" -> "Introduction".
const titleOf = (name) => name.split('.')[1]
// "Common Api Queries" -> "common-api-queries"
const slugOf = (title) =>
  title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

const urls = []
for (const section of (await readdir(pagesDir)).sort()) {
  const sectionSlug = slugOf(titleOf(section))
  for (const file of (await readdir(join(pagesDir, section))).sort()) {
    if (!file.endsWith('.md')) continue
    urls.push(`${SITE}/${sectionSlug}/${slugOf(titleOf(file))}`)
  }
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}
</urlset>
`
await writeFile(outFile, xml)
console.log(`sitemap.xml: ${urls.length} guide URLs`)
