import { useState, useRef, useEffect } from 'react'
import { useStore } from '../store/useStore'
import { calcPesoSugerido, calcRepsSugeridas, getHistorialSerie, calcRM1, fmtDate, today } from '../lib/fitness'
import { Chart, LineElement, PointElement, LineController, CategoryScale, LinearScale, Filler, Tooltip } from 'chart.js'

Chart.register(LineElement, PointElement, LineController, CategoryScale, LinearScale, Filler, Tooltip)

export default function Sesion() {
  const { DB, afiliadoIdx, updateAfiliado } = useStore()
  const a = DB[afiliadoIdx]
  const dias = Object.keys(a.plan)

  const [dia, setDia] = useState(dias[0] || '')
  const [fecha, setFecha] = useState(today())
  const [rpsMin, setRpsMin] = useState(6)
  const [rpsMax, setRpsMax] = useState(10)
  const [notasGenerales, setNotasGenerales] = useState('')
  const [seriesData, setSeriesData] = useState({}) // {ejIdx: [{peso, reps, notas}]}
  const [openEj, setOpenEj] = useState({})
  const [timerSeg, setTimerSeg] = useState(120)
  const [timerMax, setTimerMax] = useState(120)
  const [timerRunning, setTimerRunning] = useState(false)
  const timerRef = useRef(null)

  const ejs = a.plan[dia] || []

  // Init series when dia or afiliado changes
  useEffect(() => {
    const init = {}
    ejs.forEach((e, idx) => {
      const pSug = e.tipo === 'reps' ? calcPesoSugerido(a.sesiones, e.ej, dia, rpsMin, rpsMax, e.prog, e.rm) : 0
      const rSug = e.tipo === 'reps' ? calcRepsSugeridas(a.sesiones, e.ej, dia, rpsMin, rpsMax) : 60
      init[idx] = [
        { peso: pSug, reps: rSug, notas: '' },
        { peso: pSug, reps: rSug, notas: '' },
        { peso: pSug, reps: rSug, notas: '' },
      ]
    })
    setSeriesData(init)
    setOpenEj({})
    if (ejs.length) {
      const seg = (parseInt(ejs[0].desc) || 2) * 60
      setTimerSeg(seg); setTimerMax(seg)
    }
  }, [dia, afiliadoIdx])

  // Timer
  useEffect(() => {
    if (timerRunning) {
      timerRef.current = setInterval(() => {
        setTimerSeg(s => { if (s <= 1) { clearInterval(timerRef.current); setTimerRunning(false); return 0 } return s - 1 })
      }, 1000)
    }
    return () => clearInterval(timerRef.current)
  }, [timerRunning])

  function toggleEj(idx) { setOpenEj(p => ({ ...p, [idx]: !p[idx] })) }

  function updateSerie(ejIdx, sIdx, field, val) {
    setSeriesData(p => {
      const copy = { ...p }
      copy[ejIdx] = copy[ejIdx].map((s, i) => i === sIdx ? { ...s, [field]: val } : s)
      return copy
    })
  }

  function addSerie(ejIdx) {
    const e = ejs[ejIdx]
    const pSug = e.tipo === 'reps' ? calcPesoSugerido(a.sesiones, e.ej, dia, rpsMin, rpsMax, e.prog, e.rm) : 0
    const rSug = e.tipo === 'reps' ? calcRepsSugeridas(a.sesiones, e.ej, dia, rpsMin, rpsMax) : 60
    setSeriesData(p => ({ ...p, [ejIdx]: [...(p[ejIdx]||[]), { peso: pSug, reps: rSug, notas: '' }] }))
  }

  function guardar() {
    const ejerciciosSesion = ejs.map((e, idx) => ({
      nombre: e.ej, tipo: e.tipo || 'reps',
      series: (seriesData[idx] || []).filter(s => s.reps > 0 || s.peso > 0)
    })).filter(e => e.series.length)
    if (!ejerciciosSesion.length) return
    updateAfiliado(a => ({
      sesiones: [{ fecha, dia, ejercicios: ejerciciosSesion, notas: notasGenerales }, ...a.sesiones]
    }))
    setNotasGenerales('')
  }

  const timerM = Math.floor(timerSeg / 60)
  const timerS = timerSeg % 60
  const timerPct = timerMax > 0 ? timerSeg / timerMax : 0
  const timerColor = timerSeg <= 10 ? '#D94F4F' : timerSeg <= 30 ? '#E09424' : '#D4AF37'
  const arcOffset = 233 * (1 - timerPct)

  return (
    <div className="sec">
      <div className="desk-ses">
        {/* LEFT PANEL */}
        <div className="desk-ses-left">
          <div className="card">
            <div className="sh"><i className="ti ti-calendar" /> Registro de sesión</div>
            <div className="row-2">
              <div>
                <div className="form-label">Fecha</div>
                <input className="form-input" type="date" value={fecha} onChange={e => setFecha(e.target.value)} />
              </div>
              <div>
                <div className="form-label">Día</div>
                <select className="form-input" value={dia} onChange={e => setDia(e.target.value)}>
                  {dias.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
            </div>
            <div style={{ background: 'rgba(61,184,122,0.05)', border: '1px solid rgba(61,184,122,0.15)', borderRadius: 'var(--rmd)', padding: '10px 12px', marginTop: 10 }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.625rem', fontWeight: 700, color: 'rgba(61,184,122,0.8)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6 }}>[ RANGO DE PROGRESIÓN ]</div>
              <div className="range-row">
                <label>Mín. reps</label>
                <input type="range" min={3} max={12} value={rpsMin} step={1} onChange={e => setRpsMin(+e.target.value)} />
                <span>{rpsMin}</span>
              </div>
              <div className="range-row">
                <label>Máx. reps</label>
                <input type="range" min={4} max={20} value={rpsMax} step={1} onChange={e => setRpsMax(+e.target.value)} />
                <span>{rpsMax}</span>
              </div>
            </div>
          </div>

          {/* TIMER */}
          {ejs.length > 0 && (
            <div className="card">
              <div className="sh"><i className="ti ti-clock" /> Descanso</div>
              <div style={{ textAlign: 'center', padding: '4px 0' }}>
                <svg width={90} height={90} viewBox="0 0 90 90" style={{ display: 'block', margin: '0 auto' }}>
                  <circle cx={45} cy={45} r={37} fill="none" stroke="var(--bg-4)" strokeWidth={5} />
                  <circle cx={45} cy={45} r={37} fill="none" stroke={timerColor} strokeWidth={5}
                    strokeLinecap="round" strokeDasharray={233} strokeDashoffset={arcOffset}
                    transform="rotate(-90 45 45)" style={{ transition: 'stroke-dashoffset 0.5s, stroke 0.3s' }} />
                  <text x={45} y={50} textAnchor="middle" fontSize={17} fontWeight={700} fill="#F0EDE8" fontFamily="JetBrains Mono, monospace">
                    {timerM}:{String(timerS).padStart(2,'0')}
                  </text>
                </svg>
                <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 10 }}>
                  <button className="btn btn-sm btn-gold" onClick={() => setTimerRunning(r => !r)} style={{ width: 'auto', padding: '7px 18px' }}>
                    {timerRunning ? 'Pausar' : timerSeg === 0 ? 'Iniciar' : 'Continuar'}
                  </button>
                  <button className="btn btn-sm btn-ghost" onClick={() => { clearInterval(timerRef.current); setTimerRunning(false); setTimerSeg(timerMax) }} style={{ width: 'auto', padding: '7px 14px' }}>Reset</button>
                </div>
              </div>
            </div>
          )}

          {/* NOTAS + GUARDAR */}
          {ejs.length > 0 && (
            <div className="card">
              <div className="sh"><i className="ti ti-pencil" /> Notas generales</div>
              <textarea className="form-input" value={notasGenerales} onChange={e => setNotasGenerales(e.target.value)} placeholder="Sensaciones, técnica, ajustes..." />
              <button className="btn btn-gold btn-full" style={{ marginTop: 10 }} onClick={guardar}>
                <i className="ti ti-device-floppy" /> Guardar sesión
              </button>
            </div>
          )}
        </div>

        {/* RIGHT: EJERCICIOS */}
        <div>
          {ejs.map((e, idx) => (
            <EjercicioBloque
              key={idx}
              ej={e} idx={idx}
              open={!!openEj[idx]}
              onToggle={() => toggleEj(idx)}
              series={seriesData[idx] || []}
              onUpdateSerie={(sIdx, field, val) => updateSerie(idx, sIdx, field, val)}
              onAddSerie={() => addSerie(idx)}
              sesiones={a.sesiones}
              dia={dia}
              rpsMin={rpsMin} rpsMax={rpsMax}
            />
          ))}
          {ejs.length === 0 && (
            <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
              <div className="t-label" style={{ marginBottom: 8 }}>Sin ejercicios para este día</div>
              <div className="t-small">Ve a Coach → Editar para agregar ejercicios</div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function EjercicioBloque({ ej, idx, open, onToggle, series, onUpdateSerie, onAddSerie, sesiones, dia, rpsMin, rpsMax }) {
  const esTiempo = ej.tipo === 'tiempo'
  const pSug = esTiempo ? 0 : calcPesoSugerido(sesiones, ej.ej, dia, rpsMin, rpsMax, ej.prog, ej.rm)
  const rSug = esTiempo ? 60 : calcRepsSugeridas(sesiones, ej.ej, dia, rpsMin, rpsMax)

  return (
    <div className={`ej-bloque ${open ? 'open' : ''}`} style={{ background: 'var(--bg-2)', border: `1px solid ${open ? 'var(--rhi)' : 'var(--rule)'}`, borderRadius: 'var(--rlg)', marginBottom: 8, overflow: 'hidden', transition: 'border-color 0.15s' }}>
      <div
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 15px', cursor: 'pointer', gap: 10, transition: 'background 0.12s' }}
        onClick={onToggle}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: '0.9375rem', fontWeight: 700, color: open ? 'var(--gold)' : 'var(--ink-0)', transition: 'color 0.15s' }}>{ej.ej}</div>
            {esTiempo && <span className="badge badge-amber">Tiempo</span>}
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.625rem', color: 'var(--ink-2)', marginTop: 2, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            RM {ej.rm}kg · +{ej.prog}{esTiempo ? 's' : 'kg'}/sem · {ej.desc} · SUG: {esTiempo ? rSug+'s' : `${pSug}kg × ${rSug}r`}
          </div>
        </div>
        <i className={`ti ti-chevron-down`} style={{ color: open ? 'var(--gold)' : 'var(--ink-2)', fontSize: 13, transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.25s, color 0.15s', flexShrink: 0 }} />
      </div>

      {open && (
        <div style={{ padding: '0 15px 14px', borderTop: '1px solid var(--rule)' }}>
          {series.map((s, sIdx) => (
            <SerieRow
              key={sIdx}
              sIdx={sIdx} s={s} ej={ej}
              sesiones={sesiones} dia={dia}
              rpsMin={rpsMin} rpsMax={rpsMax}
              pSug={pSug} rSug={rSug}
              onChange={(field, val) => onUpdateSerie(sIdx, field, val)}
            />
          ))}
          <button className="btn-add" onClick={onAddSerie}>[ + ] Añadir serie</button>
        </div>
      )}
    </div>
  )
}

function SerieRow({ sIdx, s, ej, sesiones, dia, rpsMin, rpsMax, pSug, rSug, onChange }) {
  const chartRef = useRef(null)
  const chartInst = useRef(null)
  const esTiempo = ej.tipo === 'tiempo'
  const hist = getHistorialSerie(sesiones, ej.ej, dia, sIdx)

  useEffect(() => {
    if (!chartRef.current || !hist.length) return
    if (chartInst.current) chartInst.current.destroy()
    const mf = { family: 'JetBrains Mono', size: 8 }
    chartInst.current = new Chart(chartRef.current, {
      type: 'line',
      data: {
        labels: hist.map(h => fmtDate(h.fecha)),
        datasets: [
          { data: hist.map(h => h.sr.peso || 0), borderColor: '#D4AF37', backgroundColor: 'rgba(212,175,55,0.06)', tension: 0.3, fill: true, pointRadius: 3, pointBackgroundColor: '#D4AF37', yAxisID: 'y' },
          { data: hist.map(h => h.sr.reps || 0), borderColor: '#3DB87A', backgroundColor: 'transparent', tension: 0.3, borderDash: [3, 2], pointRadius: 3, pointBackgroundColor: '#3DB87A', yAxisID: 'y2' },
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { backgroundColor: '#181818', titleColor: '#D4AF37', bodyColor: '#A8A49E', borderColor: 'rgba(212,175,55,0.2)', borderWidth: 1, titleFont: mf, bodyFont: mf } },
        scales: {
          x: { grid: { display: false }, ticks: { font: mf, color: '#5C5854' } },
          y: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { font: mf, color: '#D4AF37', callback: v => v + 'kg' }, position: 'left' },
          y2: { grid: { display: false }, ticks: { font: mf, color: '#3DB87A', callback: v => v + 'r' }, position: 'right' },
        }
      }
    })
    return () => chartInst.current?.destroy()
  }, [hist.length, dia])

  // Estado de la serie
  let estado = null
  if (!esTiempo && s.peso > 0 && s.reps > 0) {
    const rm1 = calcRM1(s.peso, s.reps)
    const sobre = s.reps > rpsMax, bajo = s.reps < rpsMin
    const col = sobre ? 'var(--green)' : bajo ? 'var(--amber)' : 'var(--gold)'
    const next = sobre ? (s.peso + ej.prog).toFixed(1) : s.peso.toFixed(1)
    const nReps = sobre ? rpsMin : Math.min(s.reps + 1, rpsMax)
    estado = { sobre, bajo, col, rm1, next, nReps }
  }

  return (
    <div style={{ background: 'var(--bg-3)', border: '1px solid var(--rule)', borderRadius: 'var(--rmd)', padding: '11px 12px', marginTop: 8 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 9 }}>
        <div style={{ width: 22, height: 22, borderRadius: 2, background: 'var(--g10)', border: '1px solid var(--rhi)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', fontSize: '0.625rem', fontWeight: 700, color: 'var(--gold)' }}>
          {sIdx + 1}
        </div>
        {estado && (
          <span className={`badge ${estado.sobre ? 'badge-green' : estado.bajo ? 'badge-amber' : 'badge-gold'}`}>
            {estado.sobre ? '↑ SUBE' : estado.bajo ? '= MANTÉN' : '✓ RANGO'}
          </span>
        )}
      </div>

      <div className="row-2" style={{ marginBottom: 8 }}>
        <div>
          <div className="t-label">{esTiempo ? 'Tiempo sugerido' : 'Peso sugerido'}</div>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', fontWeight: 700, color: 'var(--gold)', lineHeight: 1 }}>
            {esTiempo ? `${rSug} s` : `${estado?.next || pSug} kg`}
          </div>
          <div className="t-label" style={{ marginTop: 8 }}>{esTiempo ? 'Tiempo realizado (s)' : 'Peso utilizado (kg)'}</div>
          <input className="form-input" type="number" value={s.peso || ''} step={esTiempo ? 1 : 0.5} min={0}
            onChange={e => onChange('peso', parseFloat(e.target.value) || 0)}
            style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, textAlign: 'center' }} />
        </div>
        <div>
          <div className="t-label">{esTiempo ? 'Series objetivo' : 'Reps sugeridas'}</div>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', fontWeight: 700, color: 'var(--gold)', lineHeight: 1 }}>
            {esTiempo ? '3' : (estado?.nReps || rSug)}
          </div>
          <div className="t-label" style={{ marginTop: 8 }}>{esTiempo ? 'Reps (si aplica)' : 'Reps realizadas'}</div>
          <input className="form-input" type="number" value={s.reps || ''} min={1} max={3600}
            onChange={e => onChange('reps', parseInt(e.target.value) || 0)}
            style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, textAlign: 'center' }} />
        </div>
      </div>

      {estado && (
        <div style={{ padding: '8px 10px', borderRadius: 'var(--rsm)', borderLeft: `2px solid ${estado.col}`, background: estado.sobre ? 'rgba(61,184,122,0.05)' : estado.bajo ? 'rgba(224,148,36,0.05)' : 'var(--g05)', marginBottom: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div className="t-small">1RM est. <span style={{ fontFamily: 'var(--font-serif)', fontSize: '0.9375rem', fontWeight: 700, color: estado.col }}>{estado.rm1.toFixed(1)}kg</span></div>
              <div className="t-label" style={{ marginTop: 2 }}>
                {estado.sobre ? `>${rpsMax}r → +${ej.prog}kg próx.` : estado.bajo ? `<${rpsMin}r → mantén peso` : `${s.reps}r en rango ${rpsMin}–${rpsMax}`}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="t-label">Próxima</div>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.0625rem', fontWeight: 700, color: estado.col }}>{estado.next}kg × {estado.nReps}r</div>
            </div>
          </div>
        </div>
      )}

      <div className="t-label" style={{ marginBottom: 4 }}>Notas de esta serie</div>
      <input className="form-input" type="text" value={s.notas || ''} placeholder="Observación, técnica, RPE..."
        onChange={e => onChange('notas', e.target.value)} style={{ fontSize: '0.8125rem', padding: '7px 10px' }} />

      {hist.length > 0 && (
        <div style={{ marginTop: 8, background: 'var(--bg-1)', borderRadius: 'var(--rsm)', padding: '8px 10px', border: '1px solid var(--rule)' }}>
          <div className="t-label" style={{ marginBottom: 5 }}>Progresión serie {sIdx + 1}</div>
          <div style={{ position: 'relative', height: 68 }}>
            <canvas ref={chartRef} />
          </div>
        </div>
      )}
    </div>
  )
}
