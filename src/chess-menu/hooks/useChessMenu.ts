/**
 * Navigation and play for the chess menu.
 *
 * Pages: the open page changes at once; the board then replays the moves between
 * the old and the new page (down: the visitor's move, a pause, the reply; up: both
 * moves taken back; elsewhere: up to the common page, then down).
 *
 * Free play: any move that is not a menu move starts a game against Stockfish from
 * that position. The page stays open; Back takes moves back two at a time, and the
 * menu comes back once the board is on the page's position again. Opening any page
 * first takes the free moves back.
 *
 * The URL hash follows the open page (`#/profile/skills`), so pages can be linked,
 * reloaded and reached with the browser's back/forward buttons.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import type { LastMove } from '../../chess-gate/hooks/usePuzzle'
import { engineMove, warmUpEngine } from '../../chess-gate/lib/engine'
import { prefersReducedMotion } from '../../chess-gate/lib/reveal'
import type { Square } from '../../chess-gate/types'
import { chessGateConfig } from '../../chess-gate/config'
import { chessMenuConfig as config } from '../config'
import { lineage, nodeFromHash } from '../lib/tree'
import type { MenuNode, MenuTree, Ply } from '../types'

interface Step {
  fen: string
  from: Square
  to: Square
  /** Wait before this step, in ms. */
  delay: number
  animate: boolean
}

export interface BoardView {
  fen: string
  lastMove: LastMove | null
}

export type GameResult = 'win' | 'loss' | 'draw' | null

interface HistoryState {
  chessMenu: string
  prev: string
}

const forward = (p: Ply, delay: number, animate = true): Step => ({ fen: p.fenAfter, from: p.from, to: p.to, delay, animate })
const backward = (p: Ply, delay: number): Step => ({ fen: p.fenBefore, from: p.to, to: p.from, delay, animate: true })
const sleep = (ms: number) => new Promise((r) => window.setTimeout(r, ms))

/** Moves to replay on the board to go from page `a` to page `b`. */
function planSteps(a: MenuNode, b: MenuNode, gapFirst: boolean, animateFirst: boolean): Step[] {
  const { opponentDelayMs, undoStepMs, levelGapMs } = config.timing
  const down = lineage(b)
  const common = lineage(a).filter((n) => down.includes(n)).pop()!
  const steps: Step[] = []
  const gap = (ms: number) => (steps.length === 0 && !gapFirst ? 0 : ms)

  for (let n: MenuNode = a; n !== common; n = n.parent!) {
    if (n.reply) steps.push(backward(n.reply, gap(undoStepMs)))
    steps.push(backward(n.move!, gap(undoStepMs)))
  }
  for (const n of down.slice(down.indexOf(common) + 1)) {
    steps.push(forward(n.move!, gap(levelGapMs), steps.length > 0 || animateFirst))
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

/** Plays from → to on `fen` (pawns promote to a queen). Null if illegal. */
function playMove(fen: string, from: Square, to: Square): Ply | null {
  const chess = new Chess(fen)
  const piece = chess.get(from)
  const promotion = piece?.type === 'p' && (to[1] === '8' || to[1] === '1') ? 'q' : undefined
  try {
    const m = chess.move({ from, to, promotion })
    return { from: m.from as Square, to: m.to as Square, san: m.san, fenBefore: fen, fenAfter: chess.fen() }
  } catch {
    return null
  }
}

function resultOf(fen: string, visitor: 'w' | 'b'): GameResult {
  const chess = new Chess(fen)
  if (chess.isCheckmate()) return chess.turn() === visitor ? 'loss' : 'win'
  if (chess.isGameOver()) return 'draw'
  return null
}

/**
 * @param entryPending The welcome screen is up: the board waits after the entry move,
 *   and `completeEntry()` plays Black's answer once the board has landed.
 */
export function useChessMenu(tree: MenuTree, entryPending = false) {
  const initial = () => nodeFromHash(tree, window.location.hash) ?? tree.root
  const [current, setCurrent] = useState<MenuNode>(initial)
  const waitingEntry = entryPending && current === tree.root && !!tree.root.move
  const [view, setView] = useState<BoardView>(() => {
    const m = tree.root.move
    return waitingEntry && m ? { fen: m.fenAfter, lastMove: { from: m.from, to: m.to, id: 0, animate: false } } : restingView(current, 0)
  })
  const [moving, setMoving] = useState(waitingEntry)
  const [thinking, setThinking] = useState(false)
  /** Moves played outside the menu, after the open page's position. */
  const [extra, setExtra] = useState<Ply[]>([])
  const [result, setResult] = useState<GameResult>(null)

  const currentRef = useRef(current)
  const extraRef = useRef<Ply[]>([])
  const busyRef = useRef(waitingEntry)
  const moveId = useRef(0)
  const timers = useRef<number[]>([])
  /** Bumped to ignore an engine answer that arrives after the position changed. */
  const engineToken = useRef(0)
  const homeTitle = useRef(document.title)

  const clearTimers = () => {
    timers.current.forEach(window.clearTimeout)
    timers.current = []
  }

  const updateExtra = useCallback((plies: Ply[]) => {
    extraRef.current = plies
    setExtra(plies)
  }, [])

  const show = useCallback(
    (fen: string, from: Square, to: Square, animate: boolean) =>
      setView({ fen, lastMove: { from, to, id: ++moveId.current, animate } }),
    [],
  )

  /** Plays the steps one after the other, then rests with `end`. */
  const run = useCallback(
    (steps: Step[], end: () => void) => {
      const finish = () => {
        end()
        busyRef.current = false
        setMoving(false)
      }
      if (prefersReducedMotion() || steps.length === 0) return finish()
      busyRef.current = true
      setMoving(true)
      let t = 0
      for (const step of steps) {
        t += step.delay
        timers.current.push(window.setTimeout(() => show(step.fen, step.from, step.to, step.animate), t))
      }
      timers.current.push(window.setTimeout(finish, t + config.timing.slideMs))
    },
    [show],
  )

  /** Ends a free game: forgets the engine, returns the steps that take the free moves back. */
  const stopFreePlay = useCallback((): Step[] => {
    engineToken.current++
    setThinking(false)
    setResult(null)
    const undo = [...extraRef.current].reverse().map((p, i) => backward(p, i === 0 ? 0 : config.timing.undoStepMs))
    updateExtra([])
    return undo
  }, [updateExtra])

  const go = useCallback(
    (target: MenuNode, history: 'push' | 'none', animateFirst = true) => {
      const from = currentRef.current
      if (target === from && extraRef.current.length === 0) return
      clearTimers()
      const undo = stopFreePlay()
      currentRef.current = target
      setCurrent(target)

      if (history === 'push' && target !== from) {
        const state: HistoryState = { chessMenu: target.key, prev: from.key }
        window.history.pushState(state, '', urlOf(target))
      }

      const steps = [...undo, ...planSteps(from, target, undo.length > 0, animateFirst)]
      run(steps, () => setView(restingView(target, ++moveId.current)))
    },
    [run, stopFreePlay],
  )

  /** Open a page: a sub-page plays its move and the reply; any other page replays the way there. */
  const open = useCallback((node: MenuNode) => go(node, 'push'), [go])

  /**
   * A move made on the board (click or drag). A menu move opens its page;
   * anything else is a free move, answered by Stockfish. Returns false if refused.
   */
  const play = useCallback(
    (from: Square, to: Square, viaDrag: boolean): boolean => {
      if (busyRef.current) return false
      const node = currentRef.current
      const before = extraRef.current

      if (before.length === 0) {
        const child = node.children.find((c) => c.move!.from === from && c.move!.to === to)
        if (child) {
          go(child, 'push', !viaDrag)
          return true
        }
      }

      const fen = before.length ? before[before.length - 1].fenAfter : node.fen
      const visitor = new Chess(fen).turn()
      const mine = playMove(fen, from, to)
      if (!mine) return false

      const { path, movetimeMs } = chessGateConfig.engine
      warmUpEngine(path)
      updateExtra([...before, mine])
      show(mine.fenAfter, mine.from, mine.to, !viaDrag)
      const over = resultOf(mine.fenAfter, visitor)
      if (over) {
        setResult(over)
        return true
      }

      const token = ++engineToken.current
      busyRef.current = true
      setThinking(true)
      Promise.all([engineMove(mine.fenAfter, path, movetimeMs), sleep(config.timing.opponentDelayMs)])
        .then(([uci]) => {
          if (token !== engineToken.current) return
          const reply = playMove(mine.fenAfter, uci.slice(0, 2) as Square, uci.slice(2, 4) as Square)
          if (!reply) return
          updateExtra([...extraRef.current, reply])
          show(reply.fenAfter, reply.from, reply.to, true)
          setResult(resultOf(reply.fenAfter, visitor))
        })
        .finally(() => {
          if (token !== engineToken.current) return
          busyRef.current = false
          setThinking(false)
        })
      return true
    },
    [go, show, updateExtra],
  )

  /** Takes free moves back until `keep` of them remain. */
  const takeBackTo = useCallback(
    (keep: number) => {
      const node = currentRef.current
      const plies = extraRef.current
      if (keep < 0 || keep >= plies.length) return
      clearTimers()
      engineToken.current++
      setThinking(false)
      setResult(null)
      const kept = plies.slice(0, keep)
      const undo = plies
        .slice(keep)
        .reverse()
        .map((p, i) => backward(p, i === 0 ? 0 : config.timing.undoStepMs))
      updateExtra(kept)
      const last = kept[kept.length - 1]
      run(undo, () =>
        setView(
          last
            ? { fen: last.fenAfter, lastMove: { from: last.from, to: last.to, id: ++moveId.current, animate: false } }
            : restingView(node, ++moveId.current),
        ),
      )
    },
    [run, updateExtra],
  )

  /** Back: take back the last free moves (yours and Stockfish's), or return to the parent page. */
  const back = useCallback(() => {
    const node = currentRef.current
    const plies = extraRef.current
    if (plies.length) {
      // Your move and the engine's answer; just your move if the engine had not answered yet.
      takeBackTo(plies.length - (plies.length % 2 === 0 ? 2 : 1))
      return
    }
    if (!node.parent) return
    const state = window.history.state as HistoryState | null
    // Came here from the parent inside the site: let the browser go back, so its history stays tidy.
    if (state?.chessMenu === node.key && state.prev === node.parent.key) window.history.back()
    else go(node.parent, 'push')
  }, [go, takeBackTo])

  /** After the welcome screen: Black answers the entry move on this board. */
  const completeEntry = useCallback(() => {
    const root = tree.root
    if (currentRef.current !== root || !root.move) return
    run(root.reply ? [forward(root.reply, config.timing.opponentDelayMs)] : [], () => setView(restingView(root, ++moveId.current)))
  }, [run, tree])

  // Browser back/forward and hand-edited URLs.
  useEffect(() => {
    const sync = () => {
      const target = nodeFromHash(tree, window.location.hash) ?? tree.root
      if (target !== currentRef.current) go(target, 'none')
    }
    window.addEventListener('popstate', sync)
    window.addEventListener('hashchange', sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener('hashchange', sync)
    }
  }, [go, tree])

  useEffect(
    () => () => {
      clearTimers()
      engineToken.current++
    },
    [],
  )

  useEffect(() => {
    document.title = current.parent ? `${current.title} | ${config.siteName}` : homeTitle.current
  }, [current])

  return { current, view, moving, thinking, extra, result, open, play, back, takeBackTo, completeEntry }
}
