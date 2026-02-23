import { useEffect, useRef, useState, useCallback } from 'react'
import html2canvas from 'html2canvas'
import { useSnapshot } from '../context/SnapshotContext'
import './SnapshotCapture.css'

/**
 * GlobalSnapshotCapture
 * ─────────────────────
 * Custom drag-to-select area capture using html2canvas for crisp, clear images.
 * • Global S key (any page) opens selection mode
 * • User draws a rectangle over any area of the screen
 * • html2canvas captures the REAL DOM at devicePixelRatio scale — no blur artifacts
 * • The selection overlay itself is excluded from capture
 */
export default function GlobalSnapshotCapture() {
    const { capturing, openCapture, closeCapture, onCaptured } = useSnapshot()

    const overlayRef = useRef(null)
    const selectionRef = useRef(null)
    const startPos = useRef(null)
    const [selRect, setSelRect] = useState(null)
    const [isCapturing, setIsCapturing] = useState(false)

    // ── Global S key listener (all pages) ──
    useEffect(() => {
        const onKey = e => {
            const tag = document.activeElement?.tagName
            if (tag === 'INPUT' || tag === 'TEXTAREA') return
            if ((e.key === 's' || e.key === 'S') && !capturing) {
                e.preventDefault()
                openCapture()
            }
            if (e.key === 'Escape' && capturing) {
                closeCapture()
                setSelRect(null)
                startPos.current = null
            }
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [capturing, openCapture, closeCapture])

    // ── Mouse drag to draw selection ──
    const onMouseDown = useCallback((e) => {
        e.preventDefault()
        startPos.current = { x: e.clientX, y: e.clientY }
        setSelRect({ x: e.clientX, y: e.clientY, w: 0, h: 0 })
    }, [])

    const onMouseMove = useCallback((e) => {
        if (!startPos.current) return
        const x = Math.min(e.clientX, startPos.current.x)
        const y = Math.min(e.clientY, startPos.current.y)
        const w = Math.abs(e.clientX - startPos.current.x)
        const h = Math.abs(e.clientY - startPos.current.y)
        setSelRect({ x, y, w, h })
    }, [])

    const onMouseUp = useCallback(async (e) => {
        if (!startPos.current) return
        const x = Math.min(e.clientX, startPos.current.x)
        const y = Math.min(e.clientY, startPos.current.y)
        const w = Math.abs(e.clientX - startPos.current.x)
        const h = Math.abs(e.clientY - startPos.current.y)
        startPos.current = null
        setSelRect(null)

        // Ignore tiny accidental clicks
        if (w < 10 || h < 10) {
            closeCapture()
            return
        }

        setIsCapturing(true)

        // Temporarily hide the overlay so it doesn't appear in the screenshot
        if (overlayRef.current) overlayRef.current.style.display = 'none'

        try {
            const dpr = window.devicePixelRatio || 1
            const canvas = await html2canvas(document.body, {
                backgroundColor: null,
                scale: dpr,           // match screen pixel density for crispness
                useCORS: true,
                logging: false,
                x: x + window.scrollX,
                y: y + window.scrollY,
                width: w,
                height: h,
                windowWidth: document.documentElement.scrollWidth,
                windowHeight: document.documentElement.scrollHeight,
            })
            const dataUrl = canvas.toDataURL('image/png')
            onCaptured(dataUrl)
        } catch (err) {
            console.error('Snapshot failed:', err)
            closeCapture()
        } finally {
            setIsCapturing(false)
            if (overlayRef.current) overlayRef.current.style.display = ''
        }
    }, [closeCapture, onCaptured])

    if (!capturing) return null

    return (
        <div
            ref={overlayRef}
            className="capture-overlay"
            onMouseDown={onMouseDown}
            onMouseMove={onMouseMove}
            onMouseUp={onMouseUp}
        >
            {/* Instruction banner */}
            {!isCapturing && !selRect?.w && (
                <div className="capture-instructions">
                    <span>✂️</span>
                    <span><strong>Click and drag</strong> to select the area to capture</span>
                    <span className="capture-esc"><kbd>Esc</kbd> to cancel</span>
                </div>
            )}

            {/* Live selection rectangle */}
            {selRect && selRect.w > 0 && selRect.h > 0 && (
                <div
                    ref={selectionRef}
                    className="selection-rect"
                    style={{
                        left: selRect.x,
                        top: selRect.y,
                        width: selRect.w,
                        height: selRect.h,
                    }}
                >
                    <span className="selection-size">{Math.round(selRect.w)} × {Math.round(selRect.h)}</span>
                </div>
            )}

            {/* Processing indicator */}
            {isCapturing && (
                <div className="capture-instructions">
                    <span>⏳</span>
                    <span>Capturing…</span>
                </div>
            )}
        </div>
    )
}
