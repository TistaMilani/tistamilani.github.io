/**
 * Turns the tree written in tree.ts into pages with positions, checking every move.
 * A broken page never breaks the site: it is left out (with its sub-pages) and reported.
 */
import { Chess } from 'chess.js'
import type { Square } from '../../chess-gate/types'
import type { MenuNode, MenuPageDef, MenuRootDef, MenuTree, Ply } from '../types'

const ID = /^[a-z0-9-]+$/

/** `'1. e4 e5 2. Nf3'` → `['e4', 'e5', 'Nf3']` (move numbers, results and annotations dropped). */
function splitMoves(text: string): string[] {
  return text
    .split(/\s+/)
    .map((t) => t.replace(/^\d+\.+/, '').replace(/[!?]+$/, ''))
    .filter((t) => t && !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(t))
}

function play(fen: string, move: string): Ply | null {
  const chess = new Chess(fen)
  try {
    const m = chess.move(move)
    return { from: m.from as Square, to: m.to as Square, san: m.san, fenBefore: fen, fenAfter: chess.fen() }
  } catch {
    return null
  }
}

function hrefOf(path: string[]): string {
  return `#/${path.join('/')}`
}

export function buildTree(def: MenuRootDef): MenuTree {
  const problems: string[] = []
  const byKey = new Map<string, MenuNode>()

  let startFen: string
  try {
    startFen = new Chess(def.fen).fen()
  } catch {
    problems.push(`Home: invalid fen "${def.fen}", using the initial position`)
    startFen = new Chess().fen()
  }

  const preamble: Ply[] = []
  let fen = startFen
  for (const san of splitMoves(def.entry.before ?? '')) {
    const p = play(fen, san)
    if (!p) {
      problems.push(`Home: move "${san}" of entry.before is not legal (the moves are played up to there)`)
      break
    }
    preamble.push(p)
    fen = p.fenAfter
  }

  const entryMove = play(fen, def.entry.move)
  const entryReply = entryMove && def.entry.reply ? play(entryMove.fenAfter, def.entry.reply) : undefined
  if (!entryMove) problems.push(`Home: entry move "${def.entry.move}" is not legal (the welcome screen is skipped)`)
  else if (def.entry.reply && !entryReply) problems.push(`Home: entry reply "${def.entry.reply}" is not legal after ${entryMove.san}`)

  const root: MenuNode = {
    path: [],
    key: '',
    href: hrefOf([]),
    id: '',
    label: def.title,
    title: def.title,
    page: def.page,
    intro: def.intro,
    sections: def.sections ?? [],
    move: entryMove ?? undefined,
    reply: entryReply ?? undefined,
    fen: entryReply?.fenAfter ?? entryMove?.fenAfter ?? fen,
    parent: null,
    children: [],
  }
  byKey.set(root.key, root)

  const addChildren = (parent: MenuNode, defs: MenuPageDef[] | undefined) => {
    const usedSquares = new Map<Square, string>()
    for (const child of defs ?? []) {
      const where = [...parent.path, child.id || '?'].join(' › ')
      const fail = (msg: string) => problems.push(`${where}: ${msg} (page left out)`)

      if (!ID.test(child.id)) {
        fail(`id "${child.id}" must use only a-z, 0-9 and "-"`)
        continue
      }
      if (parent.children.some((c) => c.id === child.id)) {
        fail(`id "${child.id}" is used twice under the same page`)
        continue
      }
      const move = play(parent.fen, child.move)
      if (!move) {
        fail(`move "${child.move}" is not legal here`)
        continue
      }
      const taken = usedSquares.get(move.to)
      if (taken) {
        fail(`its move goes to ${move.to}, already used by "${taken}"`)
        continue
      }
      let reply: Ply | undefined
      if (child.reply) {
        const r = play(move.fenAfter, child.reply)
        if (!r) {
          fail(`reply "${child.reply}" is not legal after ${move.san}`)
          continue
        }
        reply = r
      } else if (child.children?.length) {
        fail('a page with sub-pages needs a `reply`')
        continue
      }

      usedSquares.set(move.to, child.label)
      const path = [...parent.path, child.id]
      const node: MenuNode = {
        path,
        key: path.join('/'),
        href: hrefOf(path),
        id: child.id,
        label: child.label,
        title: child.title ?? child.label,
        page: child.page,
        intro: child.intro,
        sections: child.sections ?? [],
        move,
        reply,
        fen: reply?.fenAfter ?? move.fenAfter,
        parent,
        children: [],
      }
      parent.children.push(node)
      byKey.set(node.key, node)
      addChildren(node, child.children)
    }
  }

  addChildren(root, def.children)
  return { root, preamble, entryLabel: def.entry.label, byKey, problems }
}

/** Pages from the root down to `node`, both included. */
export function lineage(node: MenuNode): MenuNode[] {
  const out: MenuNode[] = []
  for (let n: MenuNode | null = node; n; n = n.parent) out.unshift(n)
  return out
}

/** The page addressed by a URL hash like `#/profile/skills` (unknown → null). */
export function nodeFromHash(tree: MenuTree, hash: string): MenuNode | null {
  const key = hash.replace(/^#\/?/, '').replace(/\/+$/, '')
  return tree.byKey.get(decodeURIComponent(key)) ?? null
}

/** Moves that lead to `node`, from the very first one (the welcome screen's). */
export function pliesTo(node: MenuNode, preamble: Ply[] = []): Ply[] {
  return [...preamble, ...lineage(node).flatMap((n) => [n.move, n.reply]).filter((p): p is Ply => !!p)]
}

/** Moves as PGN text: `1. e4 e5 2. Nf3 Nc6`. */
export function pgnOf(plies: Ply[]): string {
  if (!plies.length) return ''
  const start = new Chess(plies[0].fenBefore)
  let moveNo = start.moveNumber()
  let white = start.turn() === 'w'
  const parts: string[] = []
  plies.forEach((p, i) => {
    if (white) parts.push(`${moveNo}. ${p.san}`)
    else parts.push(i === 0 ? `${moveNo}… ${p.san}` : p.san)
    if (!white) moveNo++
    white = !white
  })
  return parts.join(' ')
}
