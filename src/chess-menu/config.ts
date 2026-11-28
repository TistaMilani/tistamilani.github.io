/**
 * Chess menu settings. The board colors and piece set are shared with the
 * chess gate (src/chess-gate/config.ts → board, pieceSet).
 */
export const chessMenuConfig = {
  /** Appended to the page title in the browser tab: "Skills | TistaMilani". */
  siteName: 'TistaMilani',

  timing: {
    /** Pause before the opponent answers, in ms. */
    opponentDelayMs: 450,
    /** Pause between two moves taken back, in ms. */
    undoStepMs: 260,
    /** Pause between levels when several pages are crossed at once, in ms. */
    levelGapMs: 320,
    /** Length of the piece slide (keep in sync with `.cg-slide` in chess-gate.css), in ms. */
    slideMs: 220,
  },

  colors: {
    /** Squares you can click: border, fill, fill under the pointer. */
    target: 'rgba(37, 99, 235, 0.9)',
    targetFill: 'rgba(59, 130, 246, 0.4)',
    targetHover: 'rgba(59, 130, 246, 0.7)',
    /** The piece that will move, while a square is hovered. */
    source: 'rgba(59, 130, 246, 0.3)',
  },

  text: {
    back: 'Back',
    pick: 'Pick a square to open a page',
    moving: 'Your opponent is answering…',
    endOfLine: 'End of this line — go back to explore the others',
    subpages: 'In this section',
    noContent: 'Nothing here yet.',
  },
}
