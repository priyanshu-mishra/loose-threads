# Loose threads

The blog of Priyanshu Mishra: AI safety, AI agents and models, risk, music, and building things.

**Read it: https://priyanshu-mishra.github.io/loose-threads/**

Every post has a picture made of one line that never lifts. A small WebGL program turns the line into yarn, and on the front page one thread pulls itself out of each picture and into the next.

## Write something

There are three ways. All of them end in a commit to `main`, and every commit to `main` publishes the site in a minute or two.

**In the browser.** Open [/write/](https://priyanshu-mishra.github.io/loose-threads/write/). The first time, sign in with a GitHub token:

1. On GitHub, go to Settings, Developer settings, Personal access tokens, Fine-grained tokens, and make a new one.
2. Give it access to **only this repository**, with **Contents: read and write**, and an expiry date.
3. Paste it into the page. It is stored in that browser only, so do not do this on a shared computer. All sites under `priyanshu-mishra.github.io` share that storage, which is one more reason to keep the token small.

**On your computer.**

```bash
npm install                          # once
npm run new -- "What I learned"      # starts a draft
npm run dev                          # http://localhost:4321/loose-threads/ (shows drafts too)
npm test                             # the house rules
```

Set `draft: false` when it is ready, then commit and push. The `/write/` page also works on local files in Chrome or Edge, through “Work with Local Repository”.

**On GitHub.** Edit any file in `src/content/posts` and commit.

## What a post can do

| Write | Get |
| --- | --- |
| `A claim.[@kwa]` | A numbered link to the source called `kwa` in the post’s `sources` list |
| `Some words.^[An aside.]` | A note in the margin |
| `date:` in the future | The post waits and comes out that morning |
| `draft: true` | Saved here, never shown on the site (the file is still public on GitHub) |
| `mends: [{ date, note }]` | A public correction, on the post and on the Mends page |
| `<PromptRates />` | A figure. The names are in `src/components/figures.ts` |

`npm test` refuses a post that cites a source it does not list, lists one it never cites, links to a missing post, or still has text from the template. Every Monday a job asks each cited page whether it still exists.

## The portfolio

The portfolio reads [`articles.json`](https://priyanshu-mishra.github.io/loose-threads/articles.json) and lists the posts by itself. Nothing has to be changed there when you publish.

## Giving a post its picture

Add the post's slug to `ART` in `src/lib/art.ts`, with a path and two colours. The path is an ordinary SVG path in a box 1000 wide and 800 high, with one `M`. Start it at `M640 -260` and end it at `640 1060`, so that it joins the pictures above and below. Without an entry, a post gets the ball of thread. Then photograph the yarn for the lists and share pictures: with `npm run dev` running here, run `node scripts/blog-prints.mjs ../loose-threads` in the portfolio. Until you do, the lists show a plain drawing.

The editor at `/write/` is [Sveltia CMS](https://github.com/sveltia/sveltia-cms) (MIT). No licence has been chosen yet for the code or the writing.
