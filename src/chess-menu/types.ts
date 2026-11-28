/** Types for the chess menu: the site as a tree of pages, explored by playing moves. */
import type { Square } from '../chess-gate/types'

/* ── As you write it (tree.ts) ──────────────────────────────── */

export interface PageSection {
  heading: string
  /** One string per paragraph. */
  paragraphs?: string[]
  /** Optional bullet list under the paragraphs. */
  items?: string[]
}

/** Content shared by the home page and every other page. */
interface PageContent {
  /** Page title. Defaults to `label`. */
  title?: string
  /** Custom page component, by key in `pages/index.tsx`. Overrides intro/sections. */
  page?: string
  /** First paragraph, shown under the title. */
  intro?: string
  sections?: PageSection[]
}

export interface MenuPageDef extends PageContent {
  /** Part of the URL: `#/profile/skills`. Lowercase letters, digits and dashes. */
  id: string
  /** Short text written on the square (keep it under ~10 characters). */
  label: string
  /** The visitor's move that opens this page, e.g. `'e4'` or `'Nf3'` (SAN or UCI). */
  move: string
  /** The opponent's answer, played right after. Leave it out only on a page with no sub-pages. */
  reply?: string
  /** Sub-pages, opened by the moves available after `reply`. */
  children?: MenuPageDef[]
}

export interface MenuRootDef extends Omit<PageContent, 'title'> {
  title: string
  /** Starting position. Omit for the normal initial position. */
  fen?: string
  /** The welcome screen: moves played by themselves, then the one move that enters the site. */
  entry: {
    /** Played automatically while the page loads, e.g. `'1. e4 e5 2. Nf3 Nc6'`. */
    before?: string
    /** The visitor's move that enters the site. */
    move: string
    reply?: string
    /** Written on the entry square. */
    label: string
  }
  children: MenuPageDef[]
}

/* ── As the app uses it (after lib/tree.ts) ─────────────────── */

export interface Ply {
  from: Square
  to: Square
  san: string
  fenBefore: string
  fenAfter: string
}

export interface MenuNode {
  /** Ids from the root, e.g. `['profile', 'skills']`. Empty for the home page. */
  path: string[]
  /** `path` joined with `/`, unique in the tree. */
  key: string
  /** URL of the page: `#/profile/skills` (`#/` for home). */
  href: string
  id: string
  label: string
  title: string
  page?: string
  intro?: string
  sections: PageSection[]
  /** Moves that lead here from the parent page (on home: the entry move and its answer). */
  move?: Ply
  reply?: Ply
  /** Position on the board while this page is open. */
  fen: string
  parent: MenuNode | null
  children: MenuNode[]
}

export interface MenuTree {
  root: MenuNode
  /** Moves played by themselves on the welcome screen, before the entry move. */
  preamble: Ply[]
  /** Label of the entry square on the welcome screen. */
  entryLabel: string
  /** Every page by `key`. */
  byKey: Map<string, MenuNode>
  /** Problems found while building (the broken page and its sub-pages are left out). */
  problems: string[]
}
