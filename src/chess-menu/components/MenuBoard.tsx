/**
 * The menu board: the chess gate's board (click or drag pieces) with some squares
 * lit up and labelled. Clicking a lit square plays its menu move; any other legal
 * move is passed to `onMove` as well (free play).
 */
import { useCallback, useMemo } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { Chess } from 'chess.js'
import Board from '../../chess-gate/components/Board'
import type { LastMove } from '../../chess-gate/hooks/usePuzzle'
import type { BoardTheme, Color, Square } from '../../chess-gate/types'
import { chessMenuConfig as config } from '../config'

export interface BoardTarget {
  /** Square to click: where the move lands. */
  square: Square
  /** Square of the piece that moves (lit up while the target is hovered). */
  from: Square
  label: string
  /** Read by screen readers, e.g. "Skills, Bb5". */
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

const targetStyle = {
  '--cm-target': config.colors.target,
  '--cm-target-fill': config.colors.targetFill,
  '--cm-target-hover': config.colors.targetHover,
} as CSSProperties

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
  const bySquare = useMemo(() => new Map(targets.map((t) => [t.square, t])), [targets])
  const hoveredFrom = hovered ? bySquare.get(hovered)?.from : undefined

  const chess = useMemo(() => new Chess(fen), [fen])
  const legalTargets = useCallback(
    (from: Square): Square[] =>
      allowedTargets
        ? allowedTargets(from)
        : chess.moves({ square: from, verbose: true }).map((m) => m.to as Square),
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
    (sq: Square): ReactNode => {
      const target = bySquare.get(sq)
      return (
        <>
          {hoveredFrom === sq && <div className="cg-layer" style={{ background: config.colors.source }} />}
          {target && (
            <button
              type="button"
              className={`cm-target ${hovered === sq ? 'cm-target-hover' : ''}`}
              style={targetStyle}
              // Keep the board from starting a drag or a selection under the label.
              onPointerDown={(e) => e.stopPropagation()}
              onClick={target.onSelect}
              onPointerEnter={() => onHover(sq)}
              onPointerLeave={() => onHover(null)}
              onFocus={() => onHover(sq)}
              onBlur={() => onHover(null)}
              aria-label={target.description}
            >
              <span className="cm-label">{target.label}</span>
            </button>
          )}
        </>
      )
    },
    [bySquare, hovered, hoveredFrom, onHover],
  )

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
    />
  )
}
