# Chess menu

The site as a tree of pages, explored by playing moves on a board. The visitor plays White.

- **Welcome screen**: photo, name and the board in the middle of the page. The opening
  plays by itself (`entry.before` in `tree.ts`: 1. e4 e5 2. Nf3 Nc6), then the only move
  allowed is `entry.move` (3. d4), drawn as an arrow. As soon as it is played, photo, names
  and board slide into the left column; Black answers there (3… exd4). Shown once per tab
  session and only on the home URL (`config.ts` → `intro.remember`).
- Menu moves are grey arrows (straight, knights too) with the page name in grey at the tip;
  hovering lights them up in the site's crimson accent. Clicking the arrow or the name (or dragging the piece) plays that move: the page on
  the right changes at once, then Black answers and the sub-pages' arrows appear.
- **Free play**: any other legal move, on any page, starts a game against Stockfish from
  that position. The page stays open; the menu comes back once those moves are taken back.
  At the end of a line (a page with no sub-pages) the game simply goes on.
- **Back** (or ←, Backspace, the browser's back button) takes back your last move and the
  answer: first the free moves, then the menu moves (back to the parent page).
- The breadcrumb above the title jumps to any page above; the board replays the way there.
- Each page has its own URL (`#/profile/hobbies`), so it can be linked and reloaded.
- The whole target square of a menu move is clickable (as well as its arrow and name).
- **Chess interface** around the board, like Lichess / ChessBase: eval bar, Stockfish's line
  (evaluation, depth, best moves), the notation (page names as comments; click a move to go
  back to it; ⏮ home, ◀ back) and the next moves (the menu, with Stockfish's eval of each).
- **Layout**: on wide screens the left column and the footer stay in place and only the page
  scrolls. The left column never scrolls: the board scales to the window's height. On phones, once the board scrolls away it shrinks into a floating button (bottom
  right, showing the position); tapping it opens the board in a sheet.

## Quick reference

| I want to…                         | Edit                                             |
| ---------------------------------- | ------------------------------------------------ |
| Add, move or rename pages          | `tree.ts`, then `npm run verify-menu`            |
| Write a page with its own layout   | a component in `pages/`, registered in `pages/index.tsx`, then `page: 'key'` in `tree.ts` |
| Change texts, timings, arrow colors | `config.ts`                                    |
| Turn off or tune the analysis      | `config.ts` → `analysis`                         |
| Change the accent color            | `src/index.css` → `--accent` (and `colors` in `config.ts`) |
| Change the opening / entry move    | `tree.ts` → `entry.before`, `entry.move`         |
| Show the welcome screen every time | `config.ts` → `intro.remember: 'never'`          |
| Change board colors, piece set, engine speed | `../chess-gate/config.ts` → `board`, `pieceSet`, `engine` (shared with the gate) |
| Change the photo, name, social links | `src/components/ProfileCard.tsx`               |

## Writing pages

```ts
{
  id: 'hobbies',          // URL: #/profile/hobbies
  label: 'Hobbies',       // written at the arrow's tip (≤ 10 characters reads best)
  move: 'f4',             // the visitor's move that opens it (SAN or UCI)
  reply: 'exf4',          // the opponent's answer
  title: 'My hobbies',    // optional, defaults to label
  intro: 'First paragraph…',
  sections: [{ heading: 'Chess', paragraphs: ['…'], items: ['…'] }],
  children: [ /* sub-pages: moves from the position after the reply */ ],
}
```

- Moves must be legal from the parent page's position (after its reply).
- Two sub-pages of the same page cannot land on the same square.
- A page with sub-pages needs a `reply`.
- A broken page never breaks the site: it is left out (with its sub-pages) and logged
  in the browser console. `npm run verify-menu` lists the problems and prints the tree;
  CI runs it on every pull request.
- It also warns about names on side-by-side squares of the same rank, which may overlap.

## Structure

```
chess-menu/
├── tree.ts                ← the site map
├── config.ts              ← texts, timings, colors
├── ChessMenu.tsx          ← layout: profile + board + options | page + footer
├── chess-menu.css         ← styles (classes prefixed `cm-`; the board uses the gate's `cg-` styles)
├── types.ts
├── components/
│   ├── MenuIntro.tsx      ← welcome screen and the slide to the left column
│   ├── BoardPanel.tsx     ← the chess interface: eval bar + board, engine line, notation, next moves
│   ├── AnalysisViews.tsx  ← eval bar, engine line, notation, next-moves table
│   ├── MenuBoard.tsx      ← the gate's board + menu arrows and names
│   ├── MobileBoard.tsx    ← phones: floating button and sheet
│   └── PageView.tsx       ← breadcrumb, title, content
├── hooks/
│   ├── useChessMenu.ts    ← open page, move animations, free play vs Stockfish, Back, URL
│   └── useAnalysis.ts     ← Stockfish evaluation of the position and of each menu move
├── lib/
│   ├── arrows.ts          ← arrow geometry
│   └── tree.ts            ← tree.ts → pages with positions (checks every move)
└── pages/
    └── index.tsx          ← custom page components (home = the current site content)
```

## Search engines

Pages other than home live behind `#/…` URLs, which search engines treat as the home page.
Only the home content is indexed.
