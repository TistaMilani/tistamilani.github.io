/**
 * Navigation for the chess menu. The open page changes at once; the board then
 * replays the moves between the old and the new page:
 *  - going down: the visitor's move, a pause, the opponent's reply
 *  - going up (Back): both moves are taken back, last one first
 *  - anywhere else: up to the common page, then down
 *
 * The URL hash follows the open page (`#/profile/skills`), so pages can be
 * linked, reloaded and reached with the browser's back/forward buttons.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import type { LastMove } from '../../chess-gate/hooks/usePuzzle'
import { prefersReducedMotion } from '../../chess-gate/lib/reveal'
import type { Square } from '../../chess-gate/types'
import { chessMenuConfig as config } from '../config'
import { lineage, nodeFromHash } from '../lib/tree'
import type { MenuNode, MenuTree, Ply } from '../types'

interface Step {
  fen: string
  from: Square
  to: Square
  /** Wait before this step, in ms. */
  delay: number
}

export interface BoardView {
  fen: string
  lastMove: LastMove | null
}

interface HistoryState {
  chessMenu: string
  prev: string
}

const forward = (p: Ply, delay: number): Step => ({ fen: p.fenAfter, from: p.from, to: p.to, delay })
const backward = (p: Ply, delay: number): Step => ({ fen: p.fenBefore, from: p.to, to: p.from, delay })

/** Moves to replay on the board to go from page `a` to page `b`. */
function planSteps(a: MenuNode, b: MenuNode): Step[] {
  const { opponentDelayMs, undoStepMs, levelGapMs } = config.timing
  const down = lineage(b)
  const common = lineage(a).filter((n) => down.includes(n)).pop()!
  const steps: Step[] = []
  const gap = (ms: number) => (steps.length === 0 ? 0 : ms)

  for (let n: MenuNode = a; n !== common; n = n.parent!) {
    if (n.reply) steps.push(backward(n.reply, gap(undoStepMs)))
    steps.push(backward(n.move!, gap(undoStepMs)))
  }
  for (const n of down.slice(down.indexOf(common) + 1)) {
    steps.push(forward(n.move!, gap(levelGapMs)))
    if (n.reply) steps.push(forward(n.reply, opponentDelayMs))
  }
  return steps
}

/** Position and highlighted last move shown when `node` is open and nothing moves. */
function restingView(node: MenuNode, id: number): BoardView {
  const last = node.reply ?? node.move
  return { fen: node.fen, lastMove: last ? { from: last.from, to: last.to, id, animate: false } : null }
}

function urlOf(node: MenuNode): string {
  return node.path.length ? node.href : window.location.pathname + window.location.search
}

export function useChessMenu(tree: MenuTree) {
  const initial = () => nodeFromHash(tree, window.location.hash) ?? tree.root
  const [current, setCurrent] = useState<MenuNode>(initial)
  const [view, setView] = useState<BoardView>(() => restingView(current, 0))
  const [moving, setMoving] = useState(false)

  const currentRef = useRef(current)
  const moveId = useRef(0)
  const timers = useRef<number[]>([])
  const homeTitle = useRef(document.title)

  const clearTimers = () => {
    timers.current.forEach(window.clearTimeout)
    timers.current = []
  }

  const go = useCallback((target: MenuNode, history: 'push' | 'none') => {
    const from = currentRef.current
    if (target === from) return
    clearTimers()
    currentRef.current = target
    setCurrent(target)

    if (history === 'push') {
      const state: HistoryState = { chessMenu: target.key, prev: from.key }
      window.history.pushState(state, '', urlOf(target))
    }

    const steps = planSteps(from, target)
    if (prefersReducedMotion() || steps.length === 0) {
      setView(restingView(target, ++moveId.current))
      setMoving(false)
      return
    }

    setMoving(true)
    let t = 0
    for (const step of steps) {
      t += step.delay
      timers.current.push(
        window.setTimeout(() => {
          setView({ fen: step.fen, lastMove: { from: step.from, to: step.to, id: ++moveId.current, animate: true } })
        }, t),
      )
    }
    timers.current.push(
      window.setTimeout(() => {
        setView(restingView(target, ++moveId.current))
        setMoving(false)
      }, t + config.timing.slideMs),
    )
  }, [])

  /** Open a page: a sub-page plays its move and the reply; any other page replays the way there. */
  const open = useCallback((node: MenuNode) => go(node, 'push'), [go])

  /** Take back the last two moves: back to the parent page. */
  const back = useCallback(() => {
    const node = currentRef.current
    if (!node.parent) return
    const state = window.history.state as HistoryState | null
    // Came here from the parent inside the site: let the browser go back, so its history stays tidy.
    if (state?.chessMenu === node.key && state.prev === node.parent.key) window.history.back()
    else go(node.parent, 'push')
  }, [go])

  // Browser back/forward and hand-edited URLs.
  useEffect(() => {
    const sync = () => go(nodeFromHash(tree, window.location.hash) ?? tree.root, 'none')
    window.addEventListener('popstate', sync)
    window.addEventListener('hashchange', sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener('hashchange', sync)
    }
  }, [go, tree])

  useEffect(() => clearTimers, [])

  useEffect(() => {
    document.title = current.parent ? `${current.title} | ${config.siteName}` : homeTitle.current
  }, [current])

  return { current, view, moving, open, back }
}
