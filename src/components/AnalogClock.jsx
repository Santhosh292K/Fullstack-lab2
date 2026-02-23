import './AnalogClock.css'

export default function AnalogClock({
    hours = 0, minutes = 0, seconds = 0,
    size = 220, interactive = false, onHandMouseDown
}) {
    const cx = size / 2, cy = size / 2
    const r = size / 2 - 10

    const h = hours % 12
    const hourDeg = (h * 360) / 12 + (minutes * 30) / 60
    const minDeg = (minutes * 360) / 60 + (seconds * 6) / 60
    const secDeg = (seconds * 360) / 60

    const toXY = (deg, len) => {
        const rad = ((deg - 90) * Math.PI) / 180
        return { x: cx + len * Math.cos(rad), y: cy + len * Math.sin(rad) }
    }

    const hourTip = toXY(hourDeg, r * 0.50)
    const minTip = toXY(minDeg, r * 0.72)
    const secTip = toXY(secDeg, r * 0.82)

    const markers = Array.from({ length: 60 }, (_, i) => {
        const deg = i * 6
        const rad = ((deg - 90) * Math.PI) / 180
        const isMajor = i % 5 === 0
        const inner = r * (isMajor ? 0.80 : 0.90)
        const outer = r * 0.96
        return {
            x1: cx + inner * Math.cos(rad), y1: cy + inner * Math.sin(rad),
            x2: cx + outer * Math.cos(rad), y2: cy + outer * Math.sin(rad),
            major: isMajor,
            num: isMajor ? (i === 0 ? 12 : i / 5) : null,
            lx: cx + r * 0.67 * Math.cos(rad),
            ly: cy + r * 0.67 * Math.sin(rad),
        }
    })

    return (
        <div className={`analog-clock-wrap${interactive ? ' interactive' : ''}`} style={{ width: size, height: size }}>
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="analog-clock-svg" id="analog-clock">
                <defs>
                    <radialGradient id="clockFaceW" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#FFFFFF" />
                        <stop offset="100%" stopColor="#F5F5F5" />
                    </radialGradient>
                    <filter id="handShadow" x="-20%" y="-20%" width="140%" height="140%">
                        <feDropShadow dx="0" dy="2" stdDeviation="2" floodOpacity="0.15" />
                    </filter>
                </defs>

                {/* Outer ring */}
                <circle cx={cx} cy={cy} r={r + 8} fill="none" stroke="#0A0A0A" strokeWidth="2.5" />
                {/* Face */}
                <circle cx={cx} cy={cy} r={r} fill="url(#clockFaceW)" stroke="#0A0A0A" strokeWidth="1.5" />

                {/* Minute / hour tick marks */}
                {markers.map((m, i) => (
                    <g key={i}>
                        <line
                            x1={m.x1} y1={m.y1} x2={m.x2} y2={m.y2}
                            stroke={m.major ? '#0A0A0A' : '#CCCCCC'}
                            strokeWidth={m.major ? 2 : 1}
                            strokeLinecap="round"
                        />
                        {m.num && (
                            <text
                                x={m.lx} y={m.ly}
                                textAnchor="middle" dominantBaseline="central"
                                fill="#0A0A0A"
                                fontSize={size * 0.072}
                                fontFamily="DM Serif Display, serif"
                            >
                                {m.num}
                            </text>
                        )}
                    </g>
                ))}

                {/* Hour hand */}
                <line
                    x1={cx} y1={cy} x2={hourTip.x} y2={hourTip.y}
                    stroke="#0A0A0A" strokeWidth={size * 0.040} strokeLinecap="round"
                    filter="url(#handShadow)"
                    style={{ cursor: interactive ? 'grab' : 'default' }}
                    onMouseDown={interactive ? e => onHandMouseDown?.(e, 'hour') : undefined}
                    id="hour-hand"
                />

                {/* Minute hand */}
                <line
                    x1={cx} y1={cy} x2={minTip.x} y2={minTip.y}
                    stroke="#333333" strokeWidth={size * 0.026} strokeLinecap="round"
                    filter="url(#handShadow)"
                    style={{ cursor: interactive ? 'grab' : 'default' }}
                    onMouseDown={interactive ? e => onHandMouseDown?.(e, 'minute') : undefined}
                    id="minute-hand"
                />

                {/* Second hand */}
                <line
                    x1={cx} y1={cy - size * 0.07} x2={secTip.x} y2={secTip.y}
                    stroke="#888888" strokeWidth={size * 0.013} strokeLinecap="round"
                    id="second-hand"
                />

                {/* Center pivot */}
                <circle cx={cx} cy={cy} r={size * 0.036} fill="#0A0A0A" />
                <circle cx={cx} cy={cy} r={size * 0.016} fill="#FFFFFF" />
            </svg>
        </div>
    )
}
