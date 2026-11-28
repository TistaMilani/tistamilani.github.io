type Theme = 'light' | 'dark'

type FooterProps = {
  theme?: Theme
}

const links = [
  { label: 'GitHub', href: 'https://github.com/TistaMilani', icon: '/github.png' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/francesco-rocchiccioli', icon: '/linkedin.png' },
  { label: 'Instagram', href: 'https://www.instagram.com/tista.milani', icon: '/instagram.png' },
  { label: 'Lichess', href: 'https://lichess.org/@/TistaMilani', icon: '/lichess.png' },
  { label: 'Chess.com', href: 'https://www.chess.com/member/tistamilani', icon: '/chesscom.png' },
]

/** One line on wide screens: contacts on the left, copyright on the right. Wraps on phones. */
export default function Footer({ theme = 'dark' }: FooterProps) {
  const borderColor = theme === 'dark' ? 'border-white/10' : 'border-black/10'
  const iconFilter = theme === 'dark' ? 'invert' : ''

  return (
    <footer className={`shrink-0 border-t ${borderColor}`}>
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-4 text-sm md:flex-row md:items-center md:justify-between md:py-3">
        <ul className="flex flex-wrap items-center gap-x-4 gap-y-2 opacity-80">
          <li>
            <a href="mailto:francesco.rocchiccioli.02@gmail.com" className="hover:underline">
              francesco.rocchiccioli.02@gmail.com
            </a>
          </li>
          {links.map((link) => (
            <li key={link.label}>
              <a href={link.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:underline">
                <img src={link.icon} alt="" className={`h-4 w-4 object-contain ${iconFilter}`} />
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="shrink-0 text-xs opacity-60">© {new Date().getFullYear()} Francesco Rocchiccioli</p>
      </div>
    </footer>
  )
}
