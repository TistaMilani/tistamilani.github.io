/**
 * Stockfish analysis of the position on the board, while it stands still:
 * evaluation, depth and best line, then the evaluation of each menu move.
 * Scores are from White's point of view. Nothing is shown if the engine cannot load.
 */
import { useEffect, useState } from 'react'
import { Chess } from 'chess.js'
import { engineAnalyse } from '../../chess-gate/lib/engine'
import type { AnalysisLine } from '../../chess-gate/lib/engine'
import { chessGateConfig } from '../../chess-gate/config'
import { chessMenuConfig as config } from '../config'

export interface Score {
  cp?: number
  mate?: number
}

export interface Analysis {
  fen: string
  score: Score
  depth: number
  /** Best line in SAN, numbered: `5. Nc3 Bb4 6. Nxc6`. */
  line: string
  /** Evaluation of each candidate move (UCI → score). */
  candidates: Record<string, Score>
}

/** Score of `line` (side to move's view) turned to White's view. */
function whiteScore(line: AnalysisLine, turn: 'w' | 'b'): Score {
  const sign = turn === 'w' ? 1 : -1
  return line.mate !== undefined ? { mate: line.mate * sign } : { cp: (line.cp ?? 0) * sign }
}

function sanLine(fen: string, pv: string[], max: number): string {
  const chess = new Chess(fen)
  const parts: string[] = []
  for (const uci of pv.slice(0, max)) {
    const white = chess.turn() === 'w'
    const number = chess.moveNumber()
    try {
      const m = chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })
      parts.push(white ? `${number}. ${m.san}` : parts.length === 0 ? `${number}… ${m.san}` : m.san)
    } catch {
      break
    }
  }
  return parts.join(' ')
}

/** Text of a score: `+0.35`, `−1.20`, `#3`, `#−2`. */
export function formatScore(s: Score | undefined): string {
  if (!s) return '…'
  if (s.mate !== undefined) return s.mate === 0 ? '#' : `#${s.mate < 0 ? '−' : ''}${Math.abs(s.mate)}`
  const pawns = (s.cp ?? 0) / 100
  return `${pawns > 0 ? '+' : pawns < 0 ? '−' : ''}${Math.abs(pawns).toFixed(2)}`
}

/** Share of the eval bar that is White's (0–1), like Lichess: winning chances, not raw centipawns. */
export function whiteShare(s: Score | undefined): number {
  if (!s) return 0.5
  if (s.mate !== undefined) return s.mate > 0 ? 1 : 0
  const chances = 2 / (1 + Math.exp(-0.00368208 * (s.cp ?? 0))) - 1
  return 0.5 + chances / 2
}

/**
 * @param active analyse only while true (board still, nothing else using the engine)
 * @param candidates menu moves to evaluate (UCI)
 */
export function useAnalysis(fen: string, active: boolean, candidates: string[]): Analysis | null {
  const [analysis, setAnalysis] = useState<Analysis | null>(null)
  const key = candidates.join(' ')

  useEffect(() => {
    if (!config.analysis.enabled || !active) return
    const chess = new Chess(fen)
    if (chess.isGameOver()) return
    let cancelled = false
    const { path } = chessGateConfig.engine
    const { movetimeMs, candidatesMovetimeMs, pvLength } = config.analysis
    const turn = chess.turn()
    const moves = key ? key.split(' ') : []

    const timer = window.setTimeout(async () => {
      const main = await engineAnalyse(fen, path, { movetimeMs })
      if (cancelled || !main?.length) return
      const base: Analysis = {
        fen,
        score: whiteScore(main[0], turn),
        depth: main[0].depth,
        line: sanLine(fen, main[0].pv, pvLength),
        candidates: {},
      }
      setAnalysis(base)
      if (!moves.length) return
      const lines = await engineAnalyse(fen, path, { movetimeMs: candidatesMovetimeMs, lines: moves.length, searchmoves: moves })
      if (cancelled || !lines) return
      const candidateScores: Record<string, Score> = {}
      for (const l of lines) if (l.pv[0]) candidateScores[l.pv[0]] = whiteScore(l, turn)
      setAnalysis({ ...base, candidates: candidateScores })
    }, 200)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [fen, active, key])

  return analysis?.fen === fen ? analysis : null
}
