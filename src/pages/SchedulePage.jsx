import { useState, useEffect, useCallback } from 'react'
import AnalogClock from '../components/AnalogClock'
import './SchedulePage.css'

const ACTIVITIES = [
    { id: 1, emoji: '🌅', label: 'Wake Up', h: 7, m: 0, period: 'morning' },
    { id: 2, emoji: '🍳', label: 'Breakfast', h: 8, m: 0, period: 'morning' },
    { id: 3, emoji: '📚', label: 'School Time', h: 9, m: 0, period: 'morning' },
    { id: 4, emoji: '🍎', label: 'Lunch', h: 12, m: 0, period: 'afternoon' },
    { id: 5, emoji: '🎨', label: 'Art & Play', h: 15, m: 0, period: 'afternoon' },
    { id: 6, emoji: '🍽️', label: 'Dinner', h: 18, m: 0, period: 'evening' },
    { id: 7, emoji: '🛁', label: 'Bath Time', h: 19, m: 30, period: 'evening' },
    { id: 8, emoji: '🌙', label: 'Bedtime', h: 20, m: 30, period: 'night' },
]

const FILTERS = [
    { id: 'all', label: 'All', key: 'A' },
    { id: 'morning', label: '🌅 Morning', key: 'M' },
    { id: 'afternoon', label: '☀️ Afternoon', key: 'T' },
    { id: 'evening', label: '🌇 Evening', key: 'E' },
    { id: 'night', label: '🌙 Night', key: 'N' },
]

function pad(n) { return String(n).padStart(2, '0') }

function formatTime(h, m) {
    const ampm = h >= 12 ? 'PM' : 'AM'
    const h12 = h % 12 === 0 ? 12 : h % 12
    return `${pad(h12)}:${pad(m)} ${ampm}`
}

function getCurrentActivity(now) {
    const totalNow = now.getHours() * 60 + now.getMinutes()
    for (let i = ACTIVITIES.length - 1; i >= 0; i--) {
        if (totalNow >= ACTIVITIES[i].h * 60 + ACTIVITIES[i].m) return ACTIVITIES[i].id
    }
    return null
}

export default function SchedulePage() {
    const [selected, setSelected] = useState(null)
    const [filter, setFilter] = useState('all')
    const [now, setNow] = useState(new Date())
    const [animate, setAnimate] = useState(false)

    useEffect(() => {
        const id = setInterval(() => setNow(new Date()), 1000)
        return () => clearInterval(id)
    }, [])

    const currentActivityId = getCurrentActivity(now)

    const selectActivity = useCallback((act) => {
        setSelected(act)
        setAnimate(true)
        setTimeout(() => setAnimate(false), 600)
    }, [])

    // Keyboard shortcuts
    useEffect(() => {
        const onKey = (e) => {
            const num = parseInt(e.key)
            if (num >= 1 && num <= 8) {
                const act = ACTIVITIES[num - 1]
                if (filter === 'all' || act.period === filter) selectActivity(act)
            }
            switch (e.key) {
                case 'A': case 'a': setFilter('all'); break
                case 'M': case 'm': setFilter('morning'); break
                case 'T': case 't': setFilter('afternoon'); break
                case 'E': case 'e': setFilter('evening'); break
                case 'N': case 'n': setFilter('night'); break
            }
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [filter, selectActivity])

    const filtered = ACTIVITIES.filter(a => filter === 'all' || a.period === filter)

    return (
        <div className="schedule-page page">

            <div className="schedule-header fade-up">
                <div>
                    <h1 className="section-title">My Daily Schedule</h1>
                    <p className="section-subtitle">
                        Click any activity to see the clock. Use <kbd>1</kbd>–<kbd>8</kbd> to jump, <kbd>M</kbd> / <kbd>T</kbd> / <kbd>E</kbd> / <kbd>N</kbd> to filter.
                    </p>
                </div>
                <div className="now-badge">
                    <span className="now-dot" />
                    <span>{pad(now.getHours())}:{pad(now.getMinutes())} — {now.toLocaleDateString('en-US', { weekday: 'long' })}</span>
                </div>
            </div>

            <div className="schedule-body fade-up">

                {/* Activity list */}
                <div className="activities-col">
                    <div className="filter-row">
                        {FILTERS.map(f => (
                            <button
                                key={f.id}
                                className={`filter-btn${filter === f.id ? ' active' : ''}`}
                                onClick={() => setFilter(f.id)}
                                title={`Press ${f.key}`}
                            >{f.label}</button>
                        ))}
                    </div>

                    <div className="activity-list">
                        {filtered.map(act => {
                            const isCurrent = act.id === currentActivityId
                            const isSelected = selected?.id === act.id
                            return (
                                <button
                                    key={act.id}
                                    className={`activity-item${isSelected ? ' selected' : ''}${isCurrent ? ' current' : ''}`}
                                    onClick={() => selectActivity(act)}
                                    id={`activity-${act.id}`}
                                >
                                    <div className="act-num">{act.id}</div>
                                    <div className="act-emoji">{act.emoji}</div>
                                    <div className="act-info">
                                        <span className="act-label">{act.label}</span>
                                        <span className="act-time">{formatTime(act.h, act.m)}</span>
                                    </div>
                                    {isCurrent && <div className="now-indicator">NOW</div>}
                                    {isSelected && <div className="selected-arrow">→</div>}
                                </button>
                            )
                        })}
                    </div>

                    <div className="key-legend">
                        <p>⌨️ Keys: <kbd>1</kbd>–<kbd>8</kbd> select activity &nbsp;·&nbsp; <kbd>M</kbd> Morning &nbsp;·&nbsp; <kbd>T</kbd> Afternoon &nbsp;·&nbsp; <kbd>E</kbd> Evening &nbsp;·&nbsp; <kbd>N</kbd> Night &nbsp;·&nbsp; <kbd>A</kbd> All</p>
                    </div>
                </div>

                {/* Clock panel */}
                <div className="clock-col">
                    <div className={`clock-display-box${animate ? ' bounce-in' : ''}`}>
                        {selected ? (
                            <>
                                <div className="clock-context-badge selected">
                                    {selected.emoji} {selected.label}
                                </div>
                                <AnalogClock hours={selected.h} minutes={selected.m} seconds={0} size={260} />
                                <div className="displayed-time">{formatTime(selected.h, selected.m)}</div>
                                <div className="time-breakdown">
                                    <div className="breakdown-row">
                                        <span className="breakdown-icon">🕐</span>
                                        <span>Hour hand → <strong>{selected.h % 12 || 12}</strong></span>
                                    </div>
                                    <div className="breakdown-row">
                                        <span className="breakdown-icon">⏰</span>
                                        <span>Minute hand → {selected.m === 0 ? '12 (top)' : `${selected.m} min`}</span>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="clock-context-badge">🕐 Current Time</div>
                                <AnalogClock hours={now.getHours()} minutes={now.getMinutes()} seconds={now.getSeconds()} size={260} />
                                <div className="displayed-time">{formatTime(now.getHours(), now.getMinutes())}</div>
                                {currentActivityId && (
                                    <div className="current-activity-hint">
                                        📍 Right now: <strong>{ACTIVITIES.find(a => a.id === currentActivityId)?.emoji} {ACTIVITIES.find(a => a.id === currentActivityId)?.label}</strong>
                                    </div>
                                )}
                            </>
                        )}
                    </div>

                    {/* Mini timeline */}
                    <div className="mini-timeline">
                        {ACTIVITIES.map(act => {
                            const total = act.h * 60 + act.m
                            const percent = ((total - 7 * 60) / (14 * 60)) * 100
                            return (
                                <button
                                    key={act.id}
                                    className={`timeline-dot${act.id === currentActivityId ? ' current' : ''}${selected?.id === act.id ? ' selected' : ''}`}
                                    style={{ left: `${Math.min(Math.max(percent, 2), 96)}%` }}
                                    onClick={() => selectActivity(act)}
                                    title={`${act.emoji} ${act.label} — ${formatTime(act.h, act.m)}`}
                                >
                                    <span className="dot-emoji">{act.emoji}</span>
                                </button>
                            )
                        })}
                        <div className="timeline-bar" />
                    </div>
                    <div className="timeline-labels">
                        <span>7 AM</span><span>12 PM</span><span>9 PM</span>
                    </div>
                </div>

            </div>
        </div>
    )
}
