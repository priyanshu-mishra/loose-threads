// The house rules, checked before every publish. Errors stop the build; warnings only print.
import { readdirSync, readFileSync } from 'node:fs';
import { parseFrontmatter } from '@astrojs/markdown-remark';
const dir = 'src/content/posts/', errors = [], warnings = [], slugs = readdirSync(dir).filter((f) => f.endsWith('.mdx'));
for (const f of slugs) {
  const { frontmatter: d, content } = parseFrontmatter(readFileSync(dir + f, 'utf8')), say = (list, m) => list.push(`${f}: ${m}`);
  const body = content.replace(/\{\/\*[\s\S]*?\*\/\}/g, ''), prose = body.replace(/```[\s\S]*?```|`[^`]*`|<[^>]+>|\]\([^)]*\)/g, ' '), ids = (d.sources ?? []).map((s) => s.id), used = [...body.matchAll(/\[@([^\]]+)\]/g)].map((m) => m[1]);
  used.filter((id) => !ids.includes(id)).forEach((id) => say(errors, `cites [@${id}], which is not in sources`));
  ids.filter((id, i) => ids.indexOf(id) !== i).forEach((id) => say(errors, `has two sources called ${id}`));
  ids.filter((id) => !used.includes(id)).forEach((id) => say(d.draft ? warnings : errors, `lists the source ${id} but never cites it`));
  for (const m of body.matchAll(/\]\(\/loose-threads\/([a-z0-9-]+)\/?(?:#[^)]*)?\)/g)) if (!slugs.includes(`${m[1]}.mdx`) && !['about', 'mends', 'sources'].includes(m[1])) say(errors, `links to a post that does not exist: ${m[1]}`);
  if (/—/.test(prose + d.title + d.summary)) say(errors, 'has an em dash; use a comma, a colon or a full stop');
  if (/["']/.test(prose)) say(warnings, 'has straight quotes; use “ ” and ’');
  if (/^# /m.test(body)) say(errors, 'has a # heading; the title is already the heading, start with ##');
  if (!d.draft && /example\.org|One sentence that says/.test(JSON.stringify(d))) say(errors, 'still has text from the template');
  for (const m of prose.matchAll(/“([^”]+)”/g)) if (m[1].split(/\s+/).length > 14) say(warnings, `quotes more than 14 words: “${m[1].slice(0, 50)}…”`);
}
warnings.forEach((w) => console.warn('note   ', w)); errors.forEach((e) => console.error('error  ', e));
console.log(`${slugs.length} posts checked, ${errors.length} errors, ${warnings.length} notes`);
process.exit(errors.length ? 1 : 0);
