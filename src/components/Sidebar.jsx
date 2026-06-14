import { useStore } from '../store/useStore'

export default function Sidebar({ tabs, activeTab, showTab, DB, afiliadoIdx, setAfiliadoIdx }) {
  const { syncStatus } = useStore()

  const syncLabels = {
    connecting: '● Conectando…',
    synced: '● Sincronizado',
    saving: '↑ Guardando…',
    offline: '◌ Solo local',
    error: '✕ Error sync',
  }
  const syncColors = {
    connecting: '#E09424', synced: '#3DB87A', saving: '#D4AF37',
    offline: '#5C5854', error: '#D94F4F',
  }

  const mainTabs     = tabs.filter(t => ['inicio','sesion'].includes(t.id))
  const analysisTabs = tabs.filter(t => ['nutricion','antro','cal'].includes(t.id))
  const mgmtTabs     = tabs.filter(t => ['editor','coach'].includes(t.id))

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="topbar-id">[ FitCoach Pro ]</div>
        <div className="topbar-unit">// UNIT · {DB[afiliadoIdx]?.nombre?.split(' ')[0]?.toUpperCase()}</div>
      </div>

      <nav className="sidebar-nav">
        <div className="sidebar-section-label">Principal</div>
        {mainTabs.map(t => (
          <div
            key={t.id}
            className={`sidebar-nav-item ${activeTab === t.id ? 'active' : ''}`}
            onClick={() => showTab(t.id)}
          >
            <i className={`ti ${t.icon}`} />
            {t.label}
          </div>
        ))}

        <div className="sidebar-divider" />
        <div className="sidebar-section-label">Análisis</div>
        {analysisTabs.map(t => (
          <div
            key={t.id}
            className={`sidebar-nav-item ${activeTab === t.id ? 'active' : ''}`}
            onClick={() => showTab(t.id)}
          >
            <i className={`ti ${t.icon}`} />
            {t.label}
          </div>
        ))}

        <div className="sidebar-divider" />
        <div className="sidebar-section-label">Gestión</div>
        {mgmtTabs.map(t => (
          <div
            key={t.id}
            className={`sidebar-nav-item ${activeTab === t.id ? 'active' : ''}`}
            onClick={() => showTab(t.id)}
          >
            <i className={`ti ${t.icon}`} />
            {t.label}
          </div>
        ))}
      </nav>

      <div className="sidebar-sync" style={{ color: syncColors[syncStatus] || syncColors.offline }}>
        {syncLabels[syncStatus] || syncLabels.offline}
      </div>

      <div className="sidebar-bottom">
        <div className="sidebar-afil-label">Afiliado activo</div>
        <select
          className="sidebar-afil-sel"
          value={afiliadoIdx}
          onChange={e => setAfiliadoIdx(parseInt(e.target.value))}
        >
          {DB.map((a, i) => (
            <option key={i} value={i}>{a.nombre.split(' ').slice(0, 2).join(' ')}</option>
          ))}
        </select>
      </div>
    </aside>
  )
}