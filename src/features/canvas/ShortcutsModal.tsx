import { THEME } from '@/lib/constants'
import { Modal } from '@/components/ui/Modal'

interface ShortcutsModalProps {
  onClose: () => void
}

const SECTIONS = [
  {
    title: 'Navigation',
    items: [
      ['Pan canvas', 'Middle mouse / Alt + drag'],
      ['Zoom in / out', 'Scroll wheel'],
      ['Fit all nodes', 'F'],
      ['Auto layout', 'Toolbar'],
    ],
  },
  {
    title: 'Selection',
    items: [
      ['Select all', '⌘A'],
      ['Box select', 'Drag on canvas'],
      ['Multi-select', 'Shift + click'],
      ['Deselect', 'Escape'],
    ],
  },
  {
    title: 'Editing',
    items: [
      ['Undo', '⌘Z'],
      ['Redo', '⌘⇧Z'],
      ['Duplicate selected', '⌘D'],
      ['Delete selected', 'Delete / Backspace'],
      ['Edit node content', 'Double-click'],
    ],
  },
  {
    title: 'Tools',
    items: [
      ['Command palette', '⌘K'],
      ['Keyboard shortcuts', '?'],
      ['Context menu', 'Right-click canvas'],
      ['Connect nodes', 'Drag from port'],
      ['Delete edge', 'Click edge (hover first)'],
    ],
  },
]

export function ShortcutsModal({ onClose }: ShortcutsModalProps) {
  return (
    <Modal title="Keyboard Shortcuts" onClose={onClose} width={480}>
      <div style={{ padding: '16px 20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {SECTIONS.map(({ title, items }) => (
          <div key={title}>
            <div style={{ fontSize: 9.5, color: THEME.accent, letterSpacing: '0.1em', marginBottom: 10, fontFamily: "'DM Mono', monospace", textTransform: 'uppercase' }}>
              {title}
            </div>
            {items.map(([action, key]) => (
              <div key={action} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7, gap: 8 }}>
                <span style={{ fontSize: 11.5, color: THEME.textSub }}>{action}</span>
                <kbd style={{ fontSize: 9.5, color: THEME.textMuted, background: THEME.bgInput, border: `1px solid ${THEME.border}`, borderRadius: 4, padding: '2px 7px', fontFamily: "'DM Mono', monospace", whiteSpace: 'nowrap', flexShrink: 0 }}>
                  {key}
                </kbd>
              </div>
            ))}
          </div>
        ))}
      </div>
      <div style={{ padding: '10px 20px', borderTop: `1px solid ${THEME.border}`, fontSize: 10.5, color: THEME.textMuted, lineHeight: 1.6 }}>
        All data is stored locally in your browser. No cloud, no account, no internet required.
      </div>
    </Modal>
  )
}
