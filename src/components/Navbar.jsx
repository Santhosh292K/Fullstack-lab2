import { NavLink, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { useSnapshot } from '../context/SnapshotContext'
import './Navbar.css'

const NAV_ITEMS = [
    { path: '/', label: 'Learn Clock', emoji: '🏠' },
    { path: '/practice', label: 'Practice', emoji: '🕐' },
    { path: '/schedule', label: 'My Day', emoji: '📅' },
]

export default function Navbar() {
    const location = useLocation()
    const [scrolled, setScrolled] = useState(false)
    const [showShortcuts, setShowShortcuts] = useState(false)
    const { openCapture } = useSnapshot()

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 20)
        window.addEventListener('scroll', onScroll)
        return () => window.removeEventListener('scroll', onScroll)
    }, [])

    useEffect(() => {
        const onKey = e => {
            if (e.key === '?') setShowShortcuts(p => !p)
            if (e.key === 'Escape') setShowShortcuts(false)
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [])

    return (
        <>
            <nav className={`navbar${scrolled ? ' scrolled' : ''}`}>
                <div className="navbar-brand">
                    <span className="brand-icon">🕐</span>
                    <span className="brand-text">Clock<span className="brand-accent">Buddy</span></span>
                </div>

                <ul className="nav-links">
                    {NAV_ITEMS.map(item => (
                        <li key={item.path}>
                            <NavLink
                                to={item.path}
                                end={item.path === '/'}
                                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                            >
                                <span className="nav-emoji">{item.emoji}</span>
                                <span className="nav-label">{item.label}</span>
                            </NavLink>
                        </li>
                    ))}
                </ul>

                <div className="navbar-actions">
                    {/* Global snapshot button — available on every page */}
                    <button
                        className="snapshot-nav-btn"
                        onClick={openCapture}
                        title="Capture a selected area (drag to select)"
                        id="global-snapshot-btn"
                    >
                        📸 <span>Snapshot</span>
                    </button>

                    <button
                        className="shortcut-btn"
                        onClick={() => setShowShortcuts(p => !p)}
                        title="Keyboard Shortcuts (?)"
                        id="shortcut-toggle"
                    >
                        ⌨️ <span>Shortcuts</span>
                    </button>
                </div>
            </nav>

            {showShortcuts && (
                <div className="shortcuts-overlay" onClick={() => setShowShortcuts(false)}>
                    <div className="shortcuts-panel" onClick={e => e.stopPropagation()}>
                        <div className="shortcuts-header">
                            <h3>⌨️ Keyboard Shortcuts</h3>
                            <button className="close-btn" onClick={() => setShowShortcuts(false)}>✕</button>
                        </div>
                        <div className="shortcuts-grid">
                            <div className="shortcut-section">
                                <h4>🌐 All Pages</h4>
                                <div className="shortcut-row"><kbd>?</kbd><span>Toggle shortcuts</span></div>
                                <div className="shortcut-row"><kbd>Esc</kbd><span>Close overlays</span></div>
                                <div className="shortcut-row"><kbd>S</kbd><span>Start snapshot</span></div>
                            </div>
                            <div className="shortcut-section">
                                <h4>🕐 Practice Page</h4>
                                <div className="shortcut-row"><kbd>←</kbd><span>−5 minutes</span></div>
                                <div className="shortcut-row"><kbd>→</kbd><span>+5 minutes</span></div>
                                <div className="shortcut-row"><kbd>↑</kbd><span>+1 hour</span></div>
                                <div className="shortcut-row"><kbd>↓</kbd><span>−1 hour</span></div>
                                <div className="shortcut-row"><kbd>Space</kbd><span>Check answer</span></div>
                                <div className="shortcut-row"><kbd>R</kbd><span>New challenge</span></div>
                            </div>
                            <div className="shortcut-section">
                                <h4>📅 Schedule Page</h4>
                                <div className="shortcut-row"><kbd>1</kbd>–<kbd>8</kbd><span>Select activity</span></div>
                                <div className="shortcut-row"><kbd>M</kbd><span>Morning filter</span></div>
                                <div className="shortcut-row"><kbd>T</kbd><span>Afternoon filter</span></div>
                                <div className="shortcut-row"><kbd>E</kbd><span>Evening filter</span></div>
                                <div className="shortcut-row"><kbd>N</kbd><span>Night filter</span></div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
