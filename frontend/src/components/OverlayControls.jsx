import React from 'react'

export default function OverlayControls({ overlays, selectedOverlay, onAddOverlay, onDeleteOverlay, onUpdateOverlayInState, onUpdateSelected }) {
  const handleContentChange = (id, field, value) => {
    onUpdateOverlayInState(id, { [field]: value })
    // Fire-and-forget: the backend sync can be implemented in api helper
    fetch(`/overlays/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ [field]: value }) })
      .catch(err => console.error('Failed to update overlay', err))
  }

  return (
    <div className="controls">
      <h2>Overlay Controls</h2>
      <div className="buttons-row">
        <button onClick={() => onAddOverlay('text')}>Add Text</button>
        <button onClick={() => onAddOverlay('logo')}>Add Logo</button>
      </div>

      {selectedOverlay ? (
        <div className="editor">
          <h3>Edit Overlay</h3>
          <label>Content</label>
          <input value={selectedOverlay.content} onChange={(e) => handleContentChange(selectedOverlay._id, 'content', e.target.value)} />

          {selectedOverlay.type === 'text' && (
            <>
              <label>Font Size (px)</label>
              <input type="number" value={selectedOverlay.fontSize} onChange={(e) => handleContentChange(selectedOverlay._id, 'fontSize', parseInt(e.target.value, 10))} />

              <label>Color</label>
              <input type="color" value={selectedOverlay.color} onChange={(e) => handleContentChange(selectedOverlay._id, 'color', e.target.value)} />
            </>
          )}

          <button className="delete" onClick={onDeleteOverlay}>Delete Selected Overlay</button>
        </div>
      ) : (
        <div className="placeholder">Select an overlay to edit its properties, or add a new one.</div>
      )}
    </div>
  )
}
