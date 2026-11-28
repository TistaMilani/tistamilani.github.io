/**
 * Welcome screen: photo, name and the board in the middle of the page. The moves
 * of `entry.before` (tree.ts) play by themselves, then one move is allowed: the
 * entry move, drawn as an arrow. Once it is played and answered, the
 * photo, names and board slide onto their places in the left column while the
 * rest fades out (lib/reveal.ts of the chess gate).
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flyToTargets, prefersReducedMotion } from '../../chess-gate/lib/reveal'
import { chessGateConfig } from '../../chess-gate/config'
import type { LastMove } from '../../chess-gate/hooks/usePuzzle'
import type { Square } from '../../chess-gate/types'
import { chessMenuConfig as config } from '../config'
import { pgnOf } from '../lib/tree'
import type { Ply } from '../types'
import MenuBoard from './MenuBoard'

type Phase = 'auto' | 'waiting' | 'moving' | 'revealing'

interface MenuIntroProps {
  /** Moves that play by themselves first. */
  preamble: Ply[]
  move: Ply
  reply?: Ply
  label: string
  /** Called once the board has landed in the left column. */
  onDone: () => void
}

const FLIGHT = [
  { key: 'avatar', selector: '[data-chess-gate="avatar"]' },
  { key: 'fullname', selector: '[data-chess-menu="fullname"]', text: true },
  { key: 'username', selector: '[data-chess-menu="username"]', text: true },
  { key: 'board', selector: '[data-chess-menu="board"] .cg-board' },
]

export default function MenuIntro({ preamble, move, reply, label, onDone }: MenuIntroProps) {
  const [phase, setPhase] = useState<Phase>(preamble.length ? 'auto' : 'waiting')
  const [fen, setFen] = useState(preamble[0]?.fenBefore ?? move.fenBefore)
  const [lastMove, setLastMove] = useState<LastMove | null>(null)
  const [hovered, setHovered] = useState<Square | null>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const timers = useRef<number[]>([])

  useEffect(() => () => timers.current.forEach(window.clearTimeout), [])

  // The opening moves play by themselves (all at once with reduced motion).
  useEffect(() => {
    if (!preamble.length) return
    if (prefersReducedMotion()) {
      const last = preamble[preamble.length - 1]
      setFen(last.fenAfter)
      setLastMove({ from: last.from, to: last.to, id: 0, animate: false })
      setPhase('waiting')
      return
    }
    const { autoStartMs, autoMoveMs } = config.intro
    const ids = preamble.map((p, i) =>
      window.setTimeout(() => {
        setFen(p.fenAfter)
        setLastMove({ from: p.from, to: p.to, id: -preamble.length + i, animate: true })
      }, autoStartMs + i * autoMoveMs),
    )
    ids.push(window.setTimeout(() => setPhase('waiting'), autoStartMs + (preamble.length - 1) * autoMoveMs + config.timing.slideMs + 150))
    return () => ids.forEach(window.clearTimeout)
  }, [preamble])

  // No scrolling the site behind the welcome screen; released when the slide starts,
  // so the left column is measured in its final place.
  useLayoutEffect(() => {
    if (phase === 'revealing') return
    const html = document.documentElement
    const previous = html.style.overflow
    html.style.overflow = 'hidden'
    return () => {
      html.style.overflow = previous
    }
  }, [phase])

  useLayoutEffect(() => {
    if (phase !== 'revealing' || !overlayRef.current) return
    const restore = flyToTargets(overlayRef.current, FLIGHT, config.intro.revealMs)
    const timer = window.setTimeout(onDone, prefersReducedMotion() ? 0 : config.intro.revealMs + 50)
    return () => {
      window.clearTimeout(timer)
      restore()
    }
  }, [phase, onDone])

  const enter = useCallback(
    (viaDrag: boolean) => {
      if (phase !== 'waiting') return false
      setPhase('moving')
      setHovered(null)
      const { opponentDelayMs, slideMs } = config.timing
      setFen(move.fenAfter)
      setLastMove({ from: move.from, to: move.to, id: 1, animate: !viaDrag })
      let t = slideMs
      if (reply) {
        t = opponentDelayMs
        timers.current.push(
          window.setTimeout(() => {
            setFen(reply.fenAfter)
            setLastMove({ from: reply.from, to: reply.to, id: 2, animate: true })
          }, t),
        )
        t += slideMs
      }
      timers.current.push(window.setTimeout(() => setPhase('revealing'), t + config.intro.pauseMs))
      return true
    },
    [phase, move, reply],
  )

  const allowedTargets = useCallback((from: Square) => (from === move.from ? [move.to] : []), [move])
  const onMove = useCallback((from: Square, to: Square, viaDrag: boolean) => from === move.from && to === move.to && enter(viaDrag), [move, enter])

  const waiting = phase === 'waiting'
  const targets = waiting
    ? [{ square: move.to, from: move.from, label, description: `${label}, ${move.san}`, onSelect: () => enter(false) }]
    : []

  return (
    <div ref={overlayRef} className={`cg-overlay ${phase === 'revealing' ? 'cg-revealing' : ''}`}>
      <div className="cg-backdrop cg-fade" />
      <div className="cg-content">
        <div className="flex w-full flex-col items-center gap-5">
          <header className="cg-enter flex items-center gap-4">
            <img data-cg-source="avatar" src="/propic.jpg" alt="" className="cm-intro-avatar" />
            <div className="min-w-0">
              <p data-cg-source="fullname" className="cm-intro-name">
                Francesco Rocchiccioli
              </p>
              <p data-cg-source="username" className="cm-intro-username">
                @TistaMilani
              </p>
            </div>
          </header>

          <div data-cg-source="board" className="cg-enter cm-intro-board">
            <MenuBoard
              fen={fen}
              theme={chessGateConfig.board}
              pieceSet={chessGateConfig.pieceSet}
              lastMove={lastMove}
              targets={targets}
              hovered={hovered}
              onHover={setHovered}
              movableColor={waiting ? 'w' : null}
              onMove={onMove}
              allowedTargets={allowedTargets}
            />
          </div>

          <p className="cg-fade cg-enter text-sm opacity-70" aria-live="polite">
            {config.text.enter.replace('{move}', pgnOf([move]))}
          </p>
        </div>
      </div>
    </div>
  )
}
