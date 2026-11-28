import ProfileCard from './components/ProfileCard'
import Footer from './components/Footer'
import { ChessGate } from './chess-gate'
import { ChessMenu } from './chess-menu'
import { useEffect, useState } from 'react'

type Theme = 'light' | 'dark'

function App() {
  const getInitialTheme = (): Theme => {
    const stored = localStorage.getItem('theme') as Theme | null
    if (stored === 'light' || stored === 'dark') {
      return stored
    }
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    return prefersDark ? 'dark' : 'light'
  }

  const [theme, setTheme] = useState<Theme>(() => getInitialTheme())

  useEffect(() => {
    localStorage.setItem('theme', theme)
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))

  return (
    <ChessGate>
      <ChessMenu
        header={<ProfileCard theme={theme} onToggleTheme={toggleTheme} />}
        footer={<Footer theme={theme} />}
      />
    </ChessGate>
  )
}

export default App
