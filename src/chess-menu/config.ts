/**
 * Chess menu settings. The board colors, piece set and engine (Stockfish, for free
 * play) are shared with the chess gate: src/chess-gate/config.ts → board, pieceSet, engine.
 */
export const chessMenuConfig = {
  /** Appended to the page title in the browser tab: "Skills | TistaMilani". */
  siteName: 'TistaMilani',

  /** Welcome screen: the board in the middle, one move (the `entry` in tree.ts) to enter. */
  intro: {
    /** Pause before the first move plays by itself, then between moves, in ms. */
    autoStartMs: 700,
    autoMoveMs: 650,
    /** 'never' (shown on every visit) | 'session' (once per tab) | 'always' (once per browser). */
    remember: 'session' as 'never' | 'session' | 'always',
    /** Pause after the answer, before the board slides to its place, in ms. */
    pauseMs: 450,
    /** Length of the slide to the left, in ms. */
    revealMs: 900,
  },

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
    /** Menu moves: grey arrows with the page name in grey at the tip… */
    arrow: 'rgba(95, 95, 95, 0.55)',
    label: 'rgba(60, 60, 60, 0.78)',
    labelText: '#d4d4d4',
    /** …lit up in this color when hovered (arrow and name background). */
    arrowHover: 'rgba(37, 99, 235, 0.9)',
    /** Start and end squares of the hovered move. */
    squareHover: 'rgba(59, 130, 246, 0.28)',
  },

  text: {
    /** `{move}` is replaced by the entry move, e.g. "1. e4". */
    enter: 'Play {move} to enter',
    back: 'Back',
    /** Floating button and sheet title on phones. */
    menu: 'Chess menu',
    pick: 'Play an arrow to open a page — or any other move to play Stockfish',
    moving: 'Your opponent is answering…',
    endOfLine: 'End of the menu here — keep playing against Stockfish, or go back',
    freePlay: 'Playing Stockfish — Back takes moves back',
    thinking: 'Stockfish is thinking…',
    win: 'Checkmate — you win!',
    loss: 'Checkmate — Stockfish wins',
    draw: 'Draw',
    subpages: 'In this section',
    noContent: 'Nothing here yet.',
  },
}
