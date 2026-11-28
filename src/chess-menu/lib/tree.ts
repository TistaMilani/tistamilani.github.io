/**
 * Turns the tree written in tree.ts into pages with positions, checking every move.
 * A broken page never breaks the site: it is left out (with its sub-pages) and reported.
 */
import { Chess } from 'chess.js'
import type { Square } from '../../chess-gate/types'
import type { MenuNode, MenuPageDef, MenuRootDef, MenuTree, Ply } from '../types'

const ID = /^[a-z0-9-]+$/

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

  let rootFen: string
  try {
    rootFen = new Chess(def.fen).fen()
  } catch {
    problems.push(`Home: invalid fen "${def.fen}", using the initial position`)
    rootFen = new Chess().fen()
  }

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
    fen: rootFen,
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
  return { root, byKey, problems }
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

/** Moves from home to `node` as PGN text: `1. e4 e5 2. f4 exf4`. */
export function pgnOf(node: MenuNode): string {
  const sans = lineage(node).flatMap((n) => [n.move?.san, n.reply?.san]).filter(Boolean) as string[]
  const start = new Chess(lineage(node)[0].fen)
  let moveNo = start.moveNumber()
  let white = start.turn() === 'w'
  const parts: string[] = []
  sans.forEach((san, i) => {
    if (white) parts.push(`${moveNo}. ${san}`)
    else parts.push(i === 0 ? `${moveNo}… ${san}` : san)
    if (!white) moveNo++
    white = !white
  })
  return parts.join(' ')
}
