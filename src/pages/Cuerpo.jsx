import { useState, useEffect } from 'react'
import { useStore } from '../store/useStore'
import { calcFFMI, calcUSNavy, nivelFFMI, fmtDate, today } from '../lib/fitness'

export default function Cuerpo() {
  const { DB, afiliadoIdx, updateAfiliado } = useStore()
  const a = DB[afiliadoIdx]
  const med = a.antro || []
  const last = med.length ? med[med.length - 1] : null
  const prev = med.length > 1 ? med[med.length - 2] : null

  const [form, setForm] = useState({
    fecha: today(), peso: '', altura: a.altura || '',
    grasa: '', ffmiDir: '', cuello: '', cintura: '', cadera: '',
    torax: '', brazo: '', pierna: '', pant: '',
  })
  const [calcResult, setCalcResult] = useState(null)

  useEffect(() => {
    setForm(f => ({ ...f, altura: a.altura || '' }))
    setCalcResult(null)
  }, [afiliadoIdx])

  function upd(field, val) { setForm(f => ({ ...f, [field]: val })) }

  useEffect(() => {
    const peso = parseFloat(form.peso) || 0
    const alt  = parseFloat(form.altura) || a.altura || 0
    if (!peso || !alt) { setCalcResult(null); return }

    let grasa = 0
    if (parseFloat(form.grasa) > 0) {
      grasa = parseFloat(form.grasa)
    } else if (parseFloat(form.ffmiDir) > 0) {
      const mm = parseFloat(form.ffmiDir) * (alt / 100) ** 2
      grasa = (peso - mm) / peso * 100
    } else if (parseFloat(form.cuello) > 0 && parseFloat(form.cintura) > 0 && (a.sexo === 'H' || parseFloat(form.cadera) > 0)) {
      grasa = calcUSNavy(peso, alt, parseFloat(form.cuello), parseFloat(form.cintura), parseFloat(form.cadera) || 0, a.sexo)
    } else { setCalcResult(null); return }

    const kgGrasa  = peso * grasa / 100
    const magra    = peso - kgGrasa
    const ffmi     = calcFFMI(peso, alt, magra)
    setCalcResult({ grasa: parseFloat(grasa.toFixed(1)), kgGrasa: parseFloat(kgGrasa.toFixed(1)), magra: parseFloat(magra.toFixed(1)), ffmi: parseFloat(ffmi.toFixed(2)) })
  }, [form.peso, form.altura, form.grasa, form.ffmiDir, form.cuello, form.cintura, form.cadera])

  function guardar() {
    const peso = parseFloat(form.peso) || 0
    if (!peso) return
    const cr = calcResult || {}
    const entry = {
      fecha: form.fecha || today(), peso,
      grasa: cr.grasa || parseFloat(form.grasa) || 0,
      magra: cr.magra || 0, kgGrasa: cr.kgGrasa || 0,
      ffmi: cr.ffmi || 0,
      cuello: parseFloat(form.cuello) || 0, torax: parseFloat(form.torax) || 0,
      brazo: parseFloat(form.brazo) || 0, cintura: parseFloat(form.cintura) || 0,
      cadera: parseFloat(form.cadera) || 0, pierna: parseFloat(form.pierna) || 0,
      pant: parseFloat(form.pant) || 0,
    }
    updateAfiliado(a => ({
      antro: [...a.antro, entry],
      ...(cr.ffmi ? { ffmi: cr.ffmi, pctGrasa: cr.grasa, masaMagra: cr.magra, kgGrasa: cr.kgGrasa, nivel: nivelFFMI(cr.ffmi) } : {}),
    }))
    setForm({ fecha: today(), peso: '', altura: a.altura || '', grasa: '', ffmiDir: '', cuello: '', cintura: '', cadera: '', torax: '', brazo: '', pierna: '', pant: '' })
    setCalcResult(null)
  }

  function delta(field) {
    if (!last || !prev || !prev[field]) return null
    const v = last[field] - prev[field]
    return { v: v.toFixed(1), pos: v > 0 }
  }

  return (
    <div className="sec">
      <div className="desk-2col">
        {/* LEFT: resumen + historial */}
        <div>
          <div className="card card-accent">
            {!last
              ? <div className="t-label" style={{ textAlign: 'center', padding: '1rem' }}>[ SIN MEDICIONES ]</div>
              : <>
                  <div className="sh"><i className="ti ti-ruler" /> Última medición · {fmtDate(last.fecha)}</div>
                  <div className="metric-grid-4" style={{ marginBottom: 8 }}>
                    {[{l:'Peso',v:last.peso,u:'kg'},{l:'% Grasa',v:last.grasa,u:'%',g:true},{l:'Masa magra',v:last.magra,u:'kg'},{l:'FFMI',v:last.ffmi,g:true}].map(({l,v,u,g})=>{
                      const d = delta(l==='% Grasa'?'grasa':l==='Masa magra'?'magra':l==='Peso'?'peso':'ffmi')
                      return (
                        <div key={l} className="metric-cell">
                          <div className="t-label">{l}</div>
                          <div className={`metric-val${g?' gold':''}`} style={{fontSize:'1rem'}}>{v}<span style={{fontSize:'0.7rem',color:'var(--ink-2)'}}>{u}</span></div>
                          {d && <span style={{fontSize:'0.6875rem',color:d.pos?'var(--red)':'var(--green)',fontFamily:'var(--font-mono)'}}>{d.pos?'+':''}{d.v}</span>}
                        </div>
                      )
                    })}
                  </div>
                  <div className="metric-grid" style={{ marginBottom: 8 }}>
                    <div className="metric-cell"><div className="t-label">Kg grasa</div><div className="metric-val" style={{fontSize:'1rem'}}>{last.kgGrasa}<span style={{fontSize:'0.7rem',color:'var(--ink-2)'}}>kg</span></div></div>
                    <div className="metric-cell"><div className="t-label">Nivel</div><div className="metric-val" style={{fontSize:'0.875rem'}}>{nivelFFMI(last.ffmi)}</div></div>
                  </div>
                  <div className="rule-gold" />
                  {[['Cuello','cuello'],['Tórax','torax'],['Brazo D','brazo'],['Cintura','cintura'],['Cadera','cadera'],['Pierna D','pierna'],['Pantorrilla','pant']].map(([l,k]) => last[k] ? (
                    <div key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '7px 0', borderBottom: '1px solid var(--rule)' }}>
                      <span className="t-small">{l}</span>
                      <span className="t-mono" style={{ color: 'var(--ink-0)' }}>{last[k]}<span style={{ fontSize: '0.7rem', color: 'var(--ink-2)' }}>cm</span></span>
                    </div>
                  ) : null)}
                </>
            }
          </div>
          <div className="card">
            <div className="sh"><i className="ti ti-history" /> Historial</div>
            {[...med].reverse().map((m, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 0', borderBottom: i < med.length-1 ? '1px solid var(--rule)' : 'none' }}>
                <div>
                  <div className="t-mono" style={{ color: 'var(--ink-0)' }}>{fmtDate(m.fecha)}</div>
                  <div className="t-label" style={{ marginTop: 2 }}>{m.peso}kg · {m.grasa}% · FFMI {m.ffmi}</div>
                </div>
                <span className="badge badge-green">{m.kgGrasa}kg grasa</span>
              </div>
            ))}
            {!med.length && <div className="t-label" style={{ textAlign: 'center', padding: '1rem' }}>Sin mediciones</div>}
          </div>
        </div>

        {/* RIGHT: formulario */}
        <div>
          <div className="card">
            <div className="sh"><i className="ti ti-calculator" /> Nueva medición</div>
            <div className="row-2">
              <div><div className="form-label">Peso (kg)</div><input className="form-input" type="number" step={0.1} value={form.peso} onChange={e => upd('peso',e.target.value)} /></div>
              <div><div className="form-label">Altura (cm)</div><input className="form-input" type="number" step={0.1} value={form.altura} onChange={e => upd('altura',e.target.value)} /></div>
            </div>

            <div style={{ fontFamily:'var(--font-mono)',fontSize:'0.625rem',fontWeight:700,color:'var(--gold)',letterSpacing:'0.12em',textTransform:'uppercase',marginTop:10,marginBottom:4 }}>Opción A — Medición directa</div>
            <div className="row-2">
              <div><div className="form-label">% Grasa corporal</div><input className="form-input" type="number" step={0.1} value={form.grasa} onChange={e => upd('grasa',e.target.value)} /></div>
              <div><div className="form-label">FFMI conocido</div><input className="form-input" type="number" step={0.1} value={form.ffmiDir} onChange={e => upd('ffmiDir',e.target.value)} /></div>
            </div>

            <div style={{ fontFamily:'var(--font-mono)',fontSize:'0.625rem',fontWeight:700,color:'var(--gold)',letterSpacing:'0.12em',textTransform:'uppercase',marginTop:10,marginBottom:4 }}>Opción B — Fórmula US Navy</div>
            <div className="row-3">
              <div><div className="form-label">Cuello (cm)</div><input className="form-input" type="number" step={0.1} value={form.cuello} onChange={e => upd('cuello',e.target.value)} /></div>
              <div><div className="form-label">Cintura (cm)</div><input className="form-input" type="number" step={0.1} value={form.cintura} onChange={e => upd('cintura',e.target.value)} /></div>
              {a.sexo === 'M' && <div><div className="form-label">Cadera (cm)</div><input className="form-input" type="number" step={0.1} value={form.cadera} onChange={e => upd('cadera',e.target.value)} /></div>}
            </div>

            {calcResult && (
              <div className="card card-accent" style={{ margin: '10px 0 0', padding: '10px 12px' }}>
                <div className="metric-grid-4" style={{ marginBottom: 0 }}>
                  {[{l:'% Grasa',v:calcResult.grasa+'%',g:true},{l:'Masa magra',v:calcResult.magra+'kg'},{l:'Kg grasa',v:calcResult.kgGrasa+'kg'},{l:'FFMI',v:calcResult.ffmi,g:true}].map(({l,v,g})=>(
                    <div key={l} className="metric-cell"><div className="t-label">{l}</div><div className={`metric-val${g?' gold':''}`} style={{fontSize:'0.9rem'}}>{v}</div></div>
                  ))}
                </div>
              </div>
            )}

            <div style={{ fontFamily:'var(--font-mono)',fontSize:'0.625rem',fontWeight:700,color:'var(--gold)',letterSpacing:'0.12em',textTransform:'uppercase',marginTop:10,marginBottom:4 }}>Otros perímetros (cm)</div>
            <div className="row-3">
              <div><div className="form-label">Tórax</div><input className="form-input" type="number" step={0.1} value={form.torax} onChange={e => upd('torax',e.target.value)} /></div>
              <div><div className="form-label">Brazo D</div><input className="form-input" type="number" step={0.1} value={form.brazo} onChange={e => upd('brazo',e.target.value)} /></div>
              <div><div className="form-label">Pierna D</div><input className="form-input" type="number" step={0.1} value={form.pierna} onChange={e => upd('pierna',e.target.value)} /></div>
            </div>
            <div className="row-2">
              <div><div className="form-label">Pantorrilla D</div><input className="form-input" type="number" step={0.1} value={form.pant} onChange={e => upd('pant',e.target.value)} /></div>
            </div>
            <div className="form-label">Fecha</div>
            <input className="form-input" type="date" value={form.fecha} onChange={e => upd('fecha',e.target.value)} />
            <button className="btn btn-gold btn-full" onClick={guardar} style={{ marginTop: 10 }}><i className="ti ti-check" /> Guardar medición</button>
          </div>
        </div>
      </div>
    </div>
  )
}
