import { useState, useEffect } from 'react'
import { useStore } from '../store/useStore'
import { calcNutricion, ACT_LABELS } from '../lib/fitness'

const OBJ_DEFICIT = [-0.25, -0.20, -0.15, -0.10, -0.05]
const OBJ_SUPER   = [0, 0.05, 0.10, 0.15, 0.20]

function ObjBtn({ v, active, onClick }) {
  const pct = Math.round(Math.abs(v) * 100)
  const sign = v < 0 ? '–' : v > 0 ? '+' : ''
  const labelMap = {
    '-0.25': 'Máximo',  '-0.2': 'Agresivo', '-0.15': 'Moderado',
    '-0.1': 'Suave',    '-0.05': 'Recomp.',
    '0':    'Mantenim.','0.05': 'Limpio',   '0.1':   'Volumen',
    '0.15': 'Agresivo', '0.2':  'Máximo',
  }
  const sub = labelMap[String(v)] || ''
  const isDeficit = v < 0
  return (
    <button
      onClick={onClick}
      style={{
        padding: '8px 4px',
        textAlign: 'center',
        borderRadius: 'var(--rsm)',
        border: `1px solid ${active ? (isDeficit ? 'rgba(61,184,122,0.4)' : 'var(--rhi)') : 'var(--rule)'}`,
        background: active ? (isDeficit ? 'rgba(61,184,122,0.12)' : 'var(--g10)') : 'var(--bg-3)',
        color: active ? (isDeficit ? 'var(--green)' : 'var(--gold)') : 'var(--ink-2)',
        cursor: 'pointer',
        fontFamily: 'var(--font-mono)',
        fontWeight: 700,
        lineHeight: 1.3,
        transition: 'all 0.12s',
      }}
    >
      <div style={{ fontSize: '0.7rem', letterSpacing: '0.04em' }}>{sign}{pct}%</div>
      <div style={{ fontSize: '0.55rem', opacity: 0.7, marginTop: 2, letterSpacing: '0.02em' }}>{sub}</div>
    </button>
  )
}

export default function Nutricion() {
  const { DB, afiliadoIdx, updateAfiliado } = useStore()
  const a = DB[afiliadoIdx]

  const [act, setAct]         = useState(a.actividad || 1.55)
  const [objPct, setObjPct]   = useState(a.objPct ?? 0)
  const [protKg, setProtKg]   = useState(a.protKg || 2.0)
  const [grasKg, setGrasKg]   = useState(a.grasKg || 0.9)
  const [aguaKg, setAguaKg]   = useState(a.aguaKg || 35)
  const [result, setResult]   = useState(null)
  const [applied, setApplied] = useState(false)

  useEffect(() => {
    setAct(a.actividad || 1.55)
    setObjPct(a.objPct ?? 0)
    setProtKg(a.protKg || 2.0)
    setGrasKg(a.grasKg || 0.9)
    setAguaKg(a.aguaKg || 35)
  }, [afiliadoIdx])

  useEffect(() => {
    const r = calcNutricion({ peso: a.peso, altura: a.altura, edad: a.edad, sexo: a.sexo, actividad: act, objPct, protKg, grasKg, aguaKg })
    setResult(r)
    setApplied(false)
  }, [act, objPct, protKg, grasKg, aguaKg, afiliadoIdx])

  function aplicar() {
    if (!result) return
    updateAfiliado(() => ({
      actividad: act, objPct, protKg, grasKg, aguaKg,
      calorias: result.cal, proteina: result.prot,
      carbs: result.carbs, grasas: result.grasas,
      agua: result.agua, tmb: result.tmb,
    }))
    setApplied(true)
    setTimeout(() => setApplied(false), 2000)
  }

  const objLabel = objPct === 0 ? 'Mantenimiento' : objPct > 0 ? `Superávit +${Math.round(objPct*100)}%` : `Déficit ${Math.round(objPct*100)}%`
  const pProt  = result ? Math.round(result.prot * 4 / result.cal * 100) : 0
  const pCarbs = result ? Math.round(result.carbs * 4 / result.cal * 100) : 0
  const pGrasas = result ? 100 - pProt - pCarbs : 0

  return (
    <div className="sec">
      <div className="desk-2col">
        {/* LEFT */}
        <div>
          {/* Resumen actual */}
          <div className="card card-accent">
            <div className="sh"><i className="ti ti-flame" /> Nutrición actual</div>
            <div className="metric-grid-4">
              {[{l:'Kcal',v:a.calorias,g:true},{l:'Prot',v:a.proteina+'g'},{l:'Carbs',v:a.carbs+'g'},{l:'Grasas',v:a.grasas+'g'}].map(({l,v,g}) => (
                <div key={l} className="metric-cell">
                  <div className="t-label">{l}</div>
                  <div className={`metric-val${g?' gold':''}`} style={{fontSize:'1rem'}}>{v}</div>
                </div>
              ))}
            </div>
            <div className="t-label">Agua: {a.agua}L · TMB: {a.tmb} kcal · {objLabel}</div>
          </div>

          {/* Actividad */}
          <div className="card">
            <div className="sh"><i className="ti ti-activity" /> Nivel de actividad</div>
            <div className="form-label">Nivel</div>
            <select className="form-input" value={act} onChange={e => setAct(parseFloat(e.target.value))}>
              <option value="1.2">Sedentario — sin ejercicio</option>
              <option value="1.375">Ligeramente activo — 1-3 días/sem</option>
              <option value="1.55">Moderadamente activo — 3-5 días/sem</option>
              <option value="1.725">Muy activo — 6-7 días/sem</option>
              <option value="1.9">Extremadamente activo — 2x/día</option>
            </select>
          </div>

          {/* Objetivo */}
          <div className="card">
            <div className="sh"><i className="ti ti-target" /> Objetivo calórico</div>

            <div className="t-label" style={{ marginBottom: 6 }}>Déficit</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 5, marginBottom: 12 }}>
              {OBJ_DEFICIT.map(v => (
                <ObjBtn key={v} v={v} active={objPct === v} onClick={() => setObjPct(v)} />
              ))}
            </div>

            <div className="t-label" style={{ marginBottom: 6 }}>Mantenimiento / Superávit</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 5 }}>
              {OBJ_SUPER.map(v => (
                <ObjBtn key={v} v={v} active={objPct === v} onClick={() => setObjPct(v)} />
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div>
          {/* Macros por kg */}
          <div className="card">
            <div className="sh"><i className="ti ti-adjustments" /> Distribución de macros</div>
            <div className="t-small" style={{ marginBottom: 8 }}>Gramos por kg de peso corporal</div>
            <div className="range-row">
              <label>Proteína (g/kg)</label>
              <input type="range" min={1.2} max={3.0} value={protKg} step={0.1} onChange={e => setProtKg(parseFloat(e.target.value))} />
              <span>{protKg.toFixed(1)}</span>
            </div>
            <div className="range-row">
              <label>Grasas (g/kg)</label>
              <input type="range" min={0.5} max={1.5} value={grasKg} step={0.1} onChange={e => setGrasKg(parseFloat(e.target.value))} />
              <span>{grasKg.toFixed(1)}</span>
            </div>
            <div className="t-small" style={{ marginTop: 4, color: 'var(--ink-2)' }}>Carbohidratos = calorías restantes</div>
          </div>

          {/* Agua */}
          <div className="card">
            <div className="sh"><i className="ti ti-droplet" /> Hidratación</div>
            <div className="range-row">
              <label>Agua (ml/kg)</label>
              <input type="range" min={25} max={60} value={aguaKg} step={1} onChange={e => setAguaKg(parseInt(e.target.value))} />
              <span>{aguaKg} ml</span>
            </div>
          </div>

          {/* Resultado */}
          {result && (
            <div className="card card-accent">
              <div className="sh"><i className="ti ti-calculator" /> Resultado calculado</div>
              <div className="metric-grid-4">
                {[{l:'TMB',v:result.tmb},{l:'TDEE',v:result.tdee},{l:'Objetivo',v:result.cal,g:true},{l:'Agua',v:result.agua+'L'}].map(({l,v,g}) => (
                  <div key={l} className="metric-cell">
                    <div className="t-label">{l}</div>
                    <div className={`metric-val${g?' gold':''}`} style={{fontSize:'1rem'}}>{v}</div>
                  </div>
                ))}
              </div>
              <div className="t-label" style={{ marginBottom: 4 }}>{objLabel} · {ACT_LABELS[act] || ''}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', marginBottom: 4 }}>
                <span style={{ color: 'var(--gold)' }}>Prot {pProt}%</span>
                <span style={{ color: 'var(--green)' }}>Carbs {pCarbs}%</span>
                <span style={{ color: 'var(--amber)' }}>Grasas {pGrasas}%</span>
              </div>
              <div className="macro-bar">
                <div style={{ width: `${pProt}%`, background: 'var(--gold)', height: '100%' }} />
                <div style={{ width: `${pCarbs}%`, background: 'var(--green)', height: '100%' }} />
                <div style={{ width: `${pGrasas}%`, background: 'var(--amber)', height: '100%' }} />
              </div>
              <div className="t-label" style={{ marginTop: 6 }}>P: {result.prot}g · C: {result.carbs}g · G: {result.grasas}g</div>
            </div>
          )}

          <button className={`btn ${applied ? 'btn-outline' : 'btn-gold'} btn-full`} onClick={aplicar}>
            <i className={`ti ${applied ? 'ti-check' : 'ti-device-floppy'}`} />
            {applied ? 'Aplicado ✓' : 'Aplicar al perfil'}
          </button>
        </div>
      </div>
    </div>
  )
}
