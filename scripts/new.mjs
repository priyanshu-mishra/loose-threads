// npm run new -- "A title"   starts a draft dated today
import { existsSync, writeFileSync } from 'node:fs';
import { slugify } from '../src/lib/threads.mjs';
const title = process.argv.slice(2).join(' ').trim();
if (!title) { console.error('Give it a title:  npm run new -- "What I learned about X"'); process.exit(1); }
const file = `src/content/posts/${slugify(title)}.mdx`;
if (existsSync(file)) { console.error(`${file} is already there.`); process.exit(1); }
writeFileSync(file, `---
title: ${JSON.stringify(title)}
date: ${new Date().toISOString().slice(0, 10)}
summary: One sentence that says what the reader will know at the end.
topics: [ai]
draft: true
sources:
  - { id: example, author: Name of the author, year: ${new Date().getFullYear()}, title: 'Title of the page', url: 'https://example.org/' }
---

Start with the most interesting fact.[@example] Put an aside in the margin.^[Like this one.]

## A heading that says something

`);
console.log(`Started ${file}\nRun npm run dev and open http://localhost:4321/loose-threads/${slugify(title)}/\nWhen it is ready, set draft: false and push.`);
