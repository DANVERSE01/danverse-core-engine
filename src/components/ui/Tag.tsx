import { THEME } from '@/lib/constants'

interface TagProps {
  label: string
  color?: string
}

export function Tag({ label, color }: TagProps) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '2px 7px',
        borderRadius: 4,
        background: color ? `${color}18` : THEME.bgInput,
        border: `1px solid ${color ? `${color}35` : THEME.border}`,
        color: color ?? THEME.textSub,
        fontSize: 10.5,
        fontWeight: 500,
        letterSpacing: '0.04em',
        fontFamily: "'DM Mono', monospace",
      }}
    >
      {label}
    </span>
  )
}
