/* eslint-disable react-refresh/only-export-components */
import { useEffect, useState } from 'react'
import { THEME } from '@/lib/constants'

// ─────────────────────────────────────────────────────────────────────────────
// Minimal toast system — no library, fully local
// ─────────────────────────────────────────────────────────────────────────────

export type ToastKind = 'success' | 'error' | 'info' | 'warning'

export interface ToastMessage {
  id: string
  message: string
  kind: ToastKind
}

let _listeners: ((t: ToastMessage) => void)[] = []

export function toast(message: string, kind: ToastKind = 'info') {
  const id = Math.random().toString(36).slice(2)
  _listeners.forEach((fn) => fn({ id, message, kind }))
}

interface ToastItemProps {
  toast: ToastMessage
  onRemove: (id: string) => void
}

function ToastItem({ toast: t, onRemove }: ToastItemProps) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true))
    const timer = setTimeout(() => {
      setVisible(false)
      setTimeout(() => onRemove(t.id), 250)
    }, 2200)
    return () => clearTimeout(timer)
  }, [t.id, onRemove])

  const borderColor = t.kind === 'success' ? THEME.accent : t.kind === 'error' ? THEME.danger : t.kind === 'warning' ? THEME.warning : THEME.textMuted

  return (
    <div
      style={{
        padding: '8px 14px',
        background: THEME.bgPanel,
        border: `1px solid ${borderColor}40`,
        borderRadius: 8,
        fontSize: 12,
        color: THEME.textSub,
        boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
        transform: visible ? 'translateY(0)' : 'translateY(8px)',
        opacity: visible ? 1 : 0,
        transition: 'transform 0.2s ease, opacity 0.2s ease',
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        fontFamily: "'DM Mono', monospace",
        letterSpacing: '0.02em',
        whiteSpace: 'nowrap',
      }}
    >
      <span style={{ color: borderColor, fontSize: 10 }}>
        {t.kind === 'success' ? '✓' : t.kind === 'error' ? '✕' : t.kind === 'warning' ? '⚠' : '·'}
      </span>
      {t.message}
    </div>
  )
}

export function ToastContainer() {
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  useEffect(() => {
    const handler = (t: ToastMessage) => setToasts((prev) => [...prev, t])
    _listeners.push(handler)
    return () => {
      _listeners = _listeners.filter((fn) => fn !== handler)
    }
  }, [])

  const remove = (id: string) => setToasts((prev) => prev.filter((t) => t.id !== id))

  if (toasts.length === 0) return null

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 24,
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        alignItems: 'center',
        zIndex: 99999,
        pointerEvents: 'none',
      }}
    >
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onRemove={remove} />
      ))}
    </div>
  )
}
