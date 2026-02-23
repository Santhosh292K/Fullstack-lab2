import { useState, useEffect } from 'react'
import AnalogClock from '../components/AnalogClock'
import './HomePage.css'

const STRATEGY_CARDS = [
    {
        emoji: '📺',
        title: 'Digital Clock First',
        body: 'Reading digital numbers is easier to start with. Once you can tell digital time, analog becomes much simpler!',
        source: 'Autism Awareness Centre',
        badge: 'Start Here',
    },
    {
        emoji: '🖐️',
        title: 'Short Hand = Hours',
        body: 'The SHORT hand is the hour hand. It tells us WHICH hour of the day we are in. Count 1 to 12 around the clock.',
        source: 'Direct Instruction — NIFDI',
        badge: 'Hour Hand',
    },
    {
        emoji: '✋',
        title: 'Long Hand = Minutes',
        body: 'The LONG hand counts minutes. Each big mark is 5 minutes — count by 5s all around to get 60!',
        source: 'Task Analysis — ABA Principles',
        badge: 'Minute Hand',
    },
    {
        emoji: '📅',
        title: 'Time & Daily Routine',
        body: 'Connect clock times to your daily routine — breakfast, school, play! Practice using REAL times every day.',
        source: 'Autism Parenting Magazine',
        badge: 'Daily Routine',
    },
]

export default function HomePage() {
    const [time, setTime] = useState(new Date())
    const [hovered, setHovered] = useState(null)

    useEffect(() => {
        const id = setInterval(() => setTime(new Date()), 1000)
        return () => clearInterval(id)
    }, [])

    const h = time.getHours(), m = time.getMinutes(), s = time.getSeconds()
    const pad = n => String(n).padStart(2, '0')
    const ampm = h >= 12 ? 'PM' : 'AM'
    const h12 = h % 12 === 0 ? 12 : h % 12
    const greeting = h < 12 ? '🌅 Good Morning' : h < 17 ? '☀️ Good Afternoon' : h < 21 ? '🌇 Good Evening' : '🌙 Good Night'

    return (
        <div className="home-page page">

            {/* Hero */}
            <section className="hero fade-up">
                <div className="hero-text">
                    <div className="greeting-badge">{greeting}</div>
                    <h1 className="hero-title">
                        Let's Learn to <span className="highlight">Tell Time</span>
                    </h1>
                    <p className="hero-sub">
                        Reading a clock is a superpower. We start simple — digital first, then analog — and build up step by step.
                    </p>
                    <div className="hero-actions">
                        <a href="/practice" className="btn btn-primary">Start Practicing →</a>
                        <a href="/schedule" className="btn btn-ghost">View My Day</a>
                    </div>
                </div>

                <div className="clock-showcase">
                    <div className="clock-container float-anim">
                        <AnalogClock hours={h} minutes={m} seconds={s} size={240} />
                    </div>
                    <div className="digital-display">
                        <div className="digital-time">
                            {pad(h12)}<span className="colon-blink">:</span>{pad(m)}<span className="colon-blink">:</span>{pad(s)}
                        </div>
                        <div className="digital-ampm">{ampm}</div>
                        <div className="digital-label">Current Time</div>
                    </div>
                </div>
            </section>

            {/* How to read */}
            <section className="how-section fade-up">
                <div className="section-header">
                    <h2 className="section-title">How Do I Read a Clock?</h2>
                    <p className="section-subtitle">A clock has three hands — let's learn what each one does.</p>
                </div>
                <div className="hands-explainer">
                    {[
                        {
                            label: 'Short Hand', name: '= Hours',
                            desc: 'Moves slowly — takes 12 hours to complete one full turn.',
                            svg: (
                                <svg width="72" height="72" viewBox="0 0 72 72">
                                    <circle cx="36" cy="36" r="33" fill="#FAFAFA" stroke="#0A0A0A" strokeWidth="2" />
                                    <line x1="36" y1="36" x2="36" y2="16" stroke="#0A0A0A" strokeWidth="6" strokeLinecap="round" />
                                    <circle cx="36" cy="36" r="4" fill="#0A0A0A" />
                                </svg>
                            )
                        },
                        {
                            label: 'Long Hand', name: '= Minutes',
                            desc: 'Moves faster — goes all the way around in 60 minutes.',
                            svg: (
                                <svg width="72" height="72" viewBox="0 0 72 72">
                                    <circle cx="36" cy="36" r="33" fill="#FAFAFA" stroke="#0A0A0A" strokeWidth="2" />
                                    <line x1="36" y1="36" x2="36" y2="8" stroke="#333" strokeWidth="4" strokeLinecap="round" />
                                    <circle cx="36" cy="36" r="4" fill="#0A0A0A" />
                                </svg>
                            )
                        },
                        {
                            label: 'Thin Hand', name: '= Seconds',
                            desc: 'Moves the fastest — you can watch it tick every single second!',
                            svg: (
                                <svg width="72" height="72" viewBox="0 0 72 72">
                                    <circle cx="36" cy="36" r="33" fill="#FAFAFA" stroke="#0A0A0A" strokeWidth="2" />
                                    <line x1="36" y1="36" x2="36" y2="6" stroke="#888" strokeWidth="2" strokeLinecap="round" />
                                    <circle cx="36" cy="36" r="4" fill="#0A0A0A" />
                                </svg>
                            )
                        }
                    ].map((item, i) => (
                        <div className="hand-card" key={i}>
                            <div className="hand-visual">{item.svg}</div>
                            <h3>{item.label}</h3>
                            <span className="hand-name">{item.name}</span>
                            <p>{item.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Research Strategy Cards */}
            <section className="strategies-section fade-up">
                <div className="section-header">
                    <h2 className="section-title">Evidence-Based Strategies</h2>
                    <p className="section-subtitle">
                        These methods are proven to help children with autism learn to tell time effectively.
                    </p>
                </div>
                <div className="strategy-grid">
                    {STRATEGY_CARDS.map((card, i) => (
                        <div
                            key={i}
                            className={`strategy-card${hovered === i ? ' hovered' : ''}`}
                            onMouseEnter={() => setHovered(i)}
                            onMouseLeave={() => setHovered(null)}
                        >
                            <div className="card-top">
                                <span className="card-emoji">{card.emoji}</span>
                                <span className="badge">{card.badge}</span>
                            </div>
                            <h3 className="card-title">{card.title}</h3>
                            <p className="card-body">{card.body}</p>
                            <div className="card-source">📖 {card.source}</div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Progress strip */}
            <section className="progress-strip fade-up">
                <div className="strip-inner">
                    {['Tell the Hour', 'Half Hour', '5 Minutes', 'Exact Minute'].map((step, i) => (
                        <div key={step} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                            <div className={`strip-step${i === 3 ? ' active' : ''}`}>
                                <span className="step-num">{i + 1}</span>
                                <span>{step}</span>
                            </div>
                            {i < 3 && <span className="strip-arrow">→</span>}
                        </div>
                    ))}
                </div>
                <p className="strip-label">Your learning journey — go at your own pace 🌟</p>
            </section>

        </div>
    )
}
