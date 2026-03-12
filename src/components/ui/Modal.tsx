import { type ReactNode } from 'react'
import { THEME } from '@/lib/constants'
import { IconBtn } from './IconBtn'

interface ModalProps {
  title: string
  children: ReactNode
  onClose: () => void
  width?: number
}

export function Modal({ title, children, onClose, width = 480 }: ModalProps) {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9000,
        background: THEME.overlay,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backdropFilter: 'blur(4px)',
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: THEME.bgPanel,
          border: `1px solid ${THEME.border}`,
          borderRadius: 14,
          width,
          maxWidth: 'calc(100vw - 40px)',
          boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 20px',
            borderBottom: `1px solid ${THEME.border}`,
          }}
        >
          <span
            style={{
              color: THEME.text,
              fontSize: 14,
              fontWeight: 600,
              letterSpacing: '-0.01em',
            }}
          >
            {title}
          </span>
          <IconBtn icon="✕" onClick={onClose} small />
        </div>
        {children}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────

interface ConfirmModalProps {
  message: string
  onConfirm: () => void
  onCancel: () => void
  confirmLabel?: string
  variant?: 'danger' | 'primary'
}

export function ConfirmModal({ message, onConfirm, onCancel, confirmLabel = 'Confirm', variant = 'danger' }: ConfirmModalProps) {
  return (
    <Modal title="Confirm Action" onClose={onCancel} width={380}>
      <div style={{ padding: 20 }}>
        <p
          style={{
            color: THEME.textSub,
            fontSize: 13,
            marginBottom: 20,
            lineHeight: 1.6,
          }}
        >
          {message}
        </p>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button
            onClick={onCancel}
            style={{
              padding: '6px 14px', borderRadius: 7, border: `1px solid ${THEME.border}`,
              background: 'transparent', color: THEME.textSub, cursor: 'pointer',
              fontSize: 12.5, fontFamily: 'inherit',
            }}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            style={{
              padding: '6px 14px', borderRadius: 7,
              border: `1px solid ${variant === 'danger' ? THEME.danger : THEME.accent}`,
              background: 'transparent',
              color: variant === 'danger' ? THEME.danger : THEME.accent,
              cursor: 'pointer', fontSize: 12.5, fontFamily: 'inherit', fontWeight: 600,
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  )
}
