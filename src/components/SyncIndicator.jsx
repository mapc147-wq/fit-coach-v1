import { useStore } from '../store/useStore'

const STATUS = {
  connecting: { txt: '● SYNC…',  color: '#E09424', bg: 'rgba(224,148,36,.15)', bdr: 'rgba(224,148,36,.3)' },
  synced:     { txt: '● SYNC',   color: '#3DB87A', bg: 'rgba(61,184,122,.12)', bdr: 'rgba(61,184,122,.25)' },
  saving:     { txt: '↑ SAVING', color: '#D4AF37', bg: 'rgba(212,175,55,.12)', bdr: 'rgba(212,175,55,.25)' },
  offline:    { txt: '◌ LOCAL',  color: '#5C5854', bg: 'rgba(255,255,255,.05)', bdr: 'rgba(255,255,255,.08)' },
  error:      { txt: '✕ ERROR',  color: '#D94F4F', bg: 'rgba(217,79,79,.12)', bdr: 'rgba(217,79,79,.25)' },
}

export default function SyncIndicator() {
  const { syncStatus, initSync } = useStore()
  const s = STATUS[syncStatus] || STATUS.offline

  return (
    <div
      onClick={() => initSync()}
      title="Clic para sincronizar"
      style={{
        fontFamily: 'JetBrains Mono, monospace',
        fontSize: 9, fontWeight: 700,
        letterSpacing: '0.08em', textTransform: 'uppercase',
        padding: '3px 8px', borderRadius: 2,
        background: s.bg, color: s.color,
        border: `1px solid ${s.bdr}`,
        cursor: 'pointer', transition: 'all 0.3s',
        userSelect: 'none',
      }}
    >
      {s.txt}
    </div>
  )
}
