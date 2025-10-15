import React, { useState, useEffect } from 'react'
import Player from './components/Player'
import OverlayControls from './components/OverlayControls'
import { fetchOverlays, createOverlay } from './lib/api'

const API_BASE_URL = 'http://localhost:5000'

export default function App() {
  const [rtspUrl, setRtspUrl] = useState('')
  const [hlsUrl, setHlsUrl] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [overlays, setOverlays] = useState([])
  const [selectedOverlayId, setSelectedOverlayId] = useState(null)

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchOverlays()
        setOverlays(data)
      } catch (err) {
        console.error('Failed to fetch overlays', err)
        setError('Failed to load overlay settings.')
      }
    }
    load()
  }, [])

  const handleStartStream = async (e) => {
    e.preventDefault()
    if (!rtspUrl) {
      setError('Please enter an RTSP URL.')
      return
    }
    setIsLoading(true)
    setError('')
    setHlsUrl('')

    try {
      const response = await fetch(`${API_BASE_URL}/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rtsp_url: rtspUrl }),
      })
      if (!response.ok) throw new Error('Failed to start the stream on the server.')
      const data = await response.json()
      setHlsUrl(data.hls_url)
    } catch (err) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  const addOverlay = async (type) => {
    const newOverlay = {
      type,
      content: type === 'text' ? 'Sample Text' : 'https://placehold.co/150x50/png',
      x: 50, y: 50,
      width: type === 'text' ? 200 : 150,
      height: 50,
      fontSize: 24,
      color: '#FFFFFF'
    }

    try {
      const saved = await createOverlay(newOverlay)
      setOverlays(prev => [...prev, saved])
      setSelectedOverlayId(saved._id)
    } catch (err) {
      console.error('Failed to add overlay', err)
    }
  }

  const updateOverlayInState = (id, newProps) => {
    setOverlays(prev => prev.map(o => o._id === id ? { ...o, ...newProps } : o))
  }

  const deleteOverlay = (id) => {
    setOverlays(prev => prev.filter(o => o._id !== id))
    if (selectedOverlayId === id) setSelectedOverlayId(null)
  }

  const selectedOverlay = overlays.find(o => o._id === selectedOverlayId)

  return (
    <div className="app-root">
      <div className="container">
        <header className="header">
          <h1>Livestream Player</h1>
          <p>Enter an RTSP stream URL to begin.</p>
        </header>

        <main className="main-grid">
          <section className="player-section">
            <form onSubmit={handleStartStream} className="stream-form">
              <input value={rtspUrl} onChange={(e) => setRtspUrl(e.target.value)} placeholder="rtsp://your-stream-url" />
              <button type="submit" disabled={isLoading}>{isLoading ? 'Loading...' : 'Play Stream'}</button>
            </form>

            {error && <div className="error">{error}</div>}

            <div className="player-wrapper">
              <Player hlsUrl={hlsUrl} overlays={overlays} selectedOverlayId={selectedOverlayId} onSelectOverlay={setSelectedOverlayId} onUpdateOverlay={updateOverlayInState} />
            </div>
          </section>

          <aside className="controls-section">
            <OverlayControls
              overlays={overlays}
              selectedOverlay={selectedOverlay}
              onAddOverlay={addOverlay}
              onDeleteOverlay={() => deleteOverlay(selectedOverlay?._id)}
              onUpdateOverlayInState={updateOverlayInState}
              onUpdateSelected={(id) => setSelectedOverlayId(id)}
            />
          </aside>
        </main>
      </div>
    </div>
  )
}
