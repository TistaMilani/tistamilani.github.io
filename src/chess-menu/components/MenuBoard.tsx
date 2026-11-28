/**
 * Read-only board for the menu: the pieces are never dragged. Some squares are
 * lit up with a label; clicking one (or pressing Enter on it) plays that move.
 * Uses the look of the chess gate (colors, piece set, styles in chess-gate.css).
 */
import { useMemo } from 'react'
import type { CSSProperties } from 'react'
import type { LastMove } from '../../chess-gate/hooks/usePuzzle'
import { fillStyle, pieceGlyph, pieceImage, resolveImage } from '../../chess-gate/lib/assets'
import { isLightSquare, parsePlacement, screenPosition, squaresInOrder } from '../../chess-gate/lib/fen'
import type { BoardTheme, Piece, Square } from '../../chess-gate/types'
import { chessMenuConfig as config } from '../config'

export interface BoardTarget {
  /** Square to click: where the move lands. */
  square: Square
  /** Square of the piece that moves (lit up while the target is hovered). */
  from: Square
  label: string
  /** Read by screen readers, e.g. "Skills, Bc4". */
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
}

function PieceView({ piece, set }: { piece: Piece; set: string }) {
  const src = pieceImage(set, piece.color, piece.type)
  if (src) return <img src={src} alt="" draggable={false} className="cg-piece-img" />
  return (
    <span className={`cg-piece-glyph ${piece.color === 'w' ? 'cg-glyph-white' : 'cg-glyph-black'}`}>
      {pieceGlyph(piece.type)}
    </span>
  )
}

export default function MenuBoard({ fen, theme, pieceSet, lastMove, targets, hovered, onHover }: MenuBoardProps) {
  const pieces = useMemo(() => parsePlacement(fen), [fen])
  const squares = useMemo(() => squaresInOrder('w'), [])
  const bySquare = useMemo(() => new Map(targets.map((t) => [t.square, t])), [targets])
  const hoveredFrom = hovered ? bySquare.get(hovered)?.from : undefined

  const { light, dark, image, highlights } = theme
  const boardImage = image ? resolveImage(image) : undefined

  return (
    <div
      className="cg-board cm-board"
      style={boardImage ? { backgroundImage: `url("${boardImage}")`, backgroundSize: 'cover' } : undefined}
      role="group"
      aria-label="Chessboard menu"
    >
      {squares.map((sq, index) => {
        const piece = pieces[sq]
        const row = Math.floor(index / 8)
        const col = index % 8
        const target = bySquare.get(sq)
        const isLastMove = lastMove && (lastMove.from === sq || lastMove.to === sq)

        let slide: CSSProperties | undefined
        if (lastMove?.animate && lastMove.to === sq) {
          const from = screenPosition(lastMove.from, 'w')
          slide = { '--cg-dx': `${(from.col - col) * 100}%`, '--cg-dy': `${(from.row - row) * 100}%` } as CSSProperties
        }

        const other = isLightSquare(sq) ? dark : light
        const coordStyle: CSSProperties | undefined =
          !boardImage && 'color' in other ? { color: other.color, textShadow: 'none' } : undefined

        return (
          <div key={sq} className="cg-square" style={boardImage ? undefined : fillStyle(isLightSquare(sq) ? light : dark)}>
            {isLastMove && <div className="cg-layer" style={{ background: highlights.lastMove }} />}
            {hoveredFrom === sq && <div className="cg-layer" style={{ background: config.colors.source }} />}

            {piece && (
              <div key={slide ? `slide-${lastMove!.id}` : 'static'} className={`cg-piece ${slide ? 'cg-slide' : ''}`} style={slide}>
                <PieceView piece={piece} set={pieceSet} />
              </div>
            )}

            {target && (
              <button
                type="button"
                className={`cm-target ${hovered === sq ? 'cm-target-hover' : ''}`}
                style={
                  {
                    '--cm-target': config.colors.target,
                    '--cm-target-fill': config.colors.targetFill,
                    '--cm-target-hover': config.colors.targetHover,
                  } as CSSProperties
                }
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

            {theme.coordinates && col === 0 && (
              <span className="cg-coord cg-coord-rank" style={coordStyle}>{sq[1]}</span>
            )}
            {theme.coordinates && row === 7 && (
              <span className="cg-coord cg-coord-file" style={coordStyle}>{sq[0]}</span>
            )}
          </div>
        )
      })}
    </div>
  )
}
