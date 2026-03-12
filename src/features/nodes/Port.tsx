import { useState, type MouseEvent } from 'react'
import type { PortDefinition, PortDataType } from '@/types'
import { PORT_COLORS } from '@/lib/constants'
import { canPortsConnect } from '@/lib/geometry'

interface PortProps {
  nodeId: string
  port: PortDefinition
  isOutput: boolean
  positionY: number
  onMouseDown: (e: MouseEvent, nodeId: string, portId: string, isOutput: boolean, portType: PortDataType) => void
  connActive: boolean
  connFromType: PortDataType
}

export function Port({ nodeId, port, isOutput, positionY, onMouseDown, connActive, connFromType }: PortProps) {
  const [hov, setHov] = useState(false)
  const portColor = PORT_COLORS[port.type] ?? PORT_COLORS.any
  const compatible = !connActive || canPortsConnect(connFromType, port.type)
  const size = hov ? 10 : 8

  return (
    <div
      style={{
        position: 'absolute',
        [isOutput ? 'right' : 'left']: -5,
        top: positionY,
        transform: 'translateY(-50%)',
        width: 20,
        height: 20,
        display: 'flex',
        alignItems: 'center',
        justifyContent: isOutput ? 'flex-end' : 'flex-start',
        cursor: 'crosshair',
        zIndex: 10,
      }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      onMouseDown={(e) => {
        e.stopPropagation()
        e.preventDefault()
        onMouseDown(e, nodeId, port.id, isOutput, port.type)
      }}
      data-pnode={nodeId}
      data-pid={port.id}
      data-pout={isOutput ? '1' : '0'}
    >
      <div
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          background: hov ? portColor : 'transparent',
          border: `2px solid ${compatible ? portColor : '#334155'}`,
          transition: 'all 0.1s',
          boxShadow: hov ? `0 0 8px ${portColor}` : 'none',
          opacity: compatible ? 1 : 0.3,
          pointerEvents: 'none',
        }}
        data-pnode={nodeId}
        data-pid={port.id}
        data-pout={isOutput ? '1' : '0'}
      />
    </div>
  )
}
