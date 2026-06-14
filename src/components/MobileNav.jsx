export default function MobileNav({ tabs, activeTab, showTab }) {
  const navTabs = tabs.filter(t => t.navIdx !== undefined)
  const activeIdx = navTabs.findIndex(t => t.id === activeTab)
  const pct = activeIdx >= 0 ? (activeIdx / navTabs.length * 100) : 0
  const w = 100 / navTabs.length

  return (
    <nav className="mobile-nav">
      <div
        className="mobile-nav-indicator"
        style={{ left: `${pct}%`, width: `${w}%` }}
      />
      {navTabs.map(t => (
        <button
          key={t.id}
          className={`mobile-nav-btn ${activeTab === t.id ? 'active' : ''}`}
          onClick={() => showTab(t.id)}
          aria-label={t.label}
        >
          <i className={`ti ${t.icon}`} />
          {t.label}
        </button>
      ))}
    </nav>
  )
}
