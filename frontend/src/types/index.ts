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

export interface Afiliado {
  id: string;
  nombre: string;
  sexo: 'H' | 'M';
  edad: number;
  peso: number;
  altura: number;
  plan: { [key: string]: Ejercicio[] };
  sesiones: Sesion[];
  created_at: string;
}

export interface AfiliadoCreate {
  nombre: string;
  sexo: 'H' | 'M';
  edad: number;
  peso: number;
  altura: number;
}
