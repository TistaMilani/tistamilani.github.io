/**
 * ─────────────────────────────────────────────────────────────
 *  The site map, as a tree of chess moves. After editing, run:
 *    npm run verify-menu
 * ─────────────────────────────────────────────────────────────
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
 * Keep labels short: they are written on a square of the board.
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
  children: [
    {
      id: 'profile',
      label: 'Profile',
      move: 'e4',
      reply: 'e5',
      intro: L1,
      sections: [
        { heading: 'Lorem ipsum', paragraphs: [L2, L3] },
        { heading: 'Dolor sit amet', paragraphs: [L4], items: ITEMS },
      ],
      children: [
        {
          id: 'about',
          label: 'About me',
          move: 'Nf3',
          reply: 'Nc6',
          intro: L2,
          sections: [{ heading: 'Consectetur', paragraphs: [L1, L4] }],
        },
        {
          id: 'skills',
          label: 'Skills',
          move: 'Bc4',
          reply: 'Nf6',
          intro: L3,
          sections: [
            { heading: 'Adipiscing elit', items: ITEMS },
            { heading: 'Sed do eiusmod', paragraphs: [L2] },
          ],
        },
        {
          id: 'hobbies',
          label: 'Hobbies',
          move: 'f4',
          reply: 'exf4',
          intro: L4,
          sections: [{ heading: 'Tempor incididunt', paragraphs: [L1] }],
          children: [
            {
              id: 'chess',
              label: 'Chess',
              move: 'Nf3',
              reply: 'g5',
              intro: L1,
              sections: [{ heading: 'Magna aliqua', paragraphs: [L3, L2] }],
            },
            {
              id: 'drawing',
              label: 'Drawing',
              move: 'Bc4',
              reply: 'Qh4+',
              intro: L2,
              sections: [{ heading: 'Ut enim', paragraphs: [L4], items: ITEMS.slice(0, 3) }],
            },
          ],
        },
      ],
    },
    {
      id: 'resume',
      label: 'Resume',
      move: 'c4',
      reply: 'e5',
      intro: L3,
      sections: [{ heading: 'Quis nostrud', paragraphs: [L1] }],
      children: [
        {
          id: 'education',
          label: 'Education',
          move: 'Nc3',
          reply: 'Nf6',
          intro: L1,
          sections: [
            { heading: 'Lorem ipsum', paragraphs: [L2] },
            { heading: 'Dolor sit', paragraphs: [L3] },
          ],
        },
        {
          id: 'experience',
          label: 'Experience',
          move: 'g3',
          reply: 'd5',
          intro: L4,
          sections: [{ heading: 'Exercitation', paragraphs: [L1], items: ITEMS }],
        },
      ],
    },
    {
      id: 'projects',
      label: 'Projects',
      move: 'Nf3',
      reply: 'd5',
      intro: L2,
      sections: [{ heading: 'Ullamco laboris', paragraphs: [L4] }],
      children: [
        {
          id: 'alpha',
          label: 'Alpha',
          move: 'd4',
          reply: 'Nf6',
          intro: L1,
          sections: [{ heading: 'Nisi ut aliquip', paragraphs: [L3] }],
          children: [
            {
              id: 'details',
              label: 'Details',
              move: 'c4',
              reply: 'e6',
              intro: L2,
              sections: [
                { heading: 'Ex ea commodo', paragraphs: [L1, L4] },
                { heading: 'Consequat', items: ITEMS },
              ],
            },
            {
              id: 'gallery',
              label: 'Gallery',
              move: 'Bf4',
              reply: 'c5',
              intro: L3,
              sections: [{ heading: 'Duis aute', paragraphs: [L2] }],
            },
          ],
        },
        {
          id: 'beta',
          label: 'Beta',
          move: 'g3',
          reply: 'c5',
          intro: L4,
          sections: [{ heading: 'Irure dolor', paragraphs: [L1, L2] }],
        },
      ],
    },
    {
      id: 'contact',
      label: 'Contact',
      move: 'b3',
      reply: 'e5',
      intro: L1,
      sections: [{ heading: 'In reprehenderit', paragraphs: [L3] }],
    },
  ],
}
