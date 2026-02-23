import { createContext, useContext, useState, useCallback } from 'react'

const SnapshotContext = createContext(null)

export function SnapshotProvider({ children }) {
    const [snapshot, setSnapshot] = useState(null)   // base64 data URL
    const [capturing, setCapturing] = useState(false)  // drag-select mode active

    const openCapture = useCallback(() => setCapturing(true), [])
    const closeCapture = useCallback(() => setCapturing(false), [])

    const onCaptured = useCallback((src) => {
        setCapturing(false)
        setSnapshot(src)
    }, [])

    const clearSnapshot = useCallback(() => setSnapshot(null), [])

    return (
        <SnapshotContext.Provider value={{ snapshot, capturing, openCapture, closeCapture, onCaptured, clearSnapshot }}>
            {children}
        </SnapshotContext.Provider>
    )
}

export function useSnapshot() {
    const ctx = useContext(SnapshotContext)
    if (!ctx) throw new Error('useSnapshot must be used inside <SnapshotProvider>')
    return ctx
}
