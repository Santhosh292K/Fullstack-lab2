import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import HomePage from './pages/HomePage'
import PracticePage from './pages/PracticePage'
import SchedulePage from './pages/SchedulePage'
import { SnapshotProvider } from './context/SnapshotContext'
import GlobalSnapshotCapture from './components/GlobalSnapshotCapture'
import SnapshotModal from './components/SnapshotModal'
import './App.css'

function App() {
  return (
    <SnapshotProvider>
      <div className="app-wrapper">
        <Navbar />
        {/* Global drag-to-select capture overlay — renders only when active */}
        <GlobalSnapshotCapture />
        {/* Global snapshot preview modal — renders only when snapshot exists */}
        <SnapshotModal />
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/practice" element={<PracticePage />} />
            <Route path="/schedule" element={<SchedulePage />} />
          </Routes>
        </main>
      </div>
    </SnapshotProvider>
  )
}

export default App
