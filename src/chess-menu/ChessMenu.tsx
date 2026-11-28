/**
 * The site as a chess menu: profile and board on the left, the open page on the right.
 * Clicking a lit square plays that move and opens its page; the opponent answers
 * and the board lights up the sub-pages. Back takes both moves back.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import '../chess-gate/chess-gate.css'
import './chess-menu.css'
import { chessGateConfig } from '../chess-gate/config'
import type { Square } from '../chess-gate/types'
import { chessMenuConfig as config } from './config'
import { menuTree } from './tree'
import { buildTree, pgnOf } from './lib/tree'
import { useChessMenu } from './hooks/useChessMenu'
import MenuBoard from './components/MenuBoard'
import type { BoardTarget } from './components/MenuBoard'
import PageView from './components/PageView'

interface ChessMenuProps {
  /** Shown above the board (photo, name…). */
  header: ReactNode
  /** Shown under the page (footer). */
  footer?: ReactNode
}

const tree = buildTree(menuTree)
tree.problems.forEach((p) => console.warn(`[chess-menu] ${p}`))

export default function ChessMenu({ header, footer }: ChessMenuProps) {
  const { current, view, moving, open, back } = useChessMenu(tree)
  const [hovered, setHovered] = useState<Square | null>(null)
  const mainRef = useRef<HTMLElement>(null)
  const firstRender = useRef(true)

  const targets = useMemo<BoardTarget[]>(
    () =>
      moving
        ? []
        : current.children.map((child) => ({
            square: child.move!.to,
            from: child.move!.from,
            label: child.label,
            description: `${child.label}, ${child.move!.san}`,
            onSelect: () => open(child),
          })),
    [current, moving, open],
  )

  useEffect(() => setHovered(null), [current, moving])

  // Side by side: bring the top of the new page into view. Stacked (phones): leave the board where it is.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    const main = mainRef.current
    if (!main || !window.matchMedia('(min-width: 768px)').matches) return
    if (main.getBoundingClientRect().top < 0) main.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [current])

  // ← / Backspace = Back, unless typing somewhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
      if (e.key !== 'ArrowLeft' && e.key !== 'Backspace') return
      const el = e.target as HTMLElement | null
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return
      e.preventDefault()
      back()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [back])

  const status = moving ? config.text.moving : current.children.length ? config.text.pick : config.text.endOfLine
  const pgn = pgnOf(current)

  return (
    <div className="mx-auto w-full max-w-6xl px-4 md:grid md:grid-cols-[300px_minmax(0,1fr)] lg:grid-cols-[360px_minmax(0,1fr)] md:gap-8 lg:gap-12">
      <aside className="cm-sidebar py-6">
        {header}

        <div className="mt-5">
          <MenuBoard
            fen={view.fen}
            theme={chessGateConfig.board}
            pieceSet={chessGateConfig.pieceSet}
            lastMove={view.lastMove}
            targets={targets}
            hovered={hovered}
            onHover={setHovered}
          />
        </div>

        <div className="mt-3 flex items-center justify-between gap-3">
          <button
            type="button"
            className="cg-button disabled:opacity-40 disabled:cursor-not-allowed"
            onClick={back}
            disabled={!current.parent}
            title={`${config.text.back} (←)`}
          >
            ← {config.text.back}
          </button>
          <p className="cm-pgn text-xs opacity-70 text-right" aria-label="Moves played">
            {pgn}
          </p>
        </div>

        <p className="mt-3 text-xs opacity-70" aria-live="polite">
          {status}
        </p>

        {targets.length > 0 && (
          <ul className="mt-2 flex flex-wrap gap-2">
            {current.children.map((child) => (
              <li key={child.key}>
                <button
                  type="button"
                  className={`cm-chip ${hovered === child.move!.to ? 'cm-chip-hover' : ''}`}
                  onClick={() => open(child)}
                  onPointerEnter={() => setHovered(child.move!.to)}
                  onPointerLeave={() => setHovered(null)}
                  onFocus={() => setHovered(child.move!.to)}
                  onBlur={() => setHovered(null)}
                >
                  <span className="cm-chip-move">{child.move!.san}</span>
                  {child.label}
                </button>
              </li>
            ))}
          </ul>
        )}
      </aside>

      <main ref={mainRef} className="py-6 md:pt-10 min-w-0 flex flex-col md:min-h-screen">
        <div className="flex-1">
          <PageView node={current} onOpen={open} disabled={moving} />
        </div>
        {footer}
      </main>
    </div>
  )
}
