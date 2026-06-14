export interface Ejercicio {
  ej: string;
  tipo: 'reps' | 'tiempo';
  prog: number;
  rm: number;
  desc: number;
}

export interface Serie {
  peso: number;
  reps: number;
  notas: string;
}

export interface EjercicioSesion {
  nombre: string;
  tipo: 'reps' | 'tiempo';
  series: Serie[];
}

export interface Sesion {
  fecha: string;
  dia: string;
  ejercicios: EjercicioSesion[];
  notas: string;
}

export interface Antropometria {
  fecha: string;
  peso: number;
  grasa: number;
  magra: number;
  kgGrasa: number;
  ffmi: number;
  cuello: number;
  torax: number;
  brazo: number;
  cintura: number;
  cadera: number;
  pierna: number;
  pant: number;
}

export interface Afiliado {
  id: string;
  nombre: string;
  sexo: 'H' | 'M';
  edad: number;
  peso: number;
  altura: number;
  objetivo: string;
  lesiones: string;
  // Nutricion
  actividad: number;
  objPct: number;
  protKg: number;
  grasKg: number;
  aguaKg: number;
  calorias: number;
  proteina: number;
  carbs: number;
  grasas: number;
  agua: number;
  tmb: number;
  // Composicion corporal
  ffmi: number;
  pctGrasa: number;
  masaMagra: number;
  kgGrasa: number;
  nivel: string;
  // Plan y sesiones
  plan: { [key: string]: Ejercicio[] };
  sesiones: Sesion[];
  antro: Antropometria[];
  created_at: string;
}

export interface AfiliadoCreate {
  nombre: string;
  sexo: 'H' | 'M';
  edad: number;
  peso: number;
  altura: number;
  objetivo?: string;
}
