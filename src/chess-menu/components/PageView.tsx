/** Right column: breadcrumb, title and content of the open page, then its sub-pages. */
import { chessMenuConfig as config } from '../config'
import { lineage } from '../lib/tree'
import { pages } from '../pages'
import type { MenuNode } from '../types'

interface PageViewProps {
  node: MenuNode
  onOpen: (node: MenuNode) => void
  /** Sub-page links work only while the board is still. They are shown on phones only, where the board is out of sight. */
  disabled: boolean
}

export default function PageView({ node, onOpen, disabled }: PageViewProps) {
  const Custom = node.page ? pages[node.page] : undefined
  if (node.page && !Custom) console.warn(`[chess-menu] No component "${node.page}" in pages/index.tsx`)
  const trail = lineage(node)
  const empty = !Custom && !node.intro && node.sections.length === 0

  return (
    <article key={node.key} className="cm-page">
      {node.parent && (
        <nav aria-label="Breadcrumb" className="mb-2 text-xs opacity-70">
          <ol className="flex flex-wrap items-center gap-1">
            {trail.map((n, i) => (
              <li key={n.key} className="flex items-center gap-1">
                {i > 0 && <span aria-hidden>/</span>}
                {n === node ? (
                  <span aria-current="page">{n.label}</span>
                ) : (
                  <a
                    href={n.href}
                    className="hover:underline"
                    onClick={(e) => {
                      e.preventDefault()
                      onOpen(n)
                    }}
                  >
                    {n.label}
                  </a>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}

      {node.parent && <h2 className="text-2xl md:text-3xl font-bold mb-4">{node.title}</h2>}

      {Custom ? (
        <Custom />
      ) : (
        <div className="space-y-6 leading-relaxed">
          {node.intro && <p className="text-base md:text-lg opacity-90">{node.intro}</p>}
          {node.sections.map((s) => (
            <section key={s.heading}>
              <h3 className="text-lg font-semibold mb-2">{s.heading}</h3>
              <div className="space-y-3 opacity-90">
                {s.paragraphs?.map((p, i) => <p key={i}>{p}</p>)}
                {s.items && (
                  <ul className="list-disc pl-6 space-y-1">
                    {s.items.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                )}
              </div>
            </section>
          ))}
          {empty && <p className="opacity-60">{config.text.noContent}</p>}
        </div>
      )}

      {node.children.length > 0 && (
        <nav aria-label={config.text.subpages} className="mt-10 md:hidden">
          <h3 className="text-sm font-semibold uppercase tracking-wider opacity-70 mb-3">{config.text.subpages}</h3>
          <ul className="flex flex-wrap gap-2">
            {node.children.map((child) => (
              <li key={child.key}>
                <a
                  href={child.href}
                  aria-disabled={disabled || undefined}
                  className={`cm-chip ${disabled ? 'cm-chip-disabled' : ''}`}
                  onClick={(e) => {
                    e.preventDefault()
                    if (!disabled) onOpen(child)
                  }}
                >
                  <span className="cm-chip-move">{child.move!.san}</span>
                  {child.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </article>
  )
}
