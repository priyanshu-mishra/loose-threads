import { cpSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import { unified } from '@astrojs/markdown-remark';
import { threads } from './src/lib/threads.mjs';

/** The writing room's editor comes from npm, pinned by package-lock.json, and is served from here. The page's own policy blocks scripts from anywhere else. */
const cms = 'node_modules/@sveltia/cms/dist/';
const editor = { name: 'editor', hooks: { 'astro:config:setup': () => { cpSync(`${cms}sveltia-cms.js`, 'public/write/sveltia-cms.js'); cpSync(`${cms}chunks`, 'public/write/chunks', { recursive: true, filter: (f) => !f.endsWith('.map') }); } } };

export default defineConfig({
  site: 'https://priyanshu-mishra.github.io',
  base: '/loose-threads',
  trailingSlash: 'always',
  integrations: [react(), mdx(), editor],
  markdown: { processor: unified({ remarkPlugins: [threads], smartypants: false }) },
});
