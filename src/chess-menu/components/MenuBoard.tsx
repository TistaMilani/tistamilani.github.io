/**
 * The menu board: the chess gate's board (click or drag pieces) with the menu
 * moves drawn as grey arrows, their page name in grey at the tip. Hovering an
 * arrow or its name lights both up; clicking either plays that move. Any other
 * legal move is passed to `onMove` as well (free play).
 */
import { useCallback, useMemo } from 'react'
import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import { Chess } from 'chess.js'
import Board from '../../chess-gate/components/Board'
import type { LastMove } from '../../chess-gate/hooks/usePuzzle'
import type { BoardTheme, Color, Square } from '../../chess-gate/types'
import { chessMenuConfig as config } from '../config'
import { ARROW_STROKE, arrowShape, squareOrigin } from '../lib/arrows'

export interface BoardTarget {
  /** Square where the move lands (where the name is written). */
  square: Square
  /** Square of the piece that moves. */
  from: Square
  label: string
  /** Read by screen readers, e.g. "Skills, Nc3". */
  description: string
  onSelect: () => void
}

interface MenuBoardProps {
  fen: string
  theme: BoardTheme
  pieceSet: string
  lastMove: LastMove | null
  targets: BoardTarget[]
  /** Target under the pointer or keyboard focus, shared with the list under the board. */
  hovered: Square | null
  onHover: (square: Square | null) => void
  /** Color the visitor may move freely, or null. */
  movableColor: Color | null
  onMove?: (from: Square, to: Square, viaDrag: boolean) => boolean
  /** Limit which moves are allowed (e.g. only the entry move). Defaults to every legal move. */
  allowedTargets?: (from: Square) => Square[]
}

const { colors } = config

export default function MenuBoard({
  fen,
  theme,
  pieceSet,
  lastMove,
  targets,
  hovered,
  onHover,
  movableColor,
  onMove,
  allowedTargets,
}: MenuBoardProps) {
  const chess = useMemo(() => new Chess(fen), [fen])
  const hoveredTarget = targets.find((t) => t.square === hovered)

  const legalTargets = useCallback(
    (from: Square): Square[] =>
      allowedTargets ? allowedTargets(from) : chess.moves({ square: from, verbose: true }).map((m) => m.to as Square),
    [chess, allowedTargets],
  )

  const checkSquare = useMemo<Square | null>(() => {
    if (!chess.inCheck()) return null
    for (const row of chess.board()) {
      for (const cell of row) if (cell?.type === 'k' && cell.color === chess.turn()) return cell.square as Square
    }
    return null
  }, [chess])

  const renderSquare = useCallback(
    (sq: Square): ReactNode =>
      hoveredTarget && (sq === hoveredTarget.square || sq === hoveredTarget.from) ? (
        <div className="cg-layer" style={{ background: colors.squareHover }} />
      ) : null,
    [hoveredTarget],
  )

  // The hovered arrow is drawn last, on top of the others.
  const ordered = [...targets].sort((a, b) => Number(a.square === hovered) - Number(b.square === hovered))

  const overlay =
    targets.length > 0 ? (
      <div className="cm-arrows" key={fen}>
        <svg viewBox="0 0 800 800" className="cm-arrow-svg" aria-hidden>
          {ordered.map((t) => {
            const { line, head } = arrowShape(t.from, t.square)
            const lit = t.square === hovered
            const color = lit ? colors.arrowHover : colors.arrow
            const events = {
              onPointerDown: (e: ReactPointerEvent) => e.stopPropagation(),
              onClick: t.onSelect,
              onPointerEnter: () => onHover(t.square),
              onPointerLeave: () => onHover(null),
            }
            return (
              <g key={t.square} className="cm-arrow" {...events}>
                <path d={line} fill="none" stroke={color} strokeWidth={ARROW_STROKE} strokeLinejoin="round" />
                <polygon points={head} fill={color} />
                {/* Wider invisible stroke: easier to point at. */}
                <path d={line} fill="none" stroke="transparent" strokeWidth={ARROW_STROKE * 3} className="cm-arrow-hit" />
              </g>
            )
          })}
        </svg>

        {targets.map((t) => {
          const o = squareOrigin(t.square)
          const hover = {
            onPointerEnter: () => onHover(t.square),
            onPointerLeave: () => onHover(null),
          }
          return (
            // The whole target square is clickable, not only the name and the arrow.
            <div
              key={t.square}
              className="cm-label-cell"
              style={{ left: `${o.x / 8}%`, top: `${o.y / 8}%` }}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={t.onSelect}
              {...hover}
            >
              <button
                type="button"
                className={`cm-label ${t.square === hovered ? 'cm-label-lit' : ''}`}
                style={
                  {
                    '--cm-label-bg': colors.label,
                    '--cm-label-text': colors.labelText,
                    '--cm-label-lit': colors.arrowHover,
                  } as CSSProperties
                }
                onClick={(e) => {
                  e.stopPropagation()
                  t.onSelect()
                }}
                onFocus={() => onHover(t.square)}
                onBlur={() => onHover(null)}
                aria-label={t.description}
              >
                {t.label}
              </button>
            </div>
          )
        })}
      </div>
    ) : null

  return (
    <Board
      fen={fen}
      orientation="w"
      theme={theme}
      pieceSet={pieceSet}
      movableColor={movableColor}
      legalTargets={legalTargets}
      onMove={onMove ?? (() => false)}
      lastMove={lastMove}
      checkSquare={checkSquare}
      renderSquare={renderSquare}
      overlay={overlay}
    />
  )
}
