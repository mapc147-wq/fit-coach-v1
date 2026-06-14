import { useState, useEffect } from 'react'
import { useStore } from './store/useStore'
import Sidebar from './components/Sidebar'
import MobileNav from './components/MobileNav'
import SyncIndicator from './components/SyncIndicator'
import Inicio from './pages/Inicio'
import Sesion from './pages/Sesion'
import Nutricion from './pages/Nutricion'
import Cuerpo from './pages/Cuerpo'
import Calendario from './pages/Calendario'
import Coach from './pages/Coach'
import EditorSemana from './pages/EditorSemana'
import EditPerfil from './pages/EditPerfil'
import './styles/globals.css'

const TABS = [
  { id: 'inicio',    label: 'Inicio',     icon: 'ti-home',     navIdx: 0 },
  { id: 'sesion',    label: 'Sesión',     icon: 'ti-barbell',  navIdx: 1 },
  { id: 'nutricion', label: 'Nutrición',  icon: 'ti-flame',    navIdx: 2 },
  { id: 'antro',     label: 'Cuerpo',     icon: 'ti-ruler',    navIdx: 3 },
  { id: 'cal',       label: 'Cal.',       icon: 'ti-calendar', navIdx: 4 },
  { id: 'coach',     label: 'Coach',      icon: 'ti-users',    navIdx: 5 },
]

export default function App() {
  const [activeTab, setActiveTab] = useState('inicio')
  const { initSync, DB, afiliadoIdx, setAfiliadoIdx } = useStore()

  useEffect(() => {
    initSync()
  }, [])

  function showTab(id) {
    setActiveTab(id)
    window.scrollTo?.({ top: 0 })
    document.getElementById('scroll-area')?.scrollTo({ top: 0, behavior: 'instant' })
  }

  const tabProps = { showTab }

  return (
    <div className="app-shell">
      {/* DESKTOP SIDEBAR */}
      <Sidebar
        tabs={TABS}
        activeTab={activeTab}
        showTab={showTab}
        DB={DB}
        afiliadoIdx={afiliadoIdx}
        setAfiliadoIdx={setAfiliadoIdx}
      />

      {/* MAIN AREA */}
      <div className="app-main">
        {/* TOPBAR */}
        <header className="topbar">
          <div>
            <div className="topbar-id">[ FitCoach Pro ]</div>
            <div className="topbar-unit">// UNIT · {DB[afiliadoIdx]?.nombre?.split(' ')[0]?.toUpperCase()}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <SyncIndicator />
            <select
              className="afil-sel"
              value={afiliadoIdx}
              onChange={e => setAfiliadoIdx(parseInt(e.target.value))}
            >
              {DB.map((a, i) => (
                <option key={i} value={i}>{a.nombre.split(' ').slice(0, 2).join(' ')}</option>
              ))}
            </select>
          </div>
        </header>

        {/* SCROLL AREA */}
        <main className="scroll-area" id="scroll-area">
          {activeTab === 'inicio'    && <Inicio    {...tabProps} />}
          {activeTab === 'sesion'    && <Sesion    {...tabProps} />}
          {activeTab === 'nutricion' && <Nutricion {...tabProps} />}
          {activeTab === 'antro'     && <Cuerpo    {...tabProps} />}
          {activeTab === 'cal'       && <Calendario {...tabProps} />}
          {activeTab === 'coach'     && <Coach     {...tabProps} />}
          {activeTab === 'editor'    && <EditorSemana {...tabProps} />}
          {activeTab === 'edit-perfil' && <EditPerfil {...tabProps} />}
        </main>

        {/* MOBILE NAV */}
        <MobileNav tabs={TABS} activeTab={activeTab} showTab={showTab} />
      </div>
    </div>
  )
}
