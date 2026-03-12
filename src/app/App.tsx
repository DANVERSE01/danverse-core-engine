import { useEffect, Component, type ReactNode, type ErrorInfo } from 'react'
import { useWorkspaceStore } from '@/stores/workspaceStore'
import { migrateFromLocalStorage } from '@/lib/idb'
import { HomeView }      from '@/features/workspace/HomeView'
import { CanvasView }    from '@/features/canvas/CanvasView'
import { ToastContainer } from '@/components/ui/Toast'
import { toast }         from '@/components/ui/Toast'
import { THEME }         from '@/lib/constants'

// ─────────────────────────────────────────────────────────────────────────────
// ErrorBoundary — wraps CanvasView so a crash in the canvas doesn't take down
// the entire app. Shows an in-app recovery UI instead of a blank white screen.
// ─────────────────────────────────────────────────────────────────────────────

interface EBState { hasError: boolean; error: Error | null }

class CanvasErrorBoundary extends Component<{ children: ReactNode }, EBState> {
  constructor(props: { children: ReactNode }) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): EBState {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[danverse] CanvasView crashed:', error, info.componentStack)
    toast('Canvas encountered an error. Your workspaces are safe — click "Go Back" to recover.', 'error')
  }

  handleReset = (): void => {
    this.setState({ hasError: false, error: null })
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        background: THEME.bg, gap: 16, padding: 40,
      }}>
        <div style={{ fontSize: 36, opacity: 0.2 }}>⚠</div>
        <div style={{ fontSize: 15, color: THEME.text, fontWeight: 600 }}>
          Canvas Crashed
        </div>
        <div style={{
          fontSize: 12, color: THEME.textMuted, textAlign: 'center',
          maxWidth: 420, lineHeight: 1.7,
        }}>
          An unexpected error occurred in the canvas. Your workspace data is
          safe in localStorage — click below to recover.
        </div>
        {this.state.error && (
          <pre style={{
            fontSize: 10, color: THEME.danger, background: `${THEME.danger}10`,
            border: `1px solid ${THEME.danger}30`, borderRadius: 6,
            padding: '8px 12px', maxWidth: 500, overflow: 'auto',
            fontFamily: "'DM Mono', monospace",
          }}>
            {this.state.error.message}
          </pre>
        )}
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={this.handleReset}
            style={{
              padding: '8px 18px', borderRadius: 7, cursor: 'pointer',
              background: THEME.accent, border: 'none',
              color: '#000', fontSize: 12, fontWeight: 600,
            }}
          >
            Try Again
          </button>
          <button
            onClick={() => {
              // Force close workspace so HomeView renders
              useWorkspaceStore.getState().closeWorkspace()
              this.setState({ hasError: false, error: null })
            }}
            style={{
              padding: '8px 18px', borderRadius: 7, cursor: 'pointer',
              background: THEME.bgCard, border: `1px solid ${THEME.border}`,
              color: THEME.text, fontSize: 12,
            }}
          >
            ← Go Back to Workspaces
          </button>
        </div>
      </div>
    )
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// App root
// ─────────────────────────────────────────────────────────────────────────────

export function App() {
  // Run IDB migration once on startup (no-op after first run)
  useEffect(() => { void migrateFromLocalStorage() }, [])

  const { activeWorkspace, initFromStorage } = useWorkspaceStore()

  useEffect(() => {
    initFromStorage()
  }, [initFromStorage])

  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      {activeWorkspace ? (
        <CanvasErrorBoundary>
          <CanvasView />
        </CanvasErrorBoundary>
      ) : (
        <HomeView />
      )}
      <ToastContainer />
    </div>
  )
}
