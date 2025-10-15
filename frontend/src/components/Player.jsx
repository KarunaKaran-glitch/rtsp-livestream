import React from 'react'
import ReactPlayer from 'react-player'
import DraggableResizable from './DraggableResizable'

export default function Player({ hlsUrl, overlays, selectedOverlayId, onSelectOverlay, onUpdateOverlay }) {
  return (
    <div className="player-container">
      {hlsUrl ? (
        <ReactPlayer
          url={hlsUrl}
          playing={true}
          controls={true}
          width="100%"
          height="100%"
          config={{ file: { forceHLS: true } }}
        />
      ) : (
        <div className="placeholder">Stream will appear here</div>
      )}

      {overlays.map(overlay => (
        <DraggableResizable
          key={overlay._id}
          id={overlay._id}
          x={overlay.x}
          y={overlay.y}
          width={overlay.width}
          height={overlay.height}
          onUpdate={onUpdateOverlay}
          onSelect={() => onSelectOverlay(overlay._id)}
          isSelected={selectedOverlayId === overlay._id}
        >
          {overlay.type === 'text' ? (
            <div style={{ fontSize: `${overlay.fontSize}px`, color: overlay.color, width: '100%', height: '100%', overflow: 'hidden', whiteSpace: 'pre-wrap' }}>
              {overlay.content}
            </div>
          ) : (
            <img src={overlay.content} alt="Overlay" style={{ width: '100%', height: '100%', objectFit: 'contain' }} draggable="false" />
          )}
        </DraggableResizable>
      ))}
    </div>
  )
}
