import { useEffect, useRef } from 'react'
import { useStore } from '../store/useStore'
import { fmtDate, ACT_LABELS, diasSinSesion } from '../lib/fitness'
import { Chart, LineElement, PointElement, LineController, CategoryScale, LinearScale, Filler, Tooltip } from 'chart.js'

Chart.register(LineElement, PointElement, LineController, CategoryScale, LinearScale, Filler, Tooltip)

const QUOTES = [
  "Precisión es el único camino a la excelencia.",
  "La constancia supera al talento.",
  "Cada repetición construye el resultado.",
  "El progreso requiere registro exacto.",
]

export default function Inicio({ showTab }) {
  const { DB, afiliadoIdx } = useStore()
  const a = DB[afiliadoIdx]
  const chartRef = useRef(null)
  const chartInstance = useRef(null)
  const now = new Date()
  const days = ['DOMINGO','LUNES','MARTES','MIÉRCOLES','JUEVES','VIERNES','SÁBADO']

  const objLabel = a.objPct === 0 ? 'Mantenimiento'
    : a.objPct > 0 ? `Superávit +${Math.round(a.objPct*100)}%`
    : `Déficit ${Math.round(a.objPct*100)}%`

  useEffect(() => {
    const med = a.antro.filter(m => m.ffmi > 0)
    if (!chartRef.current || !med.length) return

    if (chartInstance.current) chartInstance.current.destroy()

    const mf = { family: 'JetBrains Mono', size: 9 }
    chartInstance.current = new Chart(chartRef.current, {
      type: 'line',
      data: {
        labels: med.map(m => fmtDate(m.fecha)),
        datasets: [
          {
            data: med.map(m => m.ffmi),
            borderColor: '#D4AF37', backgroundColor: 'rgba(212,175,55,0.06)',
            tension: 0.3, fill: true, pointRadius: 5,
            pointBackgroundColor: '#D4AF37', pointBorderColor: '#0A0A0A', pointBorderWidth: 2,
          },
          { data: med.map(() => 18), borderColor: 'rgba(61,184,122,0.3)', backgroundColor: 'transparent', borderDash: [4,4], pointRadius: 0, tension: 0 },
          { data: med.map(() => 22), borderColor: 'rgba(212,175,55,0.2)', backgroundColor: 'transparent', borderDash: [4,4], pointRadius: 0, tension: 0 },
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { backgroundColor: '#181818', titleColor: '#D4AF37', bodyColor: '#A8A49E', borderColor: 'rgba(212,175,55,0.2)', borderWidth: 1, titleFont: mf, bodyFont: mf },
        },
        scales: {
          x: { grid: { display: false }, ticks: { font: mf, color: '#5C5854' } },
          y: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { font: mf, color: '#A8A49E' }, min: Math.max(0, Math.min(...med.map(m=>m.ffmi))-2), max: Math.max(...med.map(m=>m.ffmi))+2 },
        },
      }
    })
    return () => { chartInstance.current?.destroy() }
  }, [a.antro, afiliadoIdx])

  const lastSesion = a.sesiones.length ? a.sesiones.sort((x,y) => y.fecha.localeCompare(x.fecha))[0] : null

  return (
    <div className="sec">
      <div className="desk-2col">
        <div>
          {/* HERO */}
          <div className="card card-accent" style={{ marginBottom: 10, padding: '18px 18px 16px', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: -40, right: -40, width: 140, height: 140, borderRadius: '50%', background: 'radial-gradient(circle, rgba(212,175,55,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700, color: 'var(--ink-2)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 10 }}>
              [ {days[now.getDay()]} — {now.getDate()}.{String(now.getMonth()+1).padStart(2,'0')}.{now.getFullYear()} ]
            </div>
            <div className="t-display" style={{ marginBottom: 4 }}>
              Bienvenido, <span style={{ color: 'var(--gold)' }}>{a.nombre.split(' ')[0]}.</span>
            </div>
            <div className="t-small" style={{ color: 'var(--ink-1)' }}>
              {a.objetivo} · {a.nivel} · {ACT_LABELS[a.actividad] || ''}
            </div>
            <div className="rule" style={{ margin: '10px 0 8px' }} />
            <div className="t-small" style={{ color: 'var(--ink-2)', fontStyle: 'italic', fontSize: '0.8125rem' }}>
              "{QUOTES[afiliadoIdx % QUOTES.length]}"
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
              <div>
                <div className="t-label">Última sesión</div>
                <div className="t-mono" style={{ marginTop: 2, color: 'var(--ink-0)' }}>
                  {lastSesion ? `${fmtDate(lastSesion.fecha)} · ${lastSesion.dia}` : '—'}
                </div>
              </div>
              <button className="btn btn-sm btn-outline" onClick={() => showTab('edit-perfil')} aria-label="Editar perfil">
                <i className="ti ti-edit" />
              </button>
            </div>
          </div>

          {/* MACROS */}
          <div className="card card-accent">
            <div className="sh"><i className="ti ti-flame" /> Nutrición diaria · <span style={{ color: 'var(--gold)' }}>{objLabel}</span></div>
            <div className="metric-grid-4">
              {[
                { label: 'Kcal', val: a.calorias, gold: true },
                { label: 'Prot', val: a.proteina, unit: 'g' },
                { label: 'Carbs', val: a.carbs, unit: 'g' },
                { label: 'Grasas', val: a.grasas, unit: 'g' },
              ].map(({ label, val, unit, gold }) => (
                <div key={label} className="metric-cell">
                  <div className="t-label">{label}</div>
                  <div className={`metric-val ${gold ? 'gold' : ''}`}>
                    {val}<span style={{ fontSize: '0.75rem', color: 'var(--ink-2)' }}>{unit}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="t-label">Agua: {a.agua}L · TMB: {a.tmb} kcal · P:{a.protKg||'—'}g/kg</div>
          </div>

          {/* CUERPO STATS */}
          <div className="card">
            <div className="sh"><i className="ti ti-body-scan" /> Composición actual</div>
            <div className="metric-grid-4" style={{ marginBottom: 0 }}>
              {[
                { label: 'FFMI', val: a.ffmi, gold: true },
                { label: '% Grasa', val: a.pctGrasa ? a.pctGrasa+'%' : '—' },
                { label: 'Masa magra', val: a.masaMagra ? a.masaMagra+'kg' : '—' },
                { label: 'Kg grasa', val: a.kgGrasa ? a.kgGrasa+'kg' : '—' },
              ].map(({ label, val, gold }) => (
                <div key={label} className="metric-cell">
                  <div className="t-label">{label}</div>
                  <div className={`metric-val ${gold ? 'gold' : ''}`} style={{ fontSize: '1rem' }}>{val}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* FFMI CHART */}
        <div>
          <div className="card">
            <div className="sh"><i className="ti ti-chart-line" /> FFMI · Evolución</div>
            <div style={{ position: 'relative', width: '100%', height: 220 }}>
              {a.antro.filter(m => m.ffmi > 0).length > 0
                ? <canvas ref={chartRef} aria-label="Gráfica evolución FFMI" />
                : <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--ink-2)' }}>
                    [ SIN DATOS — agrega medición en Cuerpo ]
                  </div>
              }
            </div>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 8 }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--gold)' }}>ACTUAL: {a.ffmi}</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'rgba(61,184,122,0.6)' }}>— ATLÉTICO (18)</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'rgba(212,175,55,0.4)' }}>— AVANZADO (22)</span>
            </div>
          </div>

          {/* QUICK ACTIONS */}
          <div className="card">
            <div className="sh"><i className="ti ti-bolt" /> Acceso rápido</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <button className="btn btn-gold btn-full" onClick={() => showTab('sesion')}>
                <i className="ti ti-barbell" /> Registrar sesión
              </button>
              <button className="btn btn-outline btn-full" onClick={() => showTab('antro')}>
                <i className="ti ti-ruler" /> Nueva medición
              </button>
              <button className="btn btn-ghost btn-full" onClick={() => showTab('nutricion')}>
                <i className="ti ti-flame" /> Calcular macros
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
