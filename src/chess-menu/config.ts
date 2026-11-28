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
    autoStartMs: 620,
    autoMoveMs: 580,
    /** 'never' (shown on every visit) | 'session' (once per tab) | 'always' (once per browser). */
    remember: 'session' as 'never' | 'session' | 'always',
    /** Length of the slide to the left (it starts as soon as the entry move is played), in ms. */
    revealMs: 800,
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
    /** …lit up in the site's accent (crimson, `--accent` in src/index.css) when hovered. */
    arrowHover: 'rgba(220, 20, 60, 0.9)',
    /** Start and end squares of the hovered move. */
    squareHover: 'rgba(220, 20, 60, 0.22)',
  },

  /** Stockfish analysis shown next to the board (eval bar, best line, eval of each menu move). */
  analysis: {
    enabled: true,
    /** Thinking time for the position, then for the menu moves, in ms. */
    movetimeMs: 700,
    candidatesMovetimeMs: 600,
    /** Moves of the best line shown under the board. */
    pvLength: 8,
    engineName: 'Stockfish 19',
  },

  text: {
    /** `{move}` is replaced by the entry move, e.g. "1. e4". */
    enter: 'Play {move} to enter',
    back: 'Back',
    /** Floating button and sheet title on phones. */
    menu: 'Chess menu',
    moves: 'Moves',
    nextMoves: 'Next moves',
    page: 'Page',
    start: 'Back to home',
    pick: 'Play an arrow to open a page, or any move to play Stockfish',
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
