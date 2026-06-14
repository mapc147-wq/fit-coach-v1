// RM1 Formulas
export function calcRM1(peso: number, reps: number): number {
  if (!peso || reps < 1) return peso;
  if (reps === 1) return peso;

  const epley = peso * (1 + reps / 30);
  const brzycki = peso / (1.0278 - 0.0278 * Math.min(reps, 28));
  return (epley + brzycki) / 2;
}

// Peso para rango de reps dado un RM
export function pesoParaRango(rm: number, repsMin: number, repsMax: number): number {
  const mid = (repsMin + repsMax) / 2;
  const table: [number, number][] = [
    [3, 1.0],
    [4, 0.94],
    [5, 0.90],
    [6, 0.86],
    [7, 0.83],
    [8, 0.80],
    [9, 0.77],
    [10, 0.74],
    [12, 0.70],
    [15, 0.65],
    [20, 0.60],
  ];

  let pct = 0.60;
  for (let i = 0; i < table.length - 1; i++) {
    if (mid <= table[i][0]) {
      pct = table[i][1];
      break;
    }
    if (mid <= table[i + 1][0]) {
      pct = table[i][1] + (table[i + 1][1] - table[i][1]) * (mid - table[i][0]) / (table[i + 1][0] - table[i][0]);
      break;
    }
  }

  return Math.round(rm * pct * 2) / 2;
}

// Format date
export function today(): string {
  return new Date().toISOString().split('T')[0];
}

export function fmtDate(s: string): string {
  if (!s) return '';
  const [, m, d] = s.split('-');
  return `${d}/${m}`;
}

// Días sin sesión
export function diasSinSesion(sesiones: any[]): number {
  if (!sesiones.length) return 999;
  const sorted = [...sesiones].sort((a, b) => b.fecha.localeCompare(a.fecha));
  const last = sorted[0].fecha;
  return Math.floor((new Date().getTime() - new Date(last).getTime()) / 86400000);
}
