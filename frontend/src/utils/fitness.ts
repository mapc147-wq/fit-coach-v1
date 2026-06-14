// RM1 Formulas
export function calcRM1(peso: number, reps: number): number {
  if (!peso || reps < 1) return peso;
  if (reps === 1) return peso;
  const epley = peso * (1 + reps / 30);
  const brzycki = peso / (1.0278 - 0.0278 * Math.min(reps, 28));
  return (epley + brzycki) / 2;
}

// ── Composición corporal ──
export function calcFFMI(peso: number, alturaCm: number, masaMagra: number): number {
  return masaMagra / Math.pow(alturaCm / 100, 2);
}

export function calcUSNavy(
  peso: number,
  alturaCm: number,
  cuello: number,
  cintura: number,
  cadera: number,
  sexo: 'H' | 'M'
): number {
  let pct;
  if (sexo === 'H') {
    pct = 495 / (1.0324 - 0.19077 * Math.log10(cintura - cuello) + 0.15456 * Math.log10(alturaCm)) - 450;
  } else {
    pct = 495 / (1.29579 - 0.35004 * Math.log10(cintura + cadera - cuello) + 0.22100 * Math.log10(alturaCm)) - 450;
  }
  return Math.max(0, Math.min(60, pct));
}

export function nivelFFMI(ffmi: number): string {
  if (ffmi >= 24) return 'Límite natural';
  if (ffmi >= 22) return 'Avanzado natural';
  if (ffmi >= 20) return 'Muy buen nivel';
  if (ffmi >= 18) return 'Atlético';
  if (ffmi >= 16) return 'Promedio';
  return 'Bajo';
}

// ── Nutrición ──
export function calcTMB(peso: number, altura: number, edad: number, sexo: 'H' | 'M'): number {
  return sexo === 'H'
    ? 10 * peso + 6.25 * altura - 5 * edad + 5
    : 10 * peso + 6.25 * altura - 5 * edad - 161;
}

export interface NutricionInput {
  peso: number;
  altura: number;
  edad: number;
  sexo: 'H' | 'M';
  actividad: number;
  objPct: number;
  protKg: number;
  grasKg: number;
  aguaKg: number;
}

export interface NutricionResult {
  tmb: number;
  tdee: number;
  cal: number;
  prot: number;
  grasas: number;
  carbs: number;
  agua: number;
}

export function calcNutricion(input: NutricionInput): NutricionResult {
  const { peso, altura, edad, sexo, actividad, objPct, protKg, grasKg, aguaKg } = input;
  const tmb = calcTMB(peso, altura, edad, sexo);
  const tdee = tmb * actividad;
  const cal = Math.round(tdee * (1 + objPct));
  const prot = Math.round(peso * protKg);
  const grasas = Math.round(peso * grasKg);
  const carbs = Math.max(0, Math.round((cal - prot * 4 - grasas * 9) / 4));
  const agua = parseFloat((peso * aguaKg / 1000).toFixed(2));
  return {
    tmb: Math.round(tmb),
    tdee: Math.round(tdee),
    cal,
    prot,
    grasas,
    carbs,
    agua,
  };
}

export const ACT_LABELS: { [key: number]: string } = {
  1.2: 'Sedentario',
  1.375: 'Ligero',
  1.55: 'Moderado',
  1.725: 'Muy activo',
  1.9: 'Extremo',
};

export const ACT_OPTIONS = [
  { value: 1.2, label: 'Sedentario', desc: 'Sin ejercicio' },
  { value: 1.375, label: 'Ligero', desc: '1-3 días/sem' },
  { value: 1.55, label: 'Moderado', desc: '3-5 días/sem' },
  { value: 1.725, label: 'Muy activo', desc: '6-7 días/sem' },
  { value: 1.9, label: 'Extremo', desc: '2x/día' },
];

// ── Fecha ──
export function today(): string {
  return new Date().toISOString().split('T')[0];
}

export function fmtDate(s: string): string {
  if (!s) return '';
  const [, m, d] = s.split('-');
  return `${d}/${m}`;
}

export function diasSinSesion(sesiones: any[]): number {
  if (!sesiones.length) return 999;
  const sorted = [...sesiones].sort((a, b) => b.fecha.localeCompare(a.fecha));
  const last = sorted[0].fecha;
  return Math.floor((new Date().getTime() - new Date(last).getTime()) / 86400000);
}
