import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve('dist');
const files=fs.readdirSync(root,{recursive:true}).filter(f=>f.endsWith('.html')).map(f=>f.split(path.sep).join('/'));
const failures=[];
const retiredHosts=new Set(['dustaxiom.github.io','aspt.dev']);
const blogHosts=new Set(['xnu.app','www.xnu.app','everettjf.github.io']);
const isBlogPath=p=>/^\/(?:$|about\/?$|archive\/?$|feed\.xml$|(?:19|20)\d{2}\/)/.test(p);
for(const f of files){
  const html=fs.readFileSync(path.join(root,f),'utf8');
  if(!/<title\b[^>]*>.+<\/title>/.test(html))failures.push(`${f}: missing title`);
  if(/\{%|\{\{/.test(html))failures.push(`${f}: unrendered template`);
  if (/(?:xnuapp@gmail\.com|everettjf@live\.com)/.test(html)) failures.push(`${f}: legacy public email`);
  for (const match of html.matchAll(/srcset="([^"]+)"/gi)) {
    for (const candidate of match[1].split(',')) {
      const source = candidate.trim().split(/\s+/)[0];
      const url = new URL(source, `https://atomsprout.com/${f}`);
      if (url.hostname === 'atomsprout.com' && !fs.existsSync(path.join(root, decodeURIComponent(url.pathname)))) {
        failures.push(`${f}: missing responsive image ${source}`);
      }
    }
  }
  for(const match of html.matchAll(/(?:href|src|poster)="([^"]+)"/g)){
    let url;
    try { url = new URL(match[1], `https://atomsprout.com/${f}`); }
    catch { failures.push(`${f}: invalid URL ${match[1]}`); continue; }
    if(retiredHosts.has(url.hostname)||(blogHosts.has(url.hostname)&&!isBlogPath(url.pathname)))failures.push(`${f}: legacy product URL ${match[1]}`);
    if (['asp.run','www.asp.run'].includes(url.hostname)) {
      const founderBlog = f === 'founder/index.html' && url.pathname === '/blog/';
      const webStudio = url.pathname.startsWith('/scriptwidget/studio/');
      if (!founderBlog && !webStudio) failures.push(`${f}: unrelated personal-site link ${match[1]}`);
    }
    if(url.hostname !== 'atomsprout.com') continue;
    const p=path.join(root,decodeURIComponent(url.pathname));
    if(!fs.existsSync(p))failures.push(`${f}: broken local link ${match[1]}`);
  }
}
const data=JSON.parse(fs.readFileSync('data/products.json','utf8'));
if(new Set(data.map(p=>p.slug)).size!==data.length)failures.push('Duplicate product slugs');
for(const p of data){
  if(!['apps','games','extensions','homebrew'].includes(p.collection))failures.push(`${p.slug}: unknown collection`);
  if(p.collection==='extensions'){
    if(!['free','paid','freemium'].includes(p.price))failures.push(`${p.slug}: missing pricing type`);
    if(!/^[a-p]{32}$/.test(p.store_id)||p.store_url!==`https://chromewebstore.google.com/detail/${p.store_id}`)failures.push(`${p.slug}: invalid Chrome Web Store URL`);
    if(p.privacy_url!==`https://atomsprout.com/${p.slug}/privacy/`)failures.push(`${p.slug}: privacy URL must use the company site`);
  }
}
// Product page ownership is explicit: copying a product site must never silently
// replace a generated landing page. Validate the final assembled output as well.
let routeManifest = [];
try { routeManifest = JSON.parse(fs.readFileSync(path.join(root, 'product-routes.json'), 'utf8')); }
catch { failures.push('Missing product route manifest'); }
for (const product of data) {
  const landing = path.join(root, product.slug, 'index.html');
  if (!fs.existsSync(landing)) { failures.push(`${product.slug}: missing landing page`); continue; }
  const entry = routeManifest.find(r => r.route === `/${product.slug}/`);
  if (!entry || entry.source !== product.page_source) failures.push(`${product.slug}: page source mismatch`);
  if (!['generated','static','liney','game','custom'].includes(product.page_source)) failures.push(`${product.slug}: invalid page source`);
  if (product.page_source !== 'generated') continue;
  const html = fs.readFileSync(landing, 'utf8');
  if (!html.includes(`product-${product.slug}`)) failures.push(`${product.slug}: generated page was replaced`);
  if (!product.presentation || product.highlights?.length !== 3 || !product.purchase_note) failures.push(`${product.slug}: incomplete presentation`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(product.verified_at)) failures.push(`${product.slug}: missing release verification date`);
  for (const shot of [...(product.screenshots || []), ...(product.hero_screenshot ? [product.hero_screenshot] : [])]) {
    if (!(shot.width > 0 && shot.height > 0) || !shot.alt || !shot.caption) failures.push(`${product.slug}: incomplete screenshot metadata`);
    for (const asset of [shot.src, shot.thumbnail]) {
      if (!asset?.startsWith('/assets/') || !fs.existsSync(path.join(root, asset))) failures.push(`${product.slug}: missing screenshot ${asset}`);
    }
  }
  if (!html.includes(`datetime="${product.verified_at}"`)) failures.push(`${product.slug}: stale verification date in page`);
}
if (new Set(data.filter(p=>p.featured).map(p=>p.featured)).size !== data.filter(p=>p.featured).length) failures.push('Duplicate homepage feature order');

// Check that published product translations remain full pages and can be discovered.
const localizedProducts = {
  folucent: ['en', 'zh-CN'],
  hexlora: ['en', 'zh-CN', 'ja', 'ko', 'de', 'fr', 'es', 'it', 'pt-BR', 'ru', 'vi'],
};
const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
for (const [slug, locales] of Object.entries(localizedProducts)) {
  for (const locale of locales) {
    const route = locale === 'en' ? `/${slug}/` : `/${slug}/${locale}/`;
    const file = path.join(root, route, 'index.html');
    const html = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
    const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
    if (!html.includes(`<html lang="${locale}">`) || !/<main\b/.test(html)
      || !canonical?.endsWith(route) || !sitemap.includes(`<loc>${canonical}</loc>`)
      || locales.some(alternate => !html.includes(`hreflang="${alternate}"`))) {
      failures.push(`${route}: missing localized page or language navigation metadata`);
    }
  }
}

if(failures.length){console.error(failures.join('\n'));process.exit(1)}
console.log(`Checked ${files.length} HTML pages: internal links, assets, titles, product routing, and presentation metadata passed.`);

// Functional Studio files must come from the ScriptWidget publisher, not a stale copy.
if (fs.existsSync(path.join(root, 'scriptwidget/studio/assets'))) {
  throw new Error('Company must link to the independently deployed Web Studio');
}
const studioRedirect = fs.readFileSync(path.join(root, 'scriptwidget/studio/index.html'), 'utf8');
if (!studioRedirect.includes('https://asp.run/scriptwidget/studio/')) {
  throw new Error('Missing compatibility redirect to the personal Web Studio');
}
