# Log

What changed, why, and how it was checked. Newest first. Add an entry at every stage of work, before you commit.

## 24 December 2026: first version

What: the ten posts moved out of the portfolio, five new ones (AI safety experiments, reading a model’s reasoning, agents, where models improve, the making of the portfolio), the cloth, the editor at `/write/`, and the workflows that publish and check links.
Why: the owner asked for a separate blog, in its own repository, that is easy to write in and that the portfolio links to.
Checked: `npm test`, `npm run build`, and Chromium at 1440 and 390 px, light, dark and reduced motion: no errors, nothing cut off at the sides. The editor opened a new post with every field, using its test backend.
Not checked: signing in to the editor with a real token and saving, real phones, Safari, Firefox, screen readers. The owner has not read the new posts yet.
Known: `npm audit` lists problems in packages used by Astro and the editor. Its only complete fix is an old version of the editor. The site itself is static, so these run only while it is built or in the editor.
Next: the owner reads the posts; choose a licence.
