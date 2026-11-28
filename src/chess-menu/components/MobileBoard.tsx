/**
 * Phones only. When the board in the page scrolls out of sight, it shrinks into a
 * floating button (bottom right) showing a small copy of the position. Tapping it
 * opens a sheet from the bottom with the full board; choosing a page plays the
 * moves there, then the sheet closes and the new page is shown from the top.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode, RefObject } from 'react'
import { fillStyle, pieceImage } from '../../chess-gate/lib/assets'
import { isLightSquare, parsePlacement, squaresInOrder } from '../../chess-gate/lib/fen'
import { chessGateConfig } from '../../chess-gate/config'

interface MobileBoardProps {
  fen: string
  /** The board in the page, watched to know when it leaves the screen. */
  anchor: RefObject<HTMLElement | null>
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Board panel shown in the sheet. */
  children: ReactNode
  label: string
}

const PHONE = '(max-width: 767px)'

function MiniBoard({ fen }: { fen: string }) {
  const pieces = useMemo(() => parsePlacement(fen), [fen])
  const { light, dark } = chessGateConfig.board
  return (
    <div className="cm-mini-board" aria-hidden>
      {squaresInOrder('w').map((sq) => {
        const p = pieces[sq]
        const src = p ? pieceImage(chessGateConfig.pieceSet, p.color, p.type) : undefined
        return (
          <div key={sq} style={fillStyle(isLightSquare(sq) ? light : dark)}>
            {src && <img src={src} alt="" />}
          </div>
        )
      })}
    </div>
  )
}

export default function MobileBoard({ fen, anchor, open, onOpenChange, children, label }: MobileBoardProps) {
  const [boardHidden, setBoardHidden] = useState(false)
  const [phone, setPhone] = useState(() => window.matchMedia(PHONE).matches)
  const sheetRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mq = window.matchMedia(PHONE)
    const onChange = () => setPhone(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // The button appears once the board has scrolled above the screen.
  useEffect(() => {
    const el = anchor.current
    if (!el || !phone) return
    const io = new IntersectionObserver(([entry]) => setBoardHidden(!entry.isIntersecting && entry.boundingClientRect.top < 0), {
      threshold: 0,
    })
    io.observe(el)
    return () => io.disconnect()
  }, [anchor, phone])

  useEffect(() => {
    if (!open) return
    sheetRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onOpenChange(false)
    window.addEventListener('keydown', onKey)
    const html = document.documentElement
    const previous = html.style.overflow
    html.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      html.style.overflow = previous
    }
  }, [open, onOpenChange])

  useEffect(() => {
    if (!phone && open) onOpenChange(false)
  }, [phone, open, onOpenChange])

  if (!phone) return null

  return (
    <>
      {boardHidden && !open && (
        <button type="button" className="cm-fab" onClick={() => onOpenChange(true)} aria-label={label} title={label}>
          <MiniBoard fen={fen} />
        </button>
      )}

      {open && (
        <div className="cm-sheet-root">
          <div className="cm-sheet-backdrop" onClick={() => onOpenChange(false)} />
          <div ref={sheetRef} className="cm-sheet" role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}>
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold">{label}</span>
              <button type="button" className="cg-button" onClick={() => onOpenChange(false)} aria-label="Close">
                ✕
              </button>
            </div>
            {children}
          </div>
        </div>
      )}
    </>
  )
}
