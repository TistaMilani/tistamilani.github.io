/**
 * The chess interface: eval bar + board, engine line, then two panels side by side:
 * the notation (with ⏮ / ◀ buttons) and the next moves (the menu, with an eval each).
 * Used in the left column and in the phone sheet. In the left column the board
 * scales to the height left by the rest, so the column never scrolls.
 */
import type { Square } from '../../chess-gate/types'
import { chessGateConfig } from '../../chess-gate/config'
import type { BoardView } from '../hooks/useChessMenu'
import type { Analysis } from '../hooks/useAnalysis'
import type { MenuNode } from '../types'
import { chessMenuConfig as config } from '../config'
import MenuBoard from './MenuBoard'
import type { BoardTarget } from './MenuBoard'
import { EngineLine, EvalBar, NextMoves, Notation } from './AnalysisViews'
import type { NotationEntry } from './AnalysisViews'

interface BoardPanelProps {
  view: BoardView
  targets: BoardTarget[]
  /** Pages behind the targets, for the next-moves table. */
  options: MenuNode[]
  hovered: Square | null
  onHover: (sq: Square | null) => void
  movableColor: 'w' | 'b' | null
  onMove: (from: Square, to: Square, viaDrag: boolean) => boolean
  onOpen: (node: MenuNode) => void
  onBack: () => void
  onHome: () => void
  canGoBack: boolean
  notation: NotationEntry[]
  analysis: Analysis | null
  /** Replaces the engine line (e.g. "Stockfish is thinking…"). */
  engineMessage?: string
  /** Shown in the next-moves panel when there are none. */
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
  onHome,
  canGoBack,
  notation,
  analysis,
  engineMessage,
  status,
  flightTarget,
}: BoardPanelProps) {
  const t = config.text
  return (
    <>
      <div className="cm-board-fit">
        <div className="cm-board-area">
          <EvalBar score={analysis?.score} />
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
        </div>
      </div>

      <EngineLine analysis={analysis} message={engineMessage} />

      <div className="cm-panels">
        <section className="cm-panel" aria-label={t.moves}>
          <header className="cm-panel-head">
            <span>{t.moves}</span>
            <span className="flex gap-1">
              <button type="button" className="cm-tool inline-flex items-center justify-center" onClick={onHome} disabled={!canGoBack} title={t.start} aria-label={t.start}>
                <svg viewBox="0 0 16 16" width="12" height="12" fill="currentColor" aria-hidden>
                  <rect x="2" y="3" width="2" height="10" rx="0.5" />
                  <path d="M14 3.5v9a.5.5 0 0 1-.8.4L6.5 8.4a.5.5 0 0 1 0-.8l6.7-4.5a.5.5 0 0 1 .8.4z" />
                </svg>
              </button>
              <button type="button" className="cm-tool inline-flex items-center justify-center" onClick={onBack} disabled={!canGoBack} title={`${t.back} (←)`} aria-label={t.back}>
                <svg viewBox="0 0 16 16" width="12" height="12" fill="currentColor" aria-hidden>
                  <path d="M12 3.5v9a.5.5 0 0 1-.8.4L4.5 8.4a.5.5 0 0 1 0-.8l6.7-4.5a.5.5 0 0 1 .8.4z" />
                </svg>
              </button>
            </span>
          </header>
          <Notation entries={notation} />
        </section>

        <section className="cm-panel" aria-label={t.nextMoves}>
          <header className="cm-panel-head">
            <span>{t.nextMoves}</span>
          </header>
          <NextMoves
            options={targets.length ? options : []}
            analysis={analysis}
            hovered={hovered}
            onHover={onHover}
            onOpen={onOpen}
            empty={status}
          />
        </section>
      </div>
    </>
  )
}
