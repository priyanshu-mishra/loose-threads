# Log

What changed, why, and how it was checked. Newest first. Add an entry at every stage of work, before you commit.

## 24 December 2026: one thread draws everything

What: a new design for every page, and four new posts.
- Each post has a picture made of one unbroken path. `src/scripts/thread.ts` turns it into live yarn on cloth (WebGL 2, no new package). On the front page the thread is pulled out of one picture and into the next as you scroll, and you can take hold of it. Post pages have a full-screen cover, a contents list and a needle that sews down the margin. The woven cloth, its topic colours and its scripts are gone.
- New posts: why pianos are out of tune, data centre leases, instructions hidden in email, and who pays when an agent buys the wrong thing. Seven new interactive figures.
- `articles.json`: `cloth` became `picture`. The portfolio reads the new list, and does not need either field.
- `a-portfolio-made-of-dots`: the section on who built it became “Knowing when to stop”, and the summary changed. No fact in the post changed, so there is no mend.
Why: the owner asked for a complete overhaul, more researched posts, and no talk of how the site was made.
Checked: every number in the new posts was compared with its source in a separate check, which led to about 25 corrections, one of them a finding that had been reported the wrong way round. `npm test`, `npm run build`, `npm run links` (151 links, none gone; 9 refused the check). All 19 posts, front page and About at 1440 and 390 px: no errors, nothing cut off at the sides. Several pages by eye in light, dark and reduced motion.
Not checked: real phones, Safari, Firefox, screen readers, the piano sounds by ear. The European Parliament page refused to open, so its title is unconfirmed; the vote date rests on a law firm’s summary. The owner has not read the new posts yet, and they contain opinions in his name.
Next: the owner reads the posts, then says whether to publish.

## 24 December 2026: first version

What: the ten posts moved out of the portfolio, five new ones (AI safety experiments, reading a model’s reasoning, agents, where models improve, the making of the portfolio), the cloth, the editor at `/write/`, and the workflows that publish and check links.
Why: the owner asked for a separate blog, in its own repository, that is easy to write in and that the portfolio links to.
Checked: `npm test`, `npm run build`, and Chromium at 1440 and 390 px, light, dark and reduced motion: no errors, nothing cut off at the sides. The editor opened a new post with every field, using its test backend.
Not checked: signing in to the editor with a real token and saving, real phones, Safari, Firefox, screen readers. The owner has not read the new posts yet.
Known: `npm audit` lists problems in packages used by Astro and the editor. Its only complete fix is an old version of the editor. The site itself is static, so these run only while it is built or in the editor.
Next: the owner reads the posts; choose a licence.
