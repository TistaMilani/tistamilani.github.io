/**
 * ─────────────────────────────────────────────────────────────
 *  The site map, as a tree of chess moves. After editing, run:
 *    npm run verify-menu
 * ─────────────────────────────────────────────────────────────
 *
 * The visitor plays White. On the welcome screen the moves of `entry.before`
 * play by themselves, then the only move allowed is `entry.move`; Black's
 * answer opens the home page. From there, each page is a move and Black's
 * reply, following real openings. Any other move starts a free game against
 * Stockfish; Back takes the moves back.
 *
 * Every page has:
 *   id     part of the URL (#/profile/skills)
 *   label  short text written on the square the visitor clicks
 *   move   the visitor's move that opens the page ('e4', 'Nf3', 'O-O' …)
 *   reply  the opponent's answer, played right after
 *   children  sub-pages: their `move`s are played from the position after `reply`
 *
 * Content: `title`, `intro` and `sections`, or `page: 'key'` for a custom
 * component registered in pages/index.tsx (like the home page).
 *
 * Two sub-pages of the same page cannot use the same target square.
 * Keep labels short: they are written at the tip of the move's arrow.
 */
import type { MenuRootDef } from './types'

const L1 =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.'
const L2 =
  'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.'
const L3 =
  'Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.'
const L4 =
  'Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt.'
const ITEMS = ['Lorem ipsum dolor sit amet', 'Consectetur adipiscing elit', 'Sed do eiusmod tempor', 'Ut labore et dolore magna']

export const menuTree: MenuRootDef = {
  title: 'Home',
  page: 'home',
  // Scotch Game: 1. e4 e5 2. Nf3 Nc6 play by themselves, 3. d4 enters the site.
  entry: { before: '1. e4 e5 2. Nf3 Nc6', move: 'd4', reply: 'exd4', label: 'Enter' },
  children: [
    {
      // 4. Nxd4 Nf6 — Scotch, main line
      id: 'profile',
      label: 'Profile',
      move: 'Nxd4',
      reply: 'Nf6',
      intro: L1,
      sections: [
        { heading: 'Lorem ipsum', paragraphs: [L2, L3] },
        { heading: 'Dolor sit amet', paragraphs: [L4], items: ITEMS },
      ],
      children: [
        {
          // 5. Nxc6 bxc6 — Mieses Variation
          id: 'about',
          label: 'About me',
          move: 'Nxc6',
          reply: 'bxc6',
          intro: L2,
          sections: [{ heading: 'Consectetur', paragraphs: [L1, L4] }],
        },
        {
          // 5. Nc3 Bb4 — Scotch Four Knights
          id: 'skills',
          label: 'Skills',
          move: 'Nc3',
          reply: 'Bb4',
          intro: L3,
          sections: [
            { heading: 'Adipiscing elit', items: ITEMS },
            { heading: 'Sed do eiusmod', paragraphs: [L2] },
          ],
        },
        {
          id: 'hobbies',
          label: 'Hobbies',
          move: 'Bg5',
          reply: 'Be7',
          intro: L4,
          sections: [{ heading: 'Tempor incididunt', paragraphs: [L1] }],
          children: [
            {
              id: 'chess',
              label: 'Chess',
              move: 'Nc3',
              reply: 'O-O',
              intro: L1,
              sections: [{ heading: 'Magna aliqua', paragraphs: [L3, L2] }],
            },
            {
              id: 'drawing',
              label: 'Drawing',
              move: 'Nf5',
              reply: 'O-O',
              intro: L2,
              sections: [{ heading: 'Ut enim', paragraphs: [L4], items: ITEMS.slice(0, 3) }],
            },
          ],
        },
      ],
    },
    {
      // 4. c3 dxc3 — Göring Gambit
      id: 'resume',
      label: 'Resume',
      move: 'c3',
      reply: 'dxc3',
      intro: L3,
      sections: [{ heading: 'Quis nostrud', paragraphs: [L1] }],
      children: [
        {
          id: 'education',
          label: 'Education',
          move: 'Nxc3',
          reply: 'Bb4',
          intro: L1,
          sections: [
            { heading: 'Lorem ipsum', paragraphs: [L2] },
            { heading: 'Dolor sit', paragraphs: [L3] },
          ],
        },
        {
          id: 'experience',
          label: 'Experience',
          move: 'Bc4',
          reply: 'cxb2',
          intro: L4,
          sections: [{ heading: 'Exercitation', paragraphs: [L1], items: ITEMS }],
        },
      ],
    },
    {
      // 4. Bb5 a6 — Scotch, Relfsson Gambit
      id: 'projects',
      label: 'Projects',
      move: 'Bb5',
      reply: 'a6',
      intro: L2,
      sections: [{ heading: 'Ullamco laboris', paragraphs: [L4] }],
      children: [
        {
          id: 'alpha',
          label: 'Alpha',
          move: 'Ba4',
          reply: 'Nf6',
          intro: L1,
          sections: [{ heading: 'Nisi ut aliquip', paragraphs: [L3] }],
          children: [
            {
              id: 'details',
              label: 'Details',
              move: 'O-O',
              reply: 'Be7',
              intro: L2,
              sections: [
                { heading: 'Ex ea commodo', paragraphs: [L1, L4] },
                { heading: 'Consequat', items: ITEMS },
              ],
            },
            {
              id: 'gallery',
              label: 'Gallery',
              move: 'e5',
              reply: 'Ne4',
              intro: L3,
              sections: [{ heading: 'Duis aute', paragraphs: [L2] }],
            },
          ],
        },
        {
          id: 'beta',
          label: 'Beta',
          move: 'Bxc6',
          reply: 'dxc6',
          intro: L4,
          sections: [{ heading: 'Irure dolor', paragraphs: [L1, L2] }],
        },
      ],
    },
    {
      // 4. e5 d6
      id: 'contact',
      label: 'Contact',
      move: 'e5',
      reply: 'd6',
      intro: L1,
      sections: [{ heading: 'In reprehenderit', paragraphs: [L3] }],
    },
  ],
}
