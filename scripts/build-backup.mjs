import { cp, mkdir, readFile, writeFile, rm, symlink, copyFile, realpath } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { snapshot } from './backup/snapshot.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const stage = path.join(root, '.backup-build');
const production = process.env.STATIC_SITE_MODE === 'production';
const data = process.env.INSIGHTS_DATA_DIR || path.join(root, '.data/insights');
if (!path.isAbsolute(data)) throw new Error('INSIGHTS_DATA_DIR must be absolute');
const database = JSON.parse(await readFile(path.join(data, 'content.json'), 'utf8'));
const { posts, files } = snapshot(database);
await rm(stage, { recursive: true, force: true });
await mkdir(stage, { recursive: true });
for (const name of ['app', 'lib', 'public', 'package.json', 'package-lock.json', 'tsconfig.json', 'postcss.config.mjs']) await cp(path.join(root, name), path.join(stage, name), { recursive: true });
await rm(path.join(stage, 'app/api'), { recursive: true, force: true });
await rm(path.join(stage, 'app/admin'), { recursive: true, force: true });
for (const name of ['auth.ts', 'http.ts', 'uploads.ts', 'validation.ts']) await rm(path.join(stage, 'lib/insights', name));
await symlink(path.join(root, 'node_modules'), path.join(stage, 'node_modules'), 'dir');
await writeFile(path.join(stage, 'next.config.ts'), 'export default { output: "export", trailingSlash: true, images: { unoptimized: true } };\n');
await writeFile(path.join(stage, 'lib/insights/public-snapshot.json'), JSON.stringify(posts));
await writeFile(path.join(stage, 'lib/insights/store.ts'), `import data from './public-snapshot.json';
import type { Post, Locale } from './types';
const posts = data as Post[];
export const resolvePublishedLocale = (post: Post, locale: Locale): Locale | undefined =>
  [locale, 'ko', 'es', 'en'].find(lang => post.translations[lang as Locale]) as Locale | undefined;
export const resolvePublishedTranslation = (post: Post, locale: Locale) => {
  const source = resolvePublishedLocale(post, locale);
  return source ? post.translations[source] : undefined;
};
export async function listAllPublished() { return posts; }
export async function listPublished(locale: Locale) { return posts.filter(p => resolvePublishedTranslation(p, locale)).map(p => ({...p, translations: {[locale]: resolvePublishedTranslation(p, locale)!}})); }
export async function getPublished(locale: Locale, slug: string) { return (await listPublished(locale)).find(p => p.slug === slug); }
`);
// A read-only fallback has no translation API: display the preserved authored document.
await rm(path.join(stage, 'lib/insights/translation.ts'));
await rm(path.join(stage, 'lib/insights/recovery.ts'));
await copyFile(path.join(root, 'scripts/backup/InsightTranslation.tsx'), path.join(stage, 'app/components/insights/InsightTranslation.tsx'));
const uploads = await realpath(path.join(data, 'uploads'));
await mkdir(path.join(stage, 'public/backup-media'), { recursive: true });
for (const file of files) {
  const source = await realpath(path.join(uploads, file.source));
  if (path.dirname(source) !== uploads) throw new Error('Media escapes uploads directory');
  await copyFile(source, path.join(stage, 'public/backup-media', file.filename));
}
async function edit(name, transform) {
  const target = path.join(stage, name);
  const old = await readFile(target, 'utf8');
  const next = transform(old);
  if (old === next) throw new Error(`Backup adaptation no longer matches: ${name}`);
  await writeFile(target, next);
}
for (const name of ['app/page.tsx', 'app/about/page.tsx', 'app/sitemap.ts']) await edit(name, s => s.replace(/export const dynamic\s*=\s*['"]force-dynamic['"];?/, 'export const dynamic="force-static";'));
await edit('app/manifest.ts', s => 'export const dynamic = "force-static";\n' + s);
await edit('app/robots.ts', s => 'export const dynamic = "force-static";\n' + s);
await edit('app/insights/[locale]/page.tsx', s => s
  .replace("import type { Metadata }", "import { Suspense } from 'react';\nimport type { Metadata }")
  .replace("export const dynamic='force-dynamic';", "export const dynamicParams=false;\nexport function generateStaticParams() { return insightLocales.map(locale => ({locale})); }")
  .replace('Page({params,searchParams}:Props)', 'Page({params}:Props)')
  .replace(/  const \{category\}=await searchParams;[\s\S]*?  return <InsightsList[^;]+;/, '  return <Suspense><InsightsList posts={await listPublished(locale)} locale={locale}/></Suspense>;'));
await edit('app/insights/[locale]/[slug]/page.tsx', s => s
  .replace("import { translationRevision } from '@/lib/insights/translation';", '')
  .replace('const revision = translationRevision(source, [JSON.stringify(content)]);', 'const revision = "static-original";')
  .replace("export const dynamic='force-dynamic';", `export const dynamicParams=false;
export async function generateStaticParams() { return (await listAllPublished()).flatMap(post => insightLocales.map(locale => ({locale, slug:post.slug}))); }`));
await edit('app/components/insights/InsightsList.tsx', s => s
  .replace("import { useRouter }", "import { useRouter, useSearchParams }")
  .replace("import Link from 'next/link';", '')
  .replace(/  const \[authenticated,[\s\S]*?  const filtered/, `  const search = useSearchParams();
  const selected = search.get('category');
  useEffect(() => { setCategory(categories.find(item => item === selected) ?? 'all'); setLimit(9); }, [selected]);
  const filtered`)
  .replace(/      \{authenticated &&[^\n]+\n/, ''));
await edit('app/components/Footer.tsx', s => s.replace(/\s*<Link href="\/admin\/"[^\n]+/, ''));
await copyFile(path.join(root, 'scripts/backup/Contact.tsx'), path.join(stage, 'app/components/Contact.tsx'));
// Preview/backup hosts must not compete with the canonical production site in search.
if (!production) await writeFile(path.join(stage, 'public/_headers'), '/*\n  X-Robots-Tag: noindex, nofollow\n');
execFileSync(process.execPath, [path.join(root, 'node_modules/next/dist/bin/next'), 'build', '--webpack'], { cwd: stage, stdio: 'inherit', env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' } });
await writeFile(path.join(stage, 'manifest.json'), JSON.stringify({ createdAt: new Date().toISOString(), sourceCommit: execFileSync('git', ['rev-parse', 'HEAD'], {cwd:root,encoding:'utf8'}).trim(), publicPosts:posts.length, mediaFiles:files.length, output:'.backup-build/out', mode:production ? 'production-static-read-only' : 'backup-static-read-only' }, null, 2));
console.log(`Static backup ready: ${stage}/out (${posts.length} public posts, ${files.length} media files)`);
