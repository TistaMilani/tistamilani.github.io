/**
 * Left column header: photo, name, username with the social links under it, and the theme switch.
 * The `data-chess-gate` / `data-chess-menu` attributes are where the photo and names
 * of the welcome screen fly to (src/chess-menu/components/MenuIntro.tsx, and the
 * chess gate when it is turned on).
 */
type SocialLink = {
    label: string
    href: string
    path: string
}

const socialLinks: SocialLink[] = [
    { label: 'GitHub', href: 'https://github.com/TistaMilani', path: '/github.png' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/francesco-rocchiccioli', path: '/linkedin.png' },
    { label: 'Instagram', href: 'https://www.instagram.com/tista.milani', path: '/instagram.png' },
    { label: 'Lichess', href: 'https://lichess.org/@/TistaMilani', path: '/lichess.png' },
    { label: 'Chess.com', href: 'https://www.chess.com/member/tistamilani', path: '/chesscom.png' },
]

type Theme = 'light' | 'dark'

type ProfileCardProps = {
    theme: Theme
    onToggleTheme: () => void
}

export default function ProfileCard({ theme, onToggleTheme }: ProfileCardProps) {
    const iconFilter = theme === 'dark' ? 'invert' : ''
    const hoverRing = theme === 'dark'
        ? 'hover:bg-white/10 focus:ring-white/20'
        : 'hover:bg-black/10 focus:ring-black/20'

    return (
        <header>
            <div className="flex items-center gap-3">
                <img
                    data-chess-gate="avatar"
                    src="/propic.jpg"
                    alt="Francesco Rocchiccioli"
                    className="w-16 h-16 rounded object-cover shrink-0"
                />
                <div className="min-w-0 flex-1">
                    <h1 data-chess-menu="fullname" className={`whitespace-nowrap text-base font-bold leading-tight ${theme === 'dark' ? 'text-white' : 'text-black'}`}>
                        Francesco Rocchiccioli
                    </h1>
                    <p data-chess-menu="username" className={`text-sm font-medium ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                        @<span data-chess-gate="name">TistaMilani</span>
                    </p>
                    <div className="mt-1 -ml-1 flex items-center gap-0.5">
                        {socialLinks.map((link) => (
                            <a
                                key={link.label}
                                href={link.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`inline-flex items-center rounded-md p-1 shrink-0 transition focus:outline-none focus:ring-2 ${hoverRing}`}
                                aria-label={link.label}
                                title={link.label}
                            >
                                <img src={link.path} alt={link.label} className={`h-4 w-4 object-contain shrink-0 ${iconFilter}`} />
                            </a>
                        ))}
                    </div>
                </div>
                <button
                    type="button"
                    onClick={onToggleTheme}
                    className={`ml-auto inline-flex items-center justify-center rounded-full p-1 transition focus:outline-none focus:ring-2 ${hoverRing}`}
                    aria-label="Toggle theme"
                    aria-pressed={theme === 'dark'}
                    title="Toggle theme"
                >
                    <div className={`relative h-6 w-12 md:h-7 md:w-14 rounded-full ${theme === 'dark' ? 'bg-white/20' : 'bg-black/20'}`}>
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            className={`absolute left-1 top-1 h-4 w-4 md:h-5 md:w-5 ${theme === 'dark' ? 'text-slate-400' : 'text-black'}`}
                            aria-hidden
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m0 13.5V21m9-9h-2.25M5.25 12H3m15.364 6.364-1.591-1.591M7.227 7.227 5.636 5.636m12.728 0-1.591 1.591M7.227 16.773l-1.591 1.591M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
                        </svg>
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            className={`absolute right-1 top-1 h-4 w-4 md:h-5 md:w-5 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-500'}`}
                            aria-hidden
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M21 12.79A9 9 0 1111.21 3c.23 0 .46.01.69.03a7.5 7.5 0 008.07 9.76c.02.23.03.46.03.69z" />
                        </svg>
                        <div
                            className={`absolute top-0.5 h-5 w-5 md:h-6 md:w-6 rounded-full shadow transition-transform ${theme === 'dark' ? 'translate-x-6 md:translate-x-7 bg-white' : 'translate-x-0 bg-black'}`}
                            aria-hidden
                        />
                    </div>
                </button>
            </div>

        </header>
    )
}
