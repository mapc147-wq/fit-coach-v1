// ── 1RM Formulas ──
export function calcRM1(peso, reps) {
  if (!peso || reps < 1) return peso
  if (reps === 1) return peso
  const epley = peso * (1 + reps / 30)
  const brzycki = peso / (1.0278 - 0.0278 * Math.min(reps, 28))
  return (epley + brzycki) / 2
}

// Peso sugerido para un rango de reps dado un RM
export function pesoParaRango(rm, repsMin, repsMax) {
  const mid = (repsMin + repsMax) / 2
  const table = [[3,1.0],[4,.94],[5,.90],[6,.86],[7,.83],[8,.80],[9,.77],[10,.74],[12,.70],[15,.65],[20,.60]]
  let pct = 0.60
  for (let i = 0; i < table.length - 1; i++) {
    if (mid <= table[i][0]) { pct = table[i][1]; break }
    if (mid <= table[i+1][0]) {
      pct = table[i][1] + (table[i+1][1]-table[i][1]) * (mid-table[i][0]) / (table[i+1][0]-table[i][0])
      break
    }
  }
  return Math.round(rm * pct * 2) / 2
}

// ── Composición corporal ──
export function calcFFMI(peso, alturaCm, masaMagra) {
  return masaMagra / ((alturaCm / 100) ** 2)
}

export function calcUSNavy(peso, alturaCm, cuello, cintura, cadera, sexo) {
  let pct
  if (sexo === 'H') {
    pct = 495 / (1.0324 - 0.19077 * Math.log10(cintura - cuello) + 0.15456 * Math.log10(alturaCm)) - 450
  } else {
    pct = 495 / (1.29579 - 0.35004 * Math.log10(cintura + cadera - cuello) + 0.22100 * Math.log10(alturaCm)) - 450
  }
  return Math.max(0, Math.min(60, pct))
}

export function nivelFFMI(ffmi) {
  if (ffmi >= 24) return 'Límite natural'
  if (ffmi >= 22) return 'Avanzado natural'
  if (ffmi >= 20) return 'Muy buen nivel'
  if (ffmi >= 18) return 'Atlético'
  if (ffmi >= 16) return 'Promedio'
  return 'Bajo'
}

// ── Nutrición ──
export function calcTMB(peso, altura, edad, sexo) {
  return sexo === 'H'
    ? 10 * peso + 6.25 * altura - 5 * edad + 5
    : 10 * peso + 6.25 * altura - 5 * edad - 161
}

export function calcNutricion({ peso, altura, edad, sexo, actividad, objPct, protKg, grasKg, aguaKg }) {
  const tmb = calcTMB(peso, altura, edad, sexo)
  const tdee = tmb * actividad
  const cal = Math.round(tdee * (1 + objPct))
  const prot = Math.round(peso * protKg)
  const grasas = Math.round(peso * grasKg)
  const carbs = Math.max(0, Math.round((cal - prot * 4 - grasas * 9) / 4))
  const agua = parseFloat((peso * aguaKg / 1000).toFixed(2))
  return { tmb: Math.round(tmb), tdee: Math.round(tdee), cal, prot, grasas, carbs, agua }
}

// ── Progresión sugerida ──
export function calcPesoSugerido(sesiones, ejNombre, dia, mn, mx, prog, rmBase) {
  const hist = sesiones
    .filter(s => s.dia === dia)
    .flatMap(s => (s.ejercicios || []).filter(e => e.nombre === ejNombre).map(e => ({ fecha: s.fecha, series: e.series })))
    .sort((a, b) => a.fecha > b.fecha ? 1 : -1)

  if (!hist.length) return Math.round(rmBase * 0.80 * 2) / 2

  const ult = hist[hist.length - 1]
  const pesoRef = ult.series[0]?.peso || 0
  const todasSobre = ult.series.every(sr => sr.reps > mx)
  return todasSobre ? Math.round((pesoRef + prog) * 2) / 2 : pesoRef
}

export function calcRepsSugeridas(sesiones, ejNombre, dia, mn, mx) {
  const hist = sesiones
    .filter(s => s.dia === dia)
    .flatMap(s => (s.ejercicios || []).filter(e => e.nombre === ejNombre).map(e => ({ fecha: s.fecha, series: e.series })))
    .sort((a, b) => a.fecha > b.fecha ? 1 : -1)

  if (!hist.length) return Math.round((mn + mx) / 2)
  const ult = hist[hist.length - 1]
  if (ult.series.every(sr => sr.reps > mx)) return mn
  return Math.min(Math.round(ult.series.reduce((a, b) => a + b.reps, 0) / ult.series.length) + 1, mx)
}

export function getHistorialSerie(sesiones, ejNombre, dia, serieIdx) {
  return sesiones
    .filter(s => s.dia === dia)
    .flatMap(s => (s.ejercicios || []).filter(e => e.nombre === ejNombre).map(e => ({ fecha: s.fecha, sr: e.series[serieIdx] })))
    .filter(x => x.sr)
    .sort((a, b) => a.fecha > b.fecha ? 1 : -1)
    .slice(-6)
}

// ── Fecha ──
export function today() {
  return new Date().toISOString().split('T')[0]
}

export function fmtDate(s) {
  if (!s) return ''
  const [, m, d] = s.split('-')
  return `${d}/${m}`
}

export function diasSinSesion(afiliado) {
  if (!afiliado.sesiones.length) return 999
  const last = [...afiliado.sesiones].sort((a, b) => b.fecha.localeCompare(a.fecha))[0].fecha
  return Math.floor((new Date() - new Date(last)) / 86400000)
}

export const ACT_LABELS = {
  1.2: 'Sedentario',
  1.375: 'Ligero',
  1.55: 'Moderado',
  1.725: 'Muy activo',
  1.9: 'Extremo',
}
