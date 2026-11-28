/** Board, Back button, moves played, status line and the list of menu moves. Used in the left column and in the phone sheet. */
import type { Square } from '../../chess-gate/types'
import { chessGateConfig } from '../../chess-gate/config'
import type { BoardView } from '../hooks/useChessMenu'
import type { MenuNode } from '../types'
import { chessMenuConfig as config } from '../config'
import MenuBoard from './MenuBoard'
import type { BoardTarget } from './MenuBoard'

interface BoardPanelProps {
  view: BoardView
  targets: BoardTarget[]
  /** Pages behind the targets, for the list under the board. */
  options: MenuNode[]
  hovered: Square | null
  onHover: (sq: Square | null) => void
  movableColor: 'w' | 'b' | null
  onMove: (from: Square, to: Square, viaDrag: boolean) => boolean
  onOpen: (node: MenuNode) => void
  onBack: () => void
  canGoBack: boolean
  pgn: string
  status: string
  /** Marks this board as the one the welcome screen flies to. */
  flightTarget?: boolean
}

export default function BoardPanel({
  view,
  targets,
  options,
  hovered,
  onHover,
  movableColor,
  onMove,
  onOpen,
  onBack,
  canGoBack,
  pgn,
  status,
  flightTarget,
}: BoardPanelProps) {
  return (
    <>
      <div className="cm-board-wrap" data-chess-menu={flightTarget ? 'board' : undefined}>
        <MenuBoard
          fen={view.fen}
          theme={chessGateConfig.board}
          pieceSet={chessGateConfig.pieceSet}
          lastMove={view.lastMove}
          targets={targets}
          hovered={hovered}
          onHover={onHover}
          movableColor={movableColor}
          onMove={onMove}
        />
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <button
          type="button"
          className="cg-button shrink-0 whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-40"
          onClick={onBack}
          disabled={!canGoBack}
          title={`${config.text.back} (←)`}
        >
          ← {config.text.back}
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
          {options.map((child) => (
            <li key={child.key}>
              <button
                type="button"
                className={`cm-chip ${hovered === child.move!.to ? 'cm-chip-hover' : ''}`}
                onClick={() => onOpen(child)}
                onPointerEnter={() => onHover(child.move!.to)}
                onPointerLeave={() => onHover(null)}
                onFocus={() => onHover(child.move!.to)}
                onBlur={() => onHover(null)}
              >
                <span className="cm-chip-move">{child.move!.san}</span>
                {child.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
