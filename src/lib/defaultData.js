export const DEFAULT_DB = [
  {
    nombre: 'Miguel Angel Puchigay',
    objetivo: 'Ganar masa muscular',
    peso: 77.7, altura: 173, edad: 25, sexo: 'H',
    actividad: 1.725,
    calorias: 3148, proteina: 130, carbs: 500, grasas: 70, agua: 4.3, tmb: 1738,
    objPct: 0.05, protKg: 2.0, grasKg: 0.9, aguaKg: 35,
    ffmi: 22.6, pctGrasa: 15.2, masaMagra: 66.5, kgGrasa: 11.2,
    nivel: 'Atlético', lesiones: 'No',
    antro: [
      { fecha: '2026-01-15', peso: 76.0, grasa: 14.0, magra: 65.4, kgGrasa: 10.6, ffmi: 21.4, cuello: 38, torax: 96, brazo: 34.5, cintura: 74, cadera: 95, pierna: 57, pant: 36 },
      { fecha: '2026-03-15', peso: 77.5, grasa: 14.8, magra: 66.0, kgGrasa: 11.5, ffmi: 21.9, cuello: 38.3, torax: 97.5, brazo: 35.5, cintura: 74.5, cadera: 96, pierna: 58, pant: 37 },
      { fecha: '2026-05-01', peso: 78.5, grasa: 15.2, magra: 66.5, kgGrasa: 11.2, ffmi: 22.6, cuello: 38, torax: 99.2, brazo: 36.5, cintura: 75, cadera: 98, pierna: 59.2, pant: 37.8 },
    ],
    sesiones: [
      { fecha: '2026-04-28', dia: 'PUSH', ejercicios: [{ nombre: 'Flat press', tipo: 'reps', series: [{ peso: 95, reps: 8, notas: '' }, { peso: 95, reps: 8, notas: '' }, { peso: 95, reps: 7, notas: 'Fatiga S3' }] }], notas: '' },
      { fecha: '2026-05-12', dia: 'PUSH', ejercicios: [{ nombre: 'Flat press', tipo: 'reps', series: [{ peso: 95, reps: 11, notas: '' }, { peso: 95, reps: 10, notas: '' }, { peso: 95, reps: 10, notas: '' }] }], notas: 'Buena sesión' },
      { fecha: '2026-05-19', dia: 'PUSH', ejercicios: [{ nombre: 'Flat press', tipo: 'reps', series: [{ peso: 99, reps: 8, notas: '' }, { peso: 99, reps: 7, notas: '' }] }], notas: 'Subí peso' },
      { fecha: '2026-05-26', dia: 'PULL', ejercicios: [{ nombre: 'Unilat row', tipo: 'reps', series: [{ peso: 108, reps: 8, notas: '' }, { peso: 108, reps: 7, notas: '' }] }], notas: '' },
    ],
    plan: {
      PUSH: [
        { ej: 'Flat press', rm: 117, prog: 4.5, desc: '3 min', tipo: 'reps' },
        { ej: 'Peck deck', rm: 135, prog: 2.5, desc: '3 min', tipo: 'reps' },
        { ej: 'Elevaciones laterales', rm: 13.8, prog: 2.3, desc: '2 min', tipo: 'reps' },
      ],
      PULL: [
        { ej: 'Unilat row', rm: 130.5, prog: 4.5, desc: '2 min', tipo: 'reps' },
        { ej: 'Preacher curl unilat', rm: 24, prog: 2.0, desc: '2 min', tipo: 'reps' },
      ],
      LEGS: [
        { ej: 'Hack squat', rm: 85, prog: 2.5, desc: '2 min', tipo: 'reps' },
        { ej: 'Hip thrust', rm: 145, prog: 5.0, desc: '2 min', tipo: 'reps' },
        { ej: 'Plank', rm: 0, prog: 5, desc: '1 min', tipo: 'tiempo' },
      ],
    }
  },
  {
    nombre: 'Laura Pérez',
    objetivo: 'Hipertrofia',
    peso: 62, altura: 165, edad: 28, sexo: 'M',
    actividad: 1.55,
    calorias: 2200, proteina: 110, carbs: 270, grasas: 55, agua: 3.1, tmb: 1420,
    objPct: -0.05, protKg: 1.8, grasKg: 0.8, aguaKg: 35,
    ffmi: 18.2, pctGrasa: 22.0, masaMagra: 48.4, kgGrasa: 13.6,
    nivel: 'Atlético', lesiones: 'No',
    antro: [
      { fecha: '2026-03-01', peso: 64, grasa: 24, magra: 48.6, kgGrasa: 15.4, ffmi: 17.9, cuello: 32, torax: 85, brazo: 27, cintura: 70, cadera: 93, pierna: 52, pant: 34 },
      { fecha: '2026-05-01', peso: 62, grasa: 22, magra: 48.4, kgGrasa: 13.6, ffmi: 18.2, cuello: 31.5, torax: 84, brazo: 27.5, cintura: 68, cadera: 92, pierna: 52.5, pant: 34.5 },
    ],
    sesiones: [
      { fecha: '2026-05-27', dia: 'GLÚTEOS', ejercicios: [{ nombre: 'Hip thrust barra', tipo: 'reps', series: [{ peso: 65, reps: 10, notas: '' }, { peso: 65, reps: 9, notas: '' }] }], notas: '' },
    ],
    plan: {
      GLÚTEOS: [
        { ej: 'Hip thrust barra', rm: 80, prog: 2.5, desc: '2 min', tipo: 'reps' },
        { ej: 'Sentadilla sumo', rm: 70, prog: 2.5, desc: '2 min', tipo: 'reps' },
      ],
      'UPPER F': [
        { ej: 'Press mancuernas', rm: 30, prog: 1.5, desc: '2 min', tipo: 'reps' },
        { ej: 'Remo en polea', rm: 35, prog: 1.5, desc: '2 min', tipo: 'reps' },
      ],
    }
  },
]
