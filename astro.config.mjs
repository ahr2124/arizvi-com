import { defineConfig } from 'astro/config';
import { readdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// The site is off (Ali, 21 Dec 2026: "Turn off my arizvi.com -> just leave girmitiya").
// Everything still builds, then siteOff takes every file out of the build except the Girmitiya
// archive and what it loads, so only /girmitiya/ and /girmitiya/twin/ are served and every other
// address, the home page included, gets GitHub's plain 404. Nothing was deleted from the repository.
// To turn the site back on, take siteOff out of `integrations` below, and only at his word.
const KEEP = ['CNAME', 'favicon.svg', 'girmitiya', 'media/girmitiya'];

const siteOff = {
  name: 'site-off',
  hooks: {
    'astro:build:done': async ({ dir, logger }) => {
      const root = fileURLToPath(dir);
      const prune = async (rel) => {
        for (const entry of await readdir(join(root, rel), { withFileTypes: true })) {
          const path = rel ? `${rel}/${entry.name}` : entry.name;
          if (KEEP.includes(path)) continue;
          if (entry.isDirectory() && KEEP.some((k) => k.startsWith(`${path}/`))) await prune(path);
          else await rm(join(root, path), { recursive: true, force: true });
        }
      };
      await prune('');
      logger.info(`site off: kept only ${KEEP.join(', ')}`);
    },
  },
};

export default defineConfig({
  site: 'https://arizvi.com',
  integrations: [siteOff],
  redirects: {
    '/research/': '/projects/',
    '/publications/': '/projects/#publications',
    '/licence/': '/license/',
    // The blog came off the site on 12 Nov 2026 ("Remove blog from site everywher").
    '/blog/': '/',
    '/blog/hello/': '/',
    // The Work page folded into Projects (Ali, 11 Nov 2026), so its old addresses still land somewhere.
    '/work/': '/projects/',
    '/work/scramble/': '/projects/scramble/',
    '/work/bodhika/': '/projects/bodhika/',
    '/work/phd/': '/projects/phd/',
    '/work/experimentation/': '/projects/experimentation/',
    '/work/secure-check-n/': '/projects/secure-check-n/',
    '/work/amazon/': '/projects/amazon/',
    // The Tulane and Bucknell pages are hidden again (Ali, 17 Nov 2026: "Turn off both Tulane and Bucknell sub sites").
    // The Bucknell files sit in src/pages/_bucknell, which Astro leaves out of the build, and their old
    // addresses land on /teaching/. To bring one back, rename its folder and take its lines out, and only at his word.
    // /tulane/ was the class page for the Tulane campus visit (public/tulane/index.html, live 24 Nov to 2 Dec 2026),
    // and the same file is now a thank-you note (Ali, 2 Dec 2026: "shut down the Tulane site and leave a note"), so it
    // has no redirect here; the old Tulane pages were deleted on 30 Nov 2026 (Ali: "Delete all older stuff").
    // /bucknell/ was the class page for the Bucknell campus visit, made the way /tulane is (public/bucknell/index.html;
    // Ali, 28 Nov 2026: "Lets make it arizvi.com/bucknell"), and the same file is
    // now a thank-you note (Ali, 5 Dec 2026: "switch /bucknell out to a nice website saying thank you for hosting me"),
    // so it has no redirect here either. Meowdle, the mock Moodle
    // that was live at /meowdle from 22 Nov, still taught the earlier lesson, so it came off the site the same day and
    // sits in src/pages/_meowdle, out of the build. /meowdle, and the ANOP 102 pages that used to land on it, now land on
    // /bucknell/: the deck printed arizvi.com/meowdle until 28 Nov.
    '/meowdle/': '/bucknell/',
    '/bucknell/anop-102/': '/bucknell/',
    '/bucknell/anop-102/pack/': '/bucknell/',
    '/bucknell/anop-302/': '/teaching/',
    '/bucknell/anop-302/pack/': '/teaching/',
    '/bucknell/anop-330/': '/teaching/',
    '/bucknell/anop-330/pack/': '/teaching/',
    '/bucknell/anop-400/': '/teaching/',
    '/bucknell/anop-400/pack/': '/teaching/',
  },
});
