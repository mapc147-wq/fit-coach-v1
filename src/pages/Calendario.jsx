import { useState } from 'react'
import { useStore } from '../store/useStore'
import { fmtDate, today } from '../lib/fitness'

const MES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']
const DS  = ['DOM','LUN','MAR','MIÉ','JUE','VIE','SÁB']

export default function Calendario() {
  const { DB, afiliadoIdx } = useStore()
  const a = DB[afiliadoIdx]
  const [year, setYear] = useState(new Date().getFullYear())
  const [month, setMonth] = useState(new Date().getMonth())
  const [selDay, setSelDay] = useState(null)

  function nav(dir) {
    let m = month + dir, y = year
    if (m > 11) { m = 0; y++ }
    if (m < 0)  { m = 11; y-- }
    setMonth(m); setYear(y); setSelDay(null)
  }

  const sesMap = {}
  a.sesiones.forEach(s => { if (!sesMap[s.fecha]) sesMap[s.fecha] = []; sesMap[s.fecha].push(s) })

  const first = new Date(year, month, 1).getDay()
  const days  = new Date(year, month+1, 0).getDate()
  const prevD = new Date(year, month, 0).getDate()
  const td    = today()

  const cells = []
  for (let i = 0; i < first; i++) cells.push({ n: prevD - first + 1 + i, other: true })
  for (let d = 1; d <= days; d++) {
    const ds = `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`
    cells.push({ n: d, ds, hasSes: !!sesMap[ds], isToday: ds === td })
  }
  const rem = (7 - (cells.length % 7)) % 7
  for (let i = 1; i <= rem; i++) cells.push({ n: i, other: true })

  const mesSes = a.sesiones.filter(s => {
    const [y, m] = s.fecha.split('-')
    return parseInt(y) === year && parseInt(m) - 1 === month
  })
  const vT = mesSes.reduce((acc, s) =>
    acc + (s.ejercicios || []).reduce((b, e) =>
      b + (e.series || []).reduce((c, sr) => c + (sr.peso||0) * (sr.reps||0), 0), 0), 0)

  const selSes = selDay ? (sesMap[selDay] || []) : []

  return (
    <div className="sec">
      <div className="desk-cal">
        <div>
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
              <button className="btn btn-sm btn-ghost" style={{ width: 'auto' }} onClick={() => nav(-1)}><i className="ti ti-chevron-left" /></button>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1rem', fontWeight: 700 }}>{MES[month]} {year}</div>
              <button className="btn btn-sm btn-ghost" style={{ width: 'auto' }} onClick={() => nav(1)}><i className="ti ti-chevron-right" /></button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 2, marginTop: 5 }}>
              {DS.map(d => <div key={d} style={{ fontFamily: 'var(--font-mono)', fontSize: 8, color: 'var(--ink-2)', textAlign: 'center', padding: '2px 0', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>{d}</div>)}
              {cells.map((c, i) => (
                <div key={i}
                  onClick={() => c.ds && c.hasSes && setSelDay(c.ds)}
                  style={{
                    fontFamily: 'var(--font-mono)', fontSize: 11, textAlign: 'center', padding: '5px 2px', borderRadius: 'var(--rsm)', minHeight: 28, fontWeight: 500, cursor: c.hasSes ? 'pointer' : 'default', transition: 'background 0.1s',
                    color: c.other ? 'var(--ink-3)' : c.hasSes ? '#0A0A0A' : c.isToday ? 'var(--gold)' : 'var(--ink-1)',
                    background: c.hasSes ? 'var(--gold)' : c.isToday ? 'var(--g10)' : 'transparent',
                    border: c.isToday ? '1px solid var(--rhi)' : '1px solid transparent',
                  }}>
                  {c.n}
                  {c.hasSes && <span style={{ display: 'block', fontSize: 7 }}>{sesMap[c.ds].length}</span>}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 14, marginTop: 8 }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-2)', display: 'flex', alignItems: 'center', gap: 5 }}><span style={{ width: 8, height: 8, borderRadius: 1, background: 'var(--gold)', display: 'inline-block' }} />CON SESIÓN</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-2)', display: 'flex', alignItems: 'center', gap: 5 }}><span style={{ width: 8, height: 8, borderRadius: 1, background: 'var(--g10)', border: '1px solid var(--rhi)', display: 'inline-block' }} />HOY</span>
            </div>
          </div>
          <div className="card">
            <div className="sh"><i className="ti ti-chart-bar" /> Estadísticas del mes</div>
            <div className="metric-grid-4">
              {[{l:'Sesiones',v:mesSes.length},{l:'Días',v:new Set(mesSes.map(s=>s.fecha)).size},{l:'Volumen',v:(vT/1000).toFixed(1)+'t'},{l:'Rutinas',v:new Set(mesSes.map(s=>s.dia)).size}].map(({l,v})=>(
                <div key={l} className="metric-cell"><div className="t-label">{l}</div><div className="metric-val" style={{fontSize:'1rem'}}>{v}</div></div>
              ))}
            </div>
          </div>
        </div>
        <div>
          {selSes.length > 0 && (
            <div className="card card-accent">
              {selSes.map((s, i) => (
                <div key={i} style={{ marginBottom: 10 }}>
                  <div className="t-mono" style={{ color: 'var(--gold)', marginBottom: 5 }}>[ {s.dia} · {fmtDate(s.fecha)} ]</div>
                  {(s.ejercicios || []).map((e, j) => (
                    <div key={j} style={{ marginBottom: 6 }}>
                      <div className="t-title" style={{ fontSize: '0.875rem' }}>{e.nombre}</div>
                      <div className="t-label" style={{ marginTop: 2 }}>
                        {(e.series || []).map((sr, k) => `S${k+1}:${sr.peso?sr.peso+'kg×':''}${sr.reps}${e.tipo==='tiempo'?'s':'r'}${sr.notas?' ('+sr.notas+')':''}`).join(' · ')}
                      </div>
                    </div>
                  ))}
                  {s.notas && <div className="t-small" style={{ color: 'var(--gold)', fontStyle: 'italic', marginTop: 4 }}>"{s.notas}"</div>}
                </div>
              ))}
            </div>
          )}
          {!selDay && (
            <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
              <div className="t-label" style={{ marginBottom: 6 }}>Selecciona un día con sesión</div>
              <div className="t-small">Los días en dorado tienen sesiones registradas</div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
