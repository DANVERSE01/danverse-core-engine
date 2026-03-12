import { useState, type ReactNode } from 'react'
import { THEME } from '@/lib/constants'

interface TooltipProps {
  label?: string
  children: ReactNode
  placement?: 'top' | 'bottom'
}

export function Tooltip({ label, children, placement = 'top' }: TooltipProps) {
  const [show, setShow] = useState(false)

  if (!label) return <>{children}</>

  return (
    <div
      style={{ position: 'relative', display: 'inline-flex' }}
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      {children}
      {show && (
        <div
          style={{
            position: 'absolute',
            ...(placement === 'top'
              ? { bottom: 'calc(100% + 6px)' }
              : { top: 'calc(100% + 6px)' }),
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(10,14,26,0.97)',
            border: `1px solid ${THEME.border}`,
            color: THEME.text,
            fontSize: 11,
            padding: '4px 8px',
            borderRadius: 5,
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
            zIndex: 9999,
            letterSpacing: '0.02em',
            fontFamily: "'DM Mono', monospace",
            boxShadow: `0 4px 12px ${THEME.shadow}`,
          }}
        >
          {label}
        </div>
      )}
    </div>
  )
}
