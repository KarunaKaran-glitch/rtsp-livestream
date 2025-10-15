import React, { useRef, useState, useEffect } from 'react'

const DraggableResizable = ({ id, children, x, y, width, height, onUpdate, onSelect, isSelected }) => {
  const nodeRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isResizing, setIsResizing] = useState(false)
  const [startPos, setStartPos] = useState({ x: 0, y: 0 })
  const [startSize, setStartSize] = useState({ width: 0, height: 0 })

  const handleMouseDownDrag = (e) => {
    e.stopPropagation()
    onSelect()
    setIsDragging(true)
    setStartPos({ x: e.clientX - x, y: e.clientY - y })
  }

  const handleMouseDownResize = (e) => {
    e.stopPropagation()
    onSelect()
    setIsResizing(true)
    setStartPos({ x: e.clientX, y: e.clientY })
    setStartSize({ width, height })
  }

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (isDragging && nodeRef.current) {
        const newX = e.clientX - startPos.x
        const newY = e.clientY - startPos.y
        onUpdate(id, { x: newX, y: newY })
      }
      if (isResizing) {
        const dx = e.clientX - startPos.x
        const dy = e.clientY - startPos.y
        onUpdate(id, { width: startSize.width + dx, height: startSize.height + dy })
      }
    }

    const handleMouseUp = () => {
      setIsDragging(false)
      setIsResizing(false)
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isDragging, isResizing, startPos, startSize, x, y, width, height, id, onUpdate])

  const borderStyle = isSelected ? '2px solid #007bff' : '2px dashed rgba(255, 255, 255, 0.5)'

  return (
    <div
      ref={nodeRef}
      onMouseDown={handleMouseDownDrag}
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: width,
        height: height,
        cursor: 'move',
        border: borderStyle,
        boxSizing: 'border-box',
      }}
    >
      {children}
      <div
        onMouseDown={handleMouseDownResize}
        style={{
          position: 'absolute',
          bottom: 0,
          right: 0,
          width: '15px',
          height: '15px',
          backgroundColor: isSelected ? '#007bff' : 'rgba(255, 255, 255, 0.5)',
          cursor: 'se-resize',
        }}
      />
    </div>
  )
}

export default DraggableResizable
