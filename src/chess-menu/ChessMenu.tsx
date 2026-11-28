/**
 * The site as a chess menu.
 *
 * Wide screens: the window is split in two fixed columns: profile and board on the
 * left, the open page on the right (the only part that scrolls), the footer always
 * visible at the bottom across the whole width.
 * Phones: one column; once the board scrolls away it becomes a floating button
 * that opens it in a sheet (components/MobileBoard.tsx).
 *
 * Visitors first see the welcome screen (board in the middle, the opening plays
 * by itself, one move to enter). Then the menu moves are grey arrows: playing one
 * opens its page, the opponent answers and the sub-pages' arrows appear. Any other
 * move starts a free game against Stockfish. Back takes moves back.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import '../chess-gate/chess-gate.css'
import './chess-menu.css'
import type { Square } from '../chess-gate/types'
import { chessMenuConfig as config } from './config'
import { menuTree } from './tree'
import { buildTree, lineage } from './lib/tree'
import { useChessMenu } from './hooks/useChessMenu'
import { useAnalysis } from './hooks/useAnalysis'
import type { NotationEntry } from './components/AnalysisViews'
import type { BoardTarget } from './components/MenuBoard'
import BoardPanel from './components/BoardPanel'
import MenuIntro from './components/MenuIntro'
import MobileBoard from './components/MobileBoard'
import PageView from './components/PageView'
import type { MenuNode, Ply } from './types'

interface ChessMenuProps {
  /** Shown above the board (photo, name…). */
  header: ReactNode
  /** Shown under everything, across the whole width. */
  footer?: ReactNode
}

const tree = buildTree(menuTree)
tree.problems.forEach((p) => console.warn(`[chess-menu] ${p}`))

const SEEN_KEY = 'chess-menu:entered'
const WIDE = '(min-width: 768px)'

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
  const [intro, setIntro] = useState(shouldShowIntro)
  const { current, view, moving, thinking, extra, result, open, play, back, takeBackTo, completeEntry } = useChessMenu(tree, intro)
  const [hovered, setHovered] = useState<Square | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const mainRef = useRef<HTMLElement>(null)
  const boardAnchor = useRef<HTMLDivElement>(null)
  const firstRender = useRef(true)
  /** A page was chosen in the phone sheet: close it once the moves are played. */
  const closeSheetAfterMove = useRef(false)

  const freePlay = extra.length > 0
  const menuActive = !moving && !thinking && !freePlay

  const makeTargets = useCallback(
    (onOpen: (node: MenuNode) => void): BoardTarget[] =>
      menuActive
        ? current.children.map((child) => ({
            square: child.move!.to,
            from: child.move!.from,
            label: child.label,
            description: `${child.label}, ${child.move!.san}`,
            onSelect: () => onOpen(child),
          }))
        : [],
    [current, menuActive],
  )

  const openFromSheet = useCallback(
    (node: MenuNode) => {
      closeSheetAfterMove.current = true
      open(node)
    },
    [open],
  )
  const playFromSheet = useCallback(
    (from: Square, to: Square, viaDrag: boolean) => {
      if (!freePlay && current.children.some((c) => c.move!.from === from && c.move!.to === to)) closeSheetAfterMove.current = true
      return play(from, to, viaDrag)
    },
    [current, freePlay, play],
  )

  const targets = useMemo(() => makeTargets(open), [makeTargets, open])
  const sheetTargets = useMemo(() => makeTargets(openFromSheet), [makeTargets, openFromSheet])

  useEffect(() => setHovered(null), [current, menuActive])

  const finishIntro = useCallback(() => {
    try {
      store()?.setItem(SEEN_KEY, '1')
    } catch {
      /* private mode: show it again next time */
    }
    setIntro(false)
    completeEntry()
  }, [completeEntry])

  // New page: show it from the top. Wide screens scroll the right column; phones the window (only after the sheet).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    if (window.matchMedia(WIDE).matches) mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }, [current])

  useEffect(() => {
    if (!closeSheetAfterMove.current || moving) return
    closeSheetAfterMove.current = false
    setSheetOpen(false)
    mainRef.current?.scrollIntoView({ block: 'start' })
  }, [moving, current])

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

  // Stockfish looks at the position whenever the board is still.
  const candidates = useMemo(() => targets.map((tg) => `${tg.from}${tg.square}`), [targets])
  const analysis = useAnalysis(view.fen, canMove, candidates)

  const notation = useMemo<NotationEntry[]>(() => {
    const list: NotationEntry[] = []
    const push = (p: Ply, extraFields: Partial<NotationEntry>) => {
      const [, turn, , , , number] = p.fenBefore.split(' ')
      list.push({ key: `${list.length}-${p.san}`, san: p.san, number: Number(number), white: turn === 'w', ...extraFields })
    }
    tree.preamble.forEach((p) => push(p, {}))
    for (const n of lineage(current)) {
      const jump = n === current && extra.length === 0 ? undefined : () => open(n)
      if (n.move) push(n.move, { onClick: jump, comment: n.reply ? undefined : n.label })
      if (n.reply) push(n.reply, { onClick: jump, comment: n.label })
    }
    extra.forEach((p, i) => push(p, { onClick: i + 1 === extra.length ? undefined : () => takeBackTo(i + 1) }))
    if (list.length) list[list.length - 1].current = true
    return list
  }, [current, extra, open, takeBackTo])

  let engineMessage: string | undefined
  if (result) engineMessage = t[result]
  else if (thinking) engineMessage = t.thinking
  else if (moving) engineMessage = t.moving

  const panel = {
    view,
    options: current.children,
    hovered,
    onHover: setHovered,
    movableColor: canMove ? visitor : null,
    onBack: back,
    onHome: () => open(tree.root),
    canGoBack: !!current.parent || freePlay,
    notation,
    analysis,
    engineMessage,
    status,
  } as const

  return (
    <>
      <div inert={intro} aria-hidden={intro || undefined} className="flex min-h-dvh flex-col md:h-dvh">
        <div className="mx-auto w-full max-w-6xl flex-1 px-4 md:grid md:min-h-0 md:grid-cols-[300px_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)] md:gap-8 lg:grid-cols-[384px_minmax(0,1fr)] lg:gap-12">
          <aside className="cm-sidebar py-6">
            {header}
            <div ref={boardAnchor} className="cm-sidebar-board mt-4">
              <BoardPanel {...panel} targets={targets} onMove={play} onOpen={open} flightTarget />
            </div>
          </aside>

          <main ref={mainRef} className="cm-scroll min-w-0 scroll-mt-4 pt-6 pb-24 md:pt-10 md:pb-6 md:pr-2">
            <PageView node={current} onOpen={open} disabled={moving || thinking} />
          </main>
        </div>

        {footer}
      </div>

      {!intro && (
        <MobileBoard fen={view.fen} anchor={boardAnchor} open={sheetOpen} onOpenChange={setSheetOpen} label={t.menu}>
          <BoardPanel {...panel} targets={sheetTargets} onMove={playFromSheet} onOpen={openFromSheet} />
        </MobileBoard>
      )}

      {intro && tree.root.move && (
        <MenuIntro
          preamble={tree.preamble}
          move={tree.root.move}
          label={tree.entryLabel}
          onDone={finishIntro}
        />
      )}
    </>
  )
}
