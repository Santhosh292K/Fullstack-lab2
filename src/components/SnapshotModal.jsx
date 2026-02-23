import { useEffect } from 'react'
import { useSnapshot } from '../context/SnapshotContext'
import './SnapshotModal.css'

export default function SnapshotModal() {
    const { snapshot, clearSnapshot } = useSnapshot()

    // Escape to close
    useEffect(() => {
        if (!snapshot) return
        const onKey = e => { if (e.key === 'Escape') clearSnapshot() }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [snapshot, clearSnapshot])

    if (!snapshot) return null

    return (
        <div className="snapshot-overlay" onClick={clearSnapshot}>
            <div className="snapshot-modal" onClick={e => e.stopPropagation()}>
                <div className="snapshot-modal-header">
                    <span>📸 Snapshot Preview</span>
                    <button className="modal-close-btn" onClick={clearSnapshot} aria-label="Close">✕</button>
                </div>

                <div className="snapshot-modal-body">
                    <img src={snapshot} alt="Captured snapshot" className="snapshot-preview-img" />
                </div>

                <div className="snapshot-modal-footer">
                    <p className="snapshot-hint">Select an area, save or close!</p>
                    <div className="snapshot-modal-actions">
                        <a href={snapshot} download="snapshot.png" className="btn btn-primary">
                            ⬇️ Download PNG
                        </a>
                        <button className="btn btn-ghost" onClick={clearSnapshot}>Close</button>
                    </div>
                </div>
            </div>
        </div>
    )
}
