/**
 * The site as a chess menu: profile and board on the left, the open page on the
 * right, the footer across the whole width.
 *
 * Visitors first see the welcome screen (board in the middle, one move to enter).
 * Then lit squares open pages: the move is played, the opponent answers and the
 * sub-pages light up. Any other move starts a free game against Stockfish.
 * Back takes moves back.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import '../chess-gate/chess-gate.css'
import './chess-menu.css'
import { chessGateConfig } from '../chess-gate/config'
import type { Square } from '../chess-gate/types'
import { chessMenuConfig as config } from './config'
import { menuTree } from './tree'
import { buildTree, pgnOf, pliesTo } from './lib/tree'
import { useChessMenu } from './hooks/useChessMenu'
import MenuBoard from './components/MenuBoard'
import type { BoardTarget } from './components/MenuBoard'
import MenuIntro from './components/MenuIntro'
import PageView from './components/PageView'

interface ChessMenuProps {
  /** Shown above the board (photo, name…). */
  header: ReactNode
  /** Shown under everything, across the whole width. */
  footer?: ReactNode
}

const tree = buildTree(menuTree)
tree.problems.forEach((p) => console.warn(`[chess-menu] ${p}`))

const SEEN_KEY = 'chess-menu:entered'

function store(): Storage | null {
  const mode = config.intro.remember
  if (mode === 'never') return null
  try {
    return mode === 'session' ? window.sessionStorage : window.localStorage
  } catch {
    return null
  }
}

/** Welcome screen only on the home page (not on links to inner pages), and not again once seen. */
function shouldShowIntro(): boolean {
  if (!tree.root.move) return false
  if (window.location.hash.replace(/^#\/?/, '') !== '') return false
  try {
    return store()?.getItem(SEEN_KEY) !== '1'
  } catch {
    return true
  }
}

export default function ChessMenu({ header, footer }: ChessMenuProps) {
  const { current, view, moving, thinking, extra, result, open, play, back } = useChessMenu(tree)
  const [hovered, setHovered] = useState<Square | null>(null)
  const [intro, setIntro] = useState(shouldShowIntro)
  const mainRef = useRef<HTMLElement>(null)
  const firstRender = useRef(true)

  const freePlay = extra.length > 0
  const menuActive = !moving && !thinking && !freePlay

  const targets = useMemo<BoardTarget[]>(
    () =>
      menuActive
        ? current.children.map((child) => ({
            square: child.move!.to,
            from: child.move!.from,
            label: child.label,
            description: `${child.label}, ${child.move!.san}`,
            onSelect: () => open(child),
          }))
        : [],
    [current, menuActive, open],
  )

  useEffect(() => setHovered(null), [current, menuActive])

  const finishIntro = useCallback(() => {
    try {
      store()?.setItem(SEEN_KEY, '1')
    } catch {
      /* private mode: show it again next time */
    }
    setIntro(false)
  }, [])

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

  // ← / Backspace = Back, unless typing somewhere or on the welcome screen.
  useEffect(() => {
    if (intro) return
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
  }, [back, intro])

  const t = config.text
  let status = current.children.length ? t.pick : t.endOfLine
  if (moving) status = t.moving
  else if (result) status = t[result]
  else if (thinking) status = t.thinking
  else if (freePlay) status = t.freePlay

  const visitor = view.fen.split(' ')[1] === 'b' ? 'b' : 'w'
  const canMove = !moving && !thinking && !result && !intro
  const pgn = pgnOf([...pliesTo(current), ...extra])

  return (
    <>
      <div inert={intro} aria-hidden={intro || undefined} className="flex min-h-screen flex-col">
        <div className="mx-auto w-full max-w-6xl flex-1 px-4 md:grid md:grid-cols-[300px_minmax(0,1fr)] md:gap-8 lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-12">
          <aside className="cm-sidebar py-6">
            {header}

            <div className="mt-5 cm-board-wrap" data-chess-menu="board">
              <MenuBoard
                fen={view.fen}
                theme={chessGateConfig.board}
                pieceSet={chessGateConfig.pieceSet}
                lastMove={view.lastMove}
                targets={targets}
                hovered={hovered}
                onHover={setHovered}
                movableColor={canMove ? visitor : null}
                onMove={play}
              />
            </div>

            <div className="mt-3 flex items-center justify-between gap-3">
              <button
                type="button"
                className="cg-button shrink-0 whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-40"
                onClick={back}
                disabled={!current.parent && !freePlay}
                title={`${t.back} (←)`}
              >
                ← {t.back}
              </button>
              <p className="cm-pgn text-right text-xs opacity-70" aria-label="Moves played">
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

          <main ref={mainRef} className="min-w-0 py-6 md:pt-10">
            <PageView node={current} onOpen={open} disabled={moving || thinking} />
          </main>
        </div>

        {footer}
      </div>

      {intro && tree.root.move && (
        <MenuIntro move={tree.root.move} reply={tree.root.reply} label={tree.entryLabel} onDone={finishIntro} />
      )}
    </>
  )
}
