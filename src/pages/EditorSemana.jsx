import { useState, useRef, useEffect } from 'react'
import { useStore } from '../store/useStore'
import { calcRM1 } from '../lib/fitness'

export default function EditorSemana({ showTab }) {
  const { DB, afiliadoIdx, updateAfiliado } = useStore()
  const a = DB[afiliadoIdx]
  const dias = Object.keys(a.plan)

  const [selDia, setSelDia] = useState(dias[0] || '')
  const [diaNames, setDiaNames] = useState({ ...Object.fromEntries(dias.map(d => [d, d])) })

  // Sync diaNames when afiliado changes
  useEffect(() => {
    const currentDias = Object.keys(DB[afiliadoIdx].plan)
    setDiaNames(Object.fromEntries(currentDias.map(d => [d, d])))
  }, [afiliadoIdx])
  const [form, setForm] = useState({ nombre: '', tipo: 'reps', peso: '', reps: '', prog: '2.5', desc: '2 min' })
  const [rmCalc, setRmCalc] = useState(null)
  const [saved, setSaved] = useState(false)
  const dragIdx = useRef(null)

  function upd(f, v) { setForm(p => ({ ...p, [f]: v })) }

  // Recalc RM when peso/reps change
  function onPesoReps(field, val) {
    upd(field, val)
    const peso = parseFloat(field === 'peso' ? val : form.peso) || 0
    const reps = parseInt(field === 'reps' ? val : form.reps) || 0
    if (peso && reps && form.tipo === 'reps') {
      const rm = calcRM1(peso, reps)
      setRmCalc({ rm: rm.toFixed(1), z90: (rm*.90).toFixed(1), z80: (rm*.80).toFixed(1), z67: (rm*.67).toFixed(1) })
    } else setRmCalc(null)
  }

  function guardarDias() {
    const np = {}
    dias.forEach(d => { np[diaNames[d] || d] = a.plan[d] || [] })
    updateAfiliado(() => ({ plan: np }))
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  function ajustarNum(n) {
    const plan = { ...a.plan }
    const actual = Object.keys(plan)
    if (n > actual.length) {
      for (let i = actual.length; i < n; i++) {
        const nb = `DÍA ${i + 1}`
        if (!plan[nb]) plan[nb] = []
      }
    } else {
      actual.slice(n).forEach(d => delete plan[d])
    }
    updateAfiliado(() => ({ plan }))
    const newDias = Object.keys(plan)
    setDiaNames(p => {
      const updated = { ...p }
      newDias.forEach(d => { if (!updated[d]) updated[d] = d })
      return updated
    })
    setSelDia(newDias[0] || '')
  }

  function agregarEj() {
    if (!form.nombre.trim()) return
    let rm = 0
    if (form.tipo === 'reps' && form.peso && form.reps) rm = parseFloat(calcRM1(parseFloat(form.peso), parseInt(form.reps)).toFixed(1))
    updateAfiliado(a => ({
      plan: { ...a.plan, [selDia]: [...(a.plan[selDia] || []), { ej: form.nombre.trim(), rm, prog: parseFloat(form.prog) || 2.5, desc: form.desc || '2 min', tipo: form.tipo }] }
    }))
    setForm({ nombre: '', tipo: 'reps', peso: '', reps: '', prog: '2.5', desc: '2 min' })
    setRmCalc(null)
  }

  function eliminarEj(idx) {
    updateAfiliado(a => ({ plan: { ...a.plan, [selDia]: a.plan[selDia].filter((_, i) => i !== idx) } }))
  }

  function onDragStart(idx) { dragIdx.current = idx }
  function onDrop(toIdx) {
    const src = dragIdx.current
    if (src === null || src === toIdx) return
    const ejs = [...(a.plan[selDia] || [])]
    const [moved] = ejs.splice(src, 1)
    ejs.splice(toIdx, 0, moved)
    updateAfiliado(a => ({ plan: { ...a.plan, [selDia]: ejs } }))
    dragIdx.current = null
  }

  const ejsSelDia = a.plan[selDia] || []

  return (
    <div className="sec">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div className="t-headline">Estructura semanal — <span style={{ color: 'var(--gold)' }}>{a.nombre.split(' ')[0]}</span></div>
        <button className="btn btn-sm btn-ghost" onClick={() => showTab('coach')}><i className="ti ti-arrow-left" /> Volver</button>
      </div>

      <div className="desk-2col">
        <div>
          {/* Número de días */}
          <div className="card">
            <div className="sh"><i className="ti ti-calendar" /> Días de entrenamiento</div>
            <div className="pills">
              {[2,3,4,5,6].map(n => (
                <button key={n} className={`pill ${dias.length === n ? 'active' : ''}`} onClick={() => ajustarNum(n)}>{n} días</button>
              ))}
            </div>
            <div className="rule-gold" />
            <div className="sh" style={{ marginTop: 4 }}><i className="ti ti-pencil" /> Nombre de cada día</div>
            {dias.map((d, i) => (
              <div key={d} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 0', borderBottom: i < dias.length - 1 ? '1px solid var(--rule)' : 'none' }}>
                <div style={{ width: 24, height: 24, borderRadius: 'var(--rsm)', background: 'var(--g10)', border: '1px solid var(--rhi)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700, color: 'var(--gold)', flexShrink: 0 }}>{i+1}</div>
                <input className="form-input"
                  value={diaNames[d] || d}
                  onChange={e => setDiaNames(p => ({ ...p, [d]: e.target.value }))}
                  style={{ fontFamily: 'var(--font-serif)', fontWeight: 700 }} />
              </div>
            ))}
            <button className={`btn ${saved ? 'btn-outline' : 'btn-gold'} btn-full`} onClick={guardarDias} style={{ marginTop: 10 }}>
              <i className={`ti ${saved ? 'ti-check' : 'ti-device-floppy'}`} /> {saved ? 'Guardado ✓' : 'Guardar estructura'}
            </button>
          </div>
        </div>

        <div>
          {/* Ejercicios del día */}
          <div className="card">
            <div className="sh"><i className="ti ti-barbell" /> Ejercicios del día</div>
            <div className="form-label">Día</div>
            <select className="form-input" value={selDia} onChange={e => setSelDia(e.target.value)} style={{ marginBottom: 10 }}>
              {dias.map(d => <option key={d} value={d}>{d}</option>)}
            </select>

            <div className="t-small" style={{ color: 'var(--ink-2)', marginBottom: 8 }}>
              <i className="ti ti-grip-vertical" style={{ fontSize: 12, verticalAlign: -2 }} /> Arrastra para reordenar
            </div>

            {ejsSelDia.length === 0
              ? <div className="t-label" style={{ textAlign: 'center', padding: 8 }}>[ SIN EJERCICIOS ]</div>
              : ejsSelDia.map((e, idx) => (
                <div key={idx}
                  draggable
                  onDragStart={() => onDragStart(idx)}
                  onDragOver={ev => ev.preventDefault()}
                  onDrop={() => onDrop(idx)}
                  style={{ background: 'var(--bg-3)', borderRadius: 'var(--rsm)', padding: '9px 10px', marginBottom: 6, border: '1px solid var(--rule)', display: 'flex', alignItems: 'flex-start', gap: 8, cursor: 'grab' }}>
                  <i className="ti ti-grip-vertical" style={{ color: 'var(--ink-2)', fontSize: 16, flexShrink: 0, marginTop: 1 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <div className="t-title" style={{ fontSize: '0.8125rem' }}>{e.ej}</div>
                      {e.tipo === 'tiempo' && <span className="badge badge-amber">Tiempo</span>}
                    </div>
                    <div className="t-label" style={{ marginTop: 3 }}>RM:{e.rm}kg · +{e.prog}{e.tipo==='tiempo'?'s':'kg'}/sem · {e.desc}</div>
                  </div>
                  <button className="btn btn-sm btn-danger" style={{ width: 'auto', padding: '4px 9px', marginTop: 0, flexShrink: 0 }} onClick={() => eliminarEj(idx)}>✕</button>
                </div>
              ))
            }

            <div className="rule-gold" />
            <div className="sh" style={{ marginTop: 4 }}><i className="ti ti-plus" /> Agregar ejercicio</div>

            <div className="form-label">Nombre</div>
            <input className="form-input" type="text" value={form.nombre} onChange={e => upd('nombre', e.target.value)} placeholder="Ej: Sentadilla búlgara" />

            <div className="form-label">Tipo de ejecución</div>
            <div style={{ display: 'flex', gap: 6, marginTop: 0 }}>
              {['reps','tiempo'].map(t => (
                <button key={t} onClick={() => { upd('tipo', t); setRmCalc(null) }}
                  style={{ flex: 1, padding: '6px 4px', textAlign: 'center', borderRadius: 'var(--rsm)', border: `1px solid ${form.tipo===t?'var(--rhi)':'var(--rule)'}`, background: form.tipo===t?'var(--g10)':'var(--bg-3)', color: form.tipo===t?'var(--gold)':'var(--ink-2)', cursor: 'pointer', fontFamily: 'var(--font-mono)', fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', transition: 'all 0.12s' }}>
                  {t === 'reps' ? 'Repeticiones' : 'Tiempo'}
                </button>
              ))}
            </div>

            <div className="row-2" style={{ marginTop: 4 }}>
              <div><div className="form-label">Peso ejecutado (kg)</div><input className="form-input" type="number" step={0.5} value={form.peso} onChange={e => onPesoReps('peso', e.target.value)} /></div>
              <div><div className="form-label">{form.tipo === 'tiempo' ? 'Segundos' : 'Reps ejecutadas'}</div><input className="form-input" type="number" value={form.reps} onChange={e => onPesoReps('reps', e.target.value)} /></div>
            </div>
            <div className="row-2">
              <div><div className="form-label">Prog/sem</div><input className="form-input" type="number" step={0.5} value={form.prog} onChange={e => upd('prog', e.target.value)} /></div>
              <div><div className="form-label">Descanso</div><input className="form-input" type="text" value={form.desc} onChange={e => upd('desc', e.target.value)} /></div>
            </div>

            {rmCalc && (
              <div className="card card-accent" style={{ margin: '8px 0 0', padding: '10px 12px' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
                  <div>
                    <div className="t-label" style={{ marginBottom: 3 }}>1RM estimado</div>
                    <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', fontWeight: 900, color: 'var(--gold)' }}>{rmCalc.rm} kg</div>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div className="t-label" style={{ marginBottom: 4 }}>Zonas</div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.625rem', color: 'var(--ink-1)', lineHeight: 1.8, letterSpacing: '0.04em' }}>
                      90–100% → {rmCalc.z90}–{rmCalc.rm} kg<br />
                      80–89%  → {rmCalc.z80}–{rmCalc.z90} kg<br />
                      67–79%  → {rmCalc.z67}–{rmCalc.z80} kg
                    </div>
                  </div>
                </div>
              </div>
            )}

            <button className="btn btn-gold btn-full" onClick={agregarEj} style={{ marginTop: 10 }}>
              <i className="ti ti-plus" /> Agregar al plan
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
