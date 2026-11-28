/** The chess-interface parts around the board: eval bar, engine line, notation, next moves. */
import { useEffect, useRef } from 'react'
import type { Square } from '../../chess-gate/types'
import { chessMenuConfig as config } from '../config'
import { formatScore, whiteShare } from '../hooks/useAnalysis'
import type { Analysis, Score } from '../hooks/useAnalysis'
import type { MenuNode } from '../types'

/* ── Eval bar ───────────────────────────────────────────────── */

export function EvalBar({ score }: { score: Score | undefined }) {
  const share = whiteShare(score)
  return (
    <div className="cm-evalbar" role="img" aria-label={`Evaluation ${formatScore(score)}`} title={formatScore(score)}>
      <div className="cm-evalbar-white" style={{ height: `${share * 100}%` }} />
      <div className="cm-evalbar-mid" />
    </div>
  )
}

/* ── Engine line under the board ────────────────────────────── */

export function EngineLine({ analysis, message }: { analysis: Analysis | null; message?: string }) {
  return (
    <div className="cm-engine" title={config.analysis.engineName}>
      <span className="cm-eval">{analysis ? formatScore(analysis.score) : '…'}</span>
      {message ? (
        <span className="cm-engine-text">{message}</span>
      ) : analysis ? (
        <>
          <span className="cm-engine-depth">d{analysis.depth}</span>
          <span className="cm-engine-text">{analysis.line}</span>
        </>
      ) : (
        <span className="cm-engine-text">{config.analysis.engineName} · analysing…</span>
      )}
    </div>
  )
}

/* ── Notation ───────────────────────────────────────────────── */

export interface NotationEntry {
  key: string
  san: string
  number: number
  white: boolean
  current?: boolean
  /** Jump back to this move (absent: not clickable). */
  onClick?: () => void
  /** Shown after the move, like a PGN comment: the page it opens. */
  comment?: string
}

type Row = { kind: 'move'; number: number; white?: NotationEntry; black?: NotationEntry } | { kind: 'comment'; text: string; key: string }

function rowsOf(entries: NotationEntry[]): Row[] {
  const rows: Row[] = []
  let open: Extract<Row, { kind: 'move' }> | null = null
  for (const e of entries) {
    if (e.white || !open || open.number !== e.number || open.black) {
      open = { kind: 'move', number: e.number }
      rows.push(open)
    }
    if (e.white) open.white = e
    else open.black = e
    if (e.comment) {
      rows.push({ kind: 'comment', text: e.comment, key: `c-${e.key}` })
      open = null
    }
  }
  return rows
}

function MoveCell({ entry }: { entry?: NotationEntry }) {
  if (!entry) return <span className="cm-move cm-move-empty">…</span>
  return (
    <button
      type="button"
      className={`cm-move ${entry.current ? 'cm-move-current' : ''}`}
      onClick={entry.onClick}
      disabled={!entry.onClick}
      aria-current={entry.current || undefined}
    >
      {entry.san}
    </button>
  )
}

export function Notation({ entries }: { entries: NotationEntry[] }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (el) el.scrollTop = el.scrollHeight
  }, [entries])

  return (
    <div ref={ref} className="cm-panel-body" aria-label="Moves played">
      {rowsOf(entries).map((row, i) =>
        row.kind === 'comment' ? (
          <div key={row.key} className="cm-comment">
            {row.text}
          </div>
        ) : (
          <div key={`${row.number}-${i}`} className="cm-row">
            <span className="cm-num">{row.number}.</span>
            <MoveCell entry={row.white} />
            {row.black || row.white ? <MoveCell entry={row.black} /> : null}
          </div>
        ),
      )}
    </div>
  )
}

/* ── Next moves (the menu, as an opening-tree table) ────────── */

interface NextMovesProps {
  options: MenuNode[]
  analysis: Analysis | null
  hovered: Square | null
  onHover: (sq: Square | null) => void
  onOpen: (node: MenuNode) => void
  /** Shown instead of the table when there are no menu moves. */
  empty: string
}

export function NextMoves({ options, analysis, hovered, onHover, onOpen, empty }: NextMovesProps) {
  if (!options.length) return <p className="cm-panel-empty">{empty}</p>
  return (
    <div className="cm-panel-body">
      {options.map((child) => {
        const m = child.move!
        const score = analysis?.candidates[`${m.from}${m.to}`]
        return (
          <button
            key={child.key}
            type="button"
            className={`cm-next ${hovered === m.to ? 'cm-next-lit' : ''}`}
            onClick={() => onOpen(child)}
            onPointerEnter={() => onHover(m.to)}
            onPointerLeave={() => onHover(null)}
            onFocus={() => onHover(m.to)}
            onBlur={() => onHover(null)}
          >
            <span className="cm-next-move">{m.san}</span>
            <span className="cm-next-page">{child.label}</span>
            <span className="cm-next-eval">{score ? formatScore(score) : ''}</span>
          </button>
        )
      })}
    </div>
  )
}
