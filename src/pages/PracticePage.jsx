import { useState, useEffect, useCallback } from 'react'
import confetti from 'canvas-confetti'
import AnalogClock from '../components/AnalogClock'
import { useSnapshot } from '../context/SnapshotContext'
import './PracticePage.css'

const DIFFICULTIES = [
    { id: 'hour', label: '🕐 Hour Only', desc: 'Set just the hour — minute stays at 12' },
    { id: 'half', label: '⏰ Half Hour', desc: 'To the nearest half-hour' },
    { id: 'five', label: '🕔 5 Minutes', desc: 'To the nearest 5 minutes' },
    { id: 'any', label: '⏱️ Exact Minute', desc: 'Any minute — the full challenge!' },
]

function randomTime(difficulty) {
    const h = Math.floor(Math.random() * 12) + 1
    let m = 0
    if (difficulty === 'half') m = Math.random() < 0.5 ? 0 : 30
    else if (difficulty === 'five') m = Math.floor(Math.random() * 12) * 5
    else if (difficulty === 'any') m = Math.floor(Math.random() * 60)
    return { h, m }
}

function pad(n) { return String(n).padStart(2, '0') }

function isCorrect(target, userH, userM, difficulty) {
    const tH = target.h % 12, uH = userH % 12
    if (difficulty === 'hour') return tH === uH
    if (difficulty === 'half') return tH === uH && Math.abs(target.m - userM) <= 2
    const tm = tH * 60 + target.m, um = uH * 60 + userM
    if (difficulty === 'five') return Math.abs(tm - um) <= 3
    return tH === uH && Math.abs(target.m - userM) <= 1
}

export default function PracticePage() {
    const [difficulty, setDifficulty] = useState('hour')
    const [target, setTarget] = useState(() => randomTime('hour'))
    const [userH, setUserH] = useState(3)
    const [userM, setUserM] = useState(0)
    const [checked, setChecked] = useState(false)
    const [correct, setCorrect] = useState(false)
    const [score, setScore] = useState(0)
    const [attempts, setAttempts] = useState(0)
    const [dragging, setDragging] = useState(null)
    const [showHint, setShowHint] = useState(false)
    const [streak, setStreak] = useState(0)
    const [ripple, setRipple] = useState(false)

    // Global snapshot trigger
    const { openCapture } = useSnapshot()

    const newChallenge = useCallback(() => {
        setTarget(randomTime(difficulty))
        setUserH(Math.floor(Math.random() * 12) + 1)
        setUserM(0)
        setChecked(false); setCorrect(false); setShowHint(false)
    }, [difficulty])

    /* ─── Keyboard UX ─── */
    useEffect(() => {
        const onKey = e => {
            if (checked) {
                if (e.key === ' ' || e.key === 'r' || e.key === 'R') newChallenge()
                return
            }
            switch (e.key) {
                case 'ArrowRight': e.preventDefault(); setUserM(m => (m + 5) % 60); break
                case 'ArrowLeft': e.preventDefault(); setUserM(m => (m - 5 + 60) % 60); break
                case 'ArrowUp': e.preventDefault(); setUserH(h => (h % 12) + 1); break
                case 'ArrowDown': e.preventDefault(); setUserH(h => ((h - 2 + 12) % 12) + 1); break
                case ' ': e.preventDefault(); handleCheck(); break
                case 'r': case 'R': newChallenge(); break
            }
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [checked, userH, userM, newChallenge, openCapture])

    const handleCheck = () => {
        if (checked) return
        const ok = isCorrect(target, userH, userM, difficulty)
        setCorrect(ok); setChecked(true); setAttempts(a => a + 1)
        if (ok) {
            setScore(s => s + 1); setStreak(s => s + 1)
            setRipple(true)
            setTimeout(() => setRipple(false), 800)
            confetti({
                particleCount: 100, spread: 75, origin: { y: 0.5 },
                colors: ['#0A0A0A', '#555', '#999', '#CCC', '#EEE'],
            })
        } else {
            setStreak(0)
        }
    }

    /* ─── Mouse drag on clock hands ─── */
    const getAngle = (e, rect) => {
        let angle = Math.atan2(e.clientY - (rect.top + rect.height / 2),
            e.clientX - (rect.left + rect.width / 2)) * (180 / Math.PI) + 90
        return (angle + 360) % 360
    }

    const handleHandMouseDown = (e, hand) => {
        if (checked) return
        e.preventDefault()
        setDragging(hand)
    }

    useEffect(() => {
        if (!dragging) return
        const onMove = e => {
            const wrap = document.getElementById('analog-clock')?.closest('.analog-clock-wrap')
            if (!wrap) return
            const angle = getAngle(e, wrap.getBoundingClientRect())
            if (dragging === 'hour') setUserH(Math.round(angle / 30) % 12 || 12)
            else setUserM(Math.round(angle / 6) % 60)
        }
        const onUp = () => setDragging(null)
        window.addEventListener('mousemove', onMove)
        window.addEventListener('mouseup', onUp)
        return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp) }
    }, [dragging])

    const ampm = userH >= 12 ? 'PM' : 'AM'

    return (
        <div className="practice-page page">

            {/* Header */}
            <div className="practice-header fade-up">
                <div>
                    <h1 className="section-title">Clock Practice</h1>
                    <p className="section-subtitle">Set the hands to match the target time — mouse drag or keyboard.</p>
                </div>
                <div className="score-strip">
                    <div className="score-box"><span className="score-val">{score}</span><span className="score-lbl">Correct</span></div>
                    <div className="score-box"><span className="score-val">{attempts}</span><span className="score-lbl">Tried</span></div>
                    <div className="score-box accent"><span className="score-val">🔥 {streak}</span><span className="score-lbl">Streak</span></div>
                </div>
            </div>

            {/* Difficulty */}
            <div className="difficulty-row fade-up">
                {DIFFICULTIES.map(d => (
                    <button key={d.id}
                        className={`diff-btn${difficulty === d.id ? ' active' : ''}`}
                        onClick={() => { setDifficulty(d.id); setTarget(randomTime(d.id)); setChecked(false); setCorrect(false); setShowHint(false) }}
                        title={d.desc}
                    >{d.label}</button>
                ))}
            </div>

            <div className="practice-body fade-up">

                {/* Target panel */}
                <div className="target-panel card">
                    <p className="panel-title">Target Time</p>
                    <div className="target-time">{pad(target.h)}:{pad(target.m)}</div>
                    <div className="target-ampm">{target.h >= 12 ? 'PM' : 'AM'}</div>
                    <div className="target-hint">
                        {difficulty === 'hour' && '💡 Move the short hand to the correct hour.'}
                        {difficulty === 'half' && '💡 Set to the nearest half-hour.'}
                        {difficulty === 'five' && '💡 Count by 5s with the long hand.'}
                        {difficulty === 'any' && '💡 Set both hands precisely.'}
                    </div>

                    {showHint && !checked && (
                        <div className="hint-box">
                            <strong>Hour hand</strong> → pointing to <strong>{target.h % 12 || 12}</strong><br />
                            <strong>Minute hand</strong> → {target.m === 0 ? '12 (top)' : `${target.m} min`}
                        </div>
                    )}

                    <div className="target-actions">
                        <button className="btn btn-ghost" onClick={() => setShowHint(h => !h)} disabled={checked}>
                            💡 {showHint ? 'Hide Hint' : 'Show Hint'}
                        </button>
                        <button className="btn btn-ghost" onClick={newChallenge}>🔀 New (R)</button>
                    </div>
                </div>

                {/* Clock area */}
                <div className={`clock-area${ripple ? ' ripple' : ''}`}>
                    <div className="user-clock-wrap">
                        <AnalogClock
                            hours={userH} minutes={userM} seconds={0}
                            size={260} interactive={!checked}
                            onHandMouseDown={handleHandMouseDown}
                        />

                        <div className="user-digital">
                            <span className="user-time-display">{pad(userH)}:{pad(userM)}</span>
                            <span className="user-ampm-badge">{ampm}</span>
                        </div>

                        <button
                            className="btn btn-ghost snapshot-btn"
                            onClick={openCapture}
                            title="Select any screen area to snapshot (S)"
                            id="snapshot-btn"
                        >
                            📸 Snapshot Area (S)
                        </button>
                    </div>

                    {/* Check / Result */}
                    {!checked ? (
                        <div className="check-area">
                            <p className="drag-hint">🖱️ Drag hands on clock &nbsp;·&nbsp; ← → ↑ ↓ keys &nbsp;·&nbsp; Space to check</p>
                            <button className="btn btn-primary check-btn" onClick={handleCheck} id="check-btn">
                                Check Answer (Space)
                            </button>
                        </div>
                    ) : (
                        <div className={`result-box${correct ? ' correct' : ' wrong'}`}>
                            <span className={`result-icon${correct ? ' spin' : ''}`}>{correct ? '🎉' : '😅'}</span>
                            <h3>{correct ? 'Correct!' : 'Almost!'}</h3>
                            <p>
                                {correct
                                    ? `You set ${pad(target.h)}:${pad(target.m)} perfectly!`
                                    : `Correct time was ${pad(target.h)}:${pad(target.m)} — keep going!`}
                            </p>
                            {correct && streak > 1 && <div className="streak-badge">🔥 {streak} in a row!</div>}
                            <button className="btn btn-primary" onClick={newChallenge}>Next Challenge (R)</button>
                        </div>
                    )}
                </div>

            </div>

            {/* Keyboard guide */}
            <div className="key-guide card fade-up">
                <h3>Keyboard Controls</h3>
                <div className="key-grid">
                    <div className="key-item"><kbd>←</kbd><span>−5 min</span></div>
                    <div className="key-item"><kbd>→</kbd><span>+5 min</span></div>
                    <div className="key-item"><kbd>↑</kbd><span>+1 hr</span></div>
                    <div className="key-item"><kbd>↓</kbd><span>−1 hr</span></div>
                    <div className="key-item"><kbd>Space</kbd><span>Check</span></div>
                    <div className="key-item"><kbd>R</kbd><span>New</span></div>
                    <div className="key-item"><kbd>S</kbd><span>Snapshot</span></div>
                    <div className="key-item"><kbd>?</kbd><span>All shortcuts</span></div>
                </div>
            </div>

        </div>
    )
}
