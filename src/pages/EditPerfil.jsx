import { useState, useEffect } from 'react'
import { useStore } from '../store/useStore'

export default function EditPerfil({ showTab }) {
  const { DB, afiliadoIdx, updateAfiliado, removeAfiliado } = useStore()
  const a = DB[afiliadoIdx]

  const [form, setForm] = useState({ ...a })
  useEffect(() => setForm({ ...a }), [afiliadoIdx])

  function upd(f, v) { setForm(p => ({ ...p, [f]: v })) }

  function guardar() {
    updateAfiliado(() => ({
      nombre: form.nombre, peso: parseFloat(form.peso) || a.peso,
      altura: parseFloat(form.altura) || a.altura, edad: parseInt(form.edad) || a.edad,
      sexo: form.sexo, objetivo: form.objetivo,
      actividad: parseFloat(form.actividad) || a.actividad,
      lesiones: form.lesiones,
      calorias: parseInt(form.calorias) || a.calorias,
      proteina: parseInt(form.proteina) || a.proteina,
      carbs: parseInt(form.carbs) || a.carbs,
      grasas: parseInt(form.grasas) || a.grasas,
      agua: parseFloat(form.agua) || a.agua,
      pctGrasa: parseFloat(form.pctGrasa) || a.pctGrasa,
      masaMagra: parseFloat(form.masaMagra) || a.masaMagra,
      ffmi: parseFloat(form.ffmi) || a.ffmi,
      nivel: form.nivel,
    }))
    showTab('inicio')
  }

  function eliminar() {
    if (!confirm(`¿Eliminar a ${a.nombre}?`)) return
    removeAfiliado(afiliadoIdx)
    showTab('coach')
  }

  return (
    <div className="sec">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div className="t-headline">Editar — <span style={{ color: 'var(--gold)' }}>{a.nombre.split(' ')[0]}</span></div>
        <button className="btn btn-sm btn-ghost" onClick={() => showTab('inicio')}><i className="ti ti-arrow-left" /> Volver</button>
      </div>
      <div className="desk-2col">
        <div>
          <div className="card">
            <div className="sh"><i className="ti ti-user" /> Datos personales</div>
            <div className="form-label">Nombre completo</div>
            <input className="form-input" type="text" value={form.nombre} onChange={e => upd('nombre', e.target.value)} />
            <div className="row-3">
              <div><div className="form-label">Peso (kg)</div><input className="form-input" type="number" step={0.1} value={form.peso} onChange={e => upd('peso', e.target.value)} /></div>
              <div><div className="form-label">Altura (cm)</div><input className="form-input" type="number" value={form.altura} onChange={e => upd('altura', e.target.value)} /></div>
              <div><div className="form-label">Edad</div><input className="form-input" type="number" value={form.edad} onChange={e => upd('edad', e.target.value)} /></div>
            </div>
            <div className="row-2">
              <div><div className="form-label">Sexo</div>
                <select className="form-input" value={form.sexo} onChange={e => upd('sexo', e.target.value)}>
                  <option value="H">Hombre</option><option value="M">Mujer</option>
                </select>
              </div>
              <div><div className="form-label">Objetivo</div>
                <select className="form-input" value={form.objetivo} onChange={e => upd('objetivo', e.target.value)}>
                  <option>Ganar masa muscular</option><option>Perder grasa</option><option>Recomposición</option><option>Fuerza máxima</option>
                </select>
              </div>
            </div>
            <div className="form-label">Nivel de actividad</div>
            <select className="form-input" value={form.actividad} onChange={e => upd('actividad', e.target.value)}>
              <option value="1.2">Sedentario</option>
              <option value="1.375">Ligeramente activo</option>
              <option value="1.55">Moderadamente activo</option>
              <option value="1.725">Muy activo</option>
              <option value="1.9">Extremadamente activo</option>
            </select>
            <div className="form-label">Lesiones</div>
            <input className="form-input" type="text" value={form.lesiones} onChange={e => upd('lesiones', e.target.value)} />
          </div>
        </div>
        <div>
          <div className="card">
            <div className="sh"><i className="ti ti-flame" /> Nutrición</div>
            <div className="t-small" style={{ marginBottom: 6, color: 'var(--ink-2)' }}>Para recalcular usa la pestaña Nutrición</div>
            <div className="row-2">
              <div><div className="form-label">Calorías/día</div><input className="form-input" type="number" value={form.calorias} onChange={e => upd('calorias', e.target.value)} /></div>
              <div><div className="form-label">Proteína (g)</div><input className="form-input" type="number" value={form.proteina} onChange={e => upd('proteina', e.target.value)} /></div>
            </div>
            <div className="row-3">
              <div><div className="form-label">Carbos (g)</div><input className="form-input" type="number" value={form.carbs} onChange={e => upd('carbs', e.target.value)} /></div>
              <div><div className="form-label">Grasas (g)</div><input className="form-input" type="number" value={form.grasas} onChange={e => upd('grasas', e.target.value)} /></div>
              <div><div className="form-label">Agua (L)</div><input className="form-input" type="number" step={0.1} value={form.agua} onChange={e => upd('agua', e.target.value)} /></div>
            </div>
            <div className="row-3">
              <div><div className="form-label">% Grasa</div><input className="form-input" type="number" step={0.1} value={form.pctGrasa} onChange={e => upd('pctGrasa', e.target.value)} /></div>
              <div><div className="form-label">Masa magra</div><input className="form-input" type="number" step={0.1} value={form.masaMagra} onChange={e => upd('masaMagra', e.target.value)} /></div>
              <div><div className="form-label">FFMI</div><input className="form-input" type="number" step={0.1} value={form.ffmi} onChange={e => upd('ffmi', e.target.value)} /></div>
            </div>
            <div className="form-label">Nivel FFMI</div>
            <select className="form-input" value={form.nivel} onChange={e => upd('nivel', e.target.value)}>
              <option>Por evaluar</option><option>Atlético</option><option>Muy buen nivel</option><option>Avanzado natural</option><option>Límite natural</option>
            </select>
          </div>
          <button className="btn btn-gold btn-full" onClick={guardar}><i className="ti ti-check" /> Guardar cambios</button>
          <button className="btn btn-danger btn-full" onClick={eliminar} style={{ marginTop: 6 }}><i className="ti ti-trash" /> Eliminar afiliado</button>
        </div>
      </div>
    </div>
  )
}
