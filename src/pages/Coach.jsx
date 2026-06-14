import { useState } from 'react'
import { useStore } from '../store/useStore'
import { diasSinSesion, calcNutricion } from '../lib/fitness'

const AVC = ['#D4AF37','#3DB87A','#6B9FD4','#D97070','#9B82D4']
const AVB = ['rgba(212,175,55,.12)','rgba(61,184,122,.12)','rgba(107,159,212,.12)','rgba(217,112,112,.12)','rgba(155,130,212,.12)']

export default function Coach({ showTab }) {
  const { DB, afiliadoIdx, setAfiliadoIdx, addAfiliado, removeAfiliado } = useStore()
  const [form, setForm] = useState({ nombre: '', sexo: 'H', peso: '', altura: '', edad: '', actividad: '1.55', objetivo: 'Ganar masa muscular' })
  function upd(f, v) { setForm(p => ({ ...p, [f]: v })) }

  function crear() {
    if (!form.nombre.trim()) return
    const peso = parseFloat(form.peso) || 70
    const altura = parseFloat(form.altura) || 170
    const edad = parseInt(form.edad) || 25
    const act = parseFloat(form.actividad) || 1.55
    const r = calcNutricion({ peso, altura, edad, sexo: form.sexo, actividad: act, objPct: 0, protKg: 2.0, grasKg: 0.9, aguaKg: 35 })
    addAfiliado({
      nombre: form.nombre.trim(), objetivo: form.objetivo,
      peso, altura, edad, sexo: form.sexo, actividad: act,
      calorias: r.cal, proteina: r.prot, carbs: r.carbs, grasas: r.grasas,
      agua: r.agua, tmb: r.tmb, objPct: 0, protKg: 2.0, grasKg: 0.9, aguaKg: 35,
      ffmi: 0, pctGrasa: 0, masaMagra: 0, kgGrasa: 0,
      nivel: 'Por evaluar', lesiones: 'No',
      antro: [], sesiones: [], plan: { 'DÍA 1': [] }
    })
    setForm({ nombre: '', sexo: 'H', peso: '', altura: '', edad: '', actividad: '1.55', objetivo: 'Ganar masa muscular' })
  }

  const alerts = DB.filter(a => diasSinSesion(a) >= 5)

  return (
    <div className="sec">
      <div className="desk-2col">
        <div>
          {/* ALERTS */}
          <div className="card">
            <div className="sh"><i className="ti ti-alert-triangle" /> Seguimiento</div>
            {alerts.length === 0
              ? <div className="c-ok"><div className="t-mono" style={{ color: 'var(--green)' }}>[ TODOS AL DÍA ✓ ]</div></div>
              : alerts.map((a, i) => {
                  const d = diasSinSesion(a)
                  const idx = DB.findIndex(x => x === a)
                  return (
                    <div key={i} className="c-alert">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div className="t-mono" style={{ color: 'var(--red)' }}>{a.nombre.split(' ').slice(0,2).join(' ')}</div>
                          <div className="t-label" style={{ marginTop: 2 }}>{d >= 999 ? 'SIN SESIONES' : `SIN ENTRENAR ${d}D`}</div>
                        </div>
                        <button className="btn btn-sm btn-ghost" style={{ width: 'auto', color: 'var(--gold)' }}
                          onClick={() => { setAfiliadoIdx(idx); showTab('sesion') }}>Ver ↗</button>
                      </div>
                    </div>
                  )
                })
            }
          </div>

          {/* AFILIADOS */}
          <div className="card">
            <div className="sh"><i className="ti ti-users" /> Afiliados</div>
            {DB.map((a, i) => {
              const d = diasSinSesion(a)
              const ini = a.nombre.split(' ').map(w => w[0]).slice(0, 2).join('')
              const ci = i % 5
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: i < DB.length - 1 ? '1px solid var(--rule)' : 'none', cursor: 'pointer' }}
                  onClick={() => { setAfiliadoIdx(i); showTab('inicio') }}>
                  <div style={{ width: 36, height: 36, borderRadius: 'var(--rsm)', background: AVB[ci], color: AVC[ci], border: '1px solid var(--rhi)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>{ini}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="t-title">{a.nombre}</div>
                    <div className="t-label" style={{ marginTop: 2 }}>{a.objetivo} · FFMI {a.ffmi} · {a.sesiones.length} ses.</div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 5 }}>
                    <span className={`badge ${d>=5?'badge-red':d===0?'badge-green':'badge-gold'}`}>{d>=999?'SIN SES.':d===0?'HOY':`HACE ${d}D`}</span>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button className="btn btn-sm btn-ghost" style={{ width: 'auto', padding: '2px 8px', color: 'var(--gold)' }}
                        onClick={e => { e.stopPropagation(); setAfiliadoIdx(i); showTab('editor') }}>
                        <i className="ti ti-edit" />
                      </button>
                      <button className="btn btn-sm btn-danger" style={{ width: 'auto', padding: '2px 8px' }}
                        onClick={e => { e.stopPropagation(); if(DB.length <= 1){ alert('Debe haber al menos un afiliado'); return; } if(confirm(`¿Eliminar a ${a.nombre}?`)){ removeAfiliado(i) } }}>
                        <i className="ti ti-trash" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* NEW AFILIADO */}
        <div>
          <div className="card">
            <div className="sh"><i className="ti ti-user-plus" /> Nuevo afiliado</div>
            <div className="row-2">
              <div><div className="form-label">Nombre completo</div><input className="form-input" type="text" value={form.nombre} onChange={e => upd('nombre', e.target.value)} /></div>
              <div><div className="form-label">Sexo</div>
                <select className="form-input" value={form.sexo} onChange={e => upd('sexo', e.target.value)}>
                  <option value="H">Hombre</option><option value="M">Mujer</option>
                </select>
              </div>
            </div>
            <div className="row-3">
              <div><div className="form-label">Peso (kg)</div><input className="form-input" type="number" value={form.peso} onChange={e => upd('peso', e.target.value)} /></div>
              <div><div className="form-label">Altura (cm)</div><input className="form-input" type="number" value={form.altura} onChange={e => upd('altura', e.target.value)} /></div>
              <div><div className="form-label">Edad</div><input className="form-input" type="number" value={form.edad} onChange={e => upd('edad', e.target.value)} /></div>
            </div>
            <div className="form-label">Nivel de actividad</div>
            <select className="form-input" value={form.actividad} onChange={e => upd('actividad', e.target.value)}>
              <option value="1.2">Sedentario</option>
              <option value="1.375">Ligeramente activo</option>
              <option value="1.55">Moderadamente activo</option>
              <option value="1.725">Muy activo</option>
              <option value="1.9">Extremadamente activo</option>
            </select>
            <div className="form-label">Objetivo</div>
            <select className="form-input" value={form.objetivo} onChange={e => upd('objetivo', e.target.value)}>
              <option>Ganar masa muscular</option><option>Perder grasa</option><option>Recomposición</option><option>Fuerza máxima</option>
            </select>
            <button className="btn btn-gold btn-full" onClick={crear} style={{ marginTop: 12 }}>
              <i className="ti ti-plus" /> Crear afiliado
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
