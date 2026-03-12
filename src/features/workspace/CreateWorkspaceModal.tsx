import { useState } from 'react'
import { THEME, WORKSPACE_COLORS } from '@/lib/constants'
import { Modal } from '@/components/ui/Modal'

interface CreateWorkspaceModalProps {
  onClose: () => void
  onCreate: (name: string, description: string, color: string) => void
}

export function CreateWorkspaceModal({ onClose, onCreate }: CreateWorkspaceModalProps) {
  const [name, setName] = useState('')
  const [desc, setDesc] = useState('')
  const [color, setColor] = useState<string>(WORKSPACE_COLORS[0])

  const handleCreate = () => {
    if (!name.trim()) return
    onCreate(name.trim(), desc.trim(), color)
  }

  const inputStyle = {
    width: '100%',
    background: THEME.bgInput,
    border: `1px solid ${THEME.border}`,
    borderRadius: 7,
    color: THEME.text,
    fontSize: 13,
    padding: '9px 12px',
    outline: 'none',
    boxSizing: 'border-box' as const,
    fontFamily: 'inherit',
  }

  return (
    <Modal title="New Workspace" onClose={onClose} width={420}>
      <div style={{ padding: 20 }}>
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 10, color: THEME.textMuted, letterSpacing: '0.08em', marginBottom: 6, fontFamily: "'DM Mono',monospace" }}>
            WORKSPACE NAME
          </div>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleCreate() }}
            placeholder="My workflow…"
            autoFocus
            style={inputStyle}
          />
        </div>

        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 10, color: THEME.textMuted, letterSpacing: '0.08em', marginBottom: 6, fontFamily: "'DM Mono',monospace" }}>
            DESCRIPTION
          </div>
          <input
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="Optional description…"
            style={inputStyle}
          />
        </div>

        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 10, color: THEME.textMuted, letterSpacing: '0.08em', marginBottom: 8, fontFamily: "'DM Mono',monospace" }}>
            COLOR
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {WORKSPACE_COLORS.map((c) => (
              <div
                key={c}
                onClick={() => setColor(c)}
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: '50%',
                  background: c,
                  cursor: 'pointer',
                  border: `2px solid ${color === c ? THEME.text : 'transparent'}`,
                  transition: 'border-color 0.15s',
                  boxShadow: color === c ? `0 0 8px ${c}` : 'none',
                }}
              />
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button
            onClick={onClose}
            style={{
              padding: '6px 14px', borderRadius: 7,
              border: `1px solid ${THEME.border}`, background: 'transparent',
              color: THEME.textSub, cursor: 'pointer', fontSize: 12.5, fontFamily: 'inherit',
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={!name.trim()}
            style={{
              padding: '6px 14px', borderRadius: 7,
              border: `1px solid ${THEME.accent}`, background: THEME.accent,
              color: '#000', cursor: name.trim() ? 'pointer' : 'not-allowed',
              fontSize: 12.5, fontWeight: 600, fontFamily: 'inherit',
              opacity: name.trim() ? 1 : 0.4,
            }}
          >
            Create Workspace
          </button>
        </div>
      </div>
    </Modal>
  )
}
