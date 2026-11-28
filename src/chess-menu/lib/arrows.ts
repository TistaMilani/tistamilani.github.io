/** Geometry of the move arrows, in a 0–800 box (100 per square, White at the bottom). Straight for every piece. */
import type { Square } from '../../chess-gate/types'

const STROKE = 15
const HEAD_LENGTH = 34
const HEAD_WIDTH = 44
/** How far before the target square's centre the tip stops. */
const TIP_GAP = 8

export const ARROW_STROKE = STROKE

interface Point {
  x: number
  y: number
}

/** Top-left corner of a square, in board units. */
export function squareOrigin(sq: Square): Point {
  return { x: (sq.charCodeAt(0) - 97) * 100, y: (8 - Number(sq[1])) * 100 }
}

const centre = (sq: Square): Point => {
  const o = squareOrigin(sq)
  return { x: o.x + 50, y: o.y + 50 }
}

export function arrowShape(from: Square, to: Square): { line: string; head: string } {
  const a = centre(from)
  const b = centre(to)
  const len = Math.hypot(b.x - a.x, b.y - a.y)
  const ux = (b.x - a.x) / len
  const uy = (b.y - a.y) / len
  const tip = { x: b.x - ux * TIP_GAP, y: b.y - uy * TIP_GAP }
  const base = { x: tip.x - ux * HEAD_LENGTH, y: tip.y - uy * HEAD_LENGTH }
  const px = -uy * (HEAD_WIDTH / 2)
  const py = ux * (HEAD_WIDTH / 2)

  const line = `M${a.x.toFixed(1)} ${a.y.toFixed(1)} L${base.x.toFixed(1)} ${base.y.toFixed(1)}`
  const head = [tip, { x: base.x + px, y: base.y + py }, { x: base.x - px, y: base.y - py }]
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ')
  return { line, head }
}
