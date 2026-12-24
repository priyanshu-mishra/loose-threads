# Instructions for coding agents

Loose threads, the blog of Priyanshu Mishra. For any agent or person picking this up. Live: https://priyanshu-mishra.github.io/loose-threads/

Start with this file and the newest entries in `LOG.md`. At every stage of work, add an entry to `LOG.md` before you commit.

This repository is the only home of the posts. The portfolio (`priyanshu-mishra/Portfolio`) reads `articles.json` and links here. If you change a field there, change `lib/articles.ts` in the portfolio too.

## Commands

```bash
npm install
npm run dev            # port 4321, drafts shown
npm test               # house rules for posts, and the maths behind the figures
npm run build          # static site in dist/
npm run links          # asks every cited page whether it still exists
npm run new -- "Title"
```

Pushing to `main` publishes. If `npm test` fails, nothing is published.

## Where things are

| File | What it does |
| --- | --- |
| `src/content/posts/*.mdx` | The posts. The schema is in `src/content.config.ts` |
| `src/lib/cloth.ts` | Turns a text into stitches, and stitches into rectangles. Everything that draws cloth uses it |
| `src/lib/threads.mjs` | The Markdown additions: `[@id]` and `^[note]` |
| `src/lib/topics.ts` | Topics and their dyes. A new topic also goes in `public/write/config.yml` |
| `src/scripts/loom.ts` | The hanging cloth: Verlet points and a small WebGL2 renderer |
| `src/scripts/reading.ts` | The cloth that grows beside a post |
| `src/figures`, `src/components/figures.ts` | Figures, and the names posts use for them |
| `public/write/` | The editor. Its code is copied from npm at build time; the page’s policy blocks outside scripts |

## Rules for writing

- Every number needs a source in the post’s `sources`, opened and read, not taken from a search result. Give a study’s limits next to its result.
- Never invent anecdotes, dates, quotes, motives or opinions for Priyanshu. If a post needs one, ask.
- At most one quotation per source, under 15 words. Otherwise paraphrase.
- Plain British English, first person, short sentences, curly quotes, no em dashes. Enthusiastic, never pretentious.
- When a claim changes after publishing, add a mend. Never edit it silently.
- Say when a source has an interest, for example Anthropic writing about Claude.

## Rules for code

- Nothing in the cloth may be random: the same text must give the same cloth.
- Reduced motion gives a still cloth. The cloth is decoration for screen readers; the list below it holds the real links.
- Works at 390 px wide, in light and dark, by keyboard and touch.
- In GLSL never `normalize` a vector that may be zero.
- Ask the owner before adding a dependency or a licence. Never commit tokens.
