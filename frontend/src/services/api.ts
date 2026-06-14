import { Afiliado, AfiliadoCreate, Sesion } from '../types';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL + '/api';

export const api = {
  // Afiliados
  async getAfiliados(): Promise<Afiliado[]> {
    const response = await fetch(`${API_URL}/afiliados`);
    if (!response.ok) throw new Error('Error al obtener afiliados');
    return response.json();
  },

  async getAfiliado(id: string): Promise<Afiliado> {
    const response = await fetch(`${API_URL}/afiliados/${id}`);
    if (!response.ok) throw new Error('Error al obtener afiliado');
    return response.json();
  },

  async createAfiliado(data: AfiliadoCreate): Promise<Afiliado> {
    const response = await fetch(`${API_URL}/afiliados`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Error al crear afiliado');
    return response.json();
  },

  async updateAfiliado(id: string, data: Partial<Afiliado>): Promise<Afiliado> {
    const response = await fetch(`${API_URL}/afiliados/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Error al actualizar afiliado');
    return response.json();
  },

  async deleteAfiliado(id: string): Promise<void> {
    const response = await fetch(`${API_URL}/afiliados/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Error al eliminar afiliado');
  },

  // Sesiones
  async addSesion(afiliadoId: string, sesion: Omit<Sesion, 'id'>): Promise<Afiliado> {
    const response = await fetch(`${API_URL}/afiliados/${afiliadoId}/sesiones`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sesion),
    });
    if (!response.ok) throw new Error('Error al agregar sesión');
    return response.json();
  },

  // Antropometría
  async addAntropometria(afiliadoId: string, medicion: any): Promise<Afiliado> {
    const response = await fetch(`${API_URL}/afiliados/${afiliadoId}/antro`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(medicion),
    });
    if (!response.ok) throw new Error('Error al agregar medición');
    return response.json();
  },

  // Cálculos
  async calcPesoSugerido(
    afiliadoId: string,
    ejNombre: string,
    dia: string,
    repsMin: number,
    repsMax: number,
    prog: number,
    rmBase: number
  ): Promise<number> {
    const params = new URLSearchParams({
      afiliado_id: afiliadoId,
      ej_nombre: ejNombre,
      dia,
      reps_min: repsMin.toString(),
      reps_max: repsMax.toString(),
      prog: prog.toString(),
      rm_base: rmBase.toString(),
    });
    const response = await fetch(`${API_URL}/calculos/peso-sugerido?${params}`, {
      method: 'POST',
    });
    if (!response.ok) throw new Error('Error al calcular peso sugerido');
    const data = await response.json();
    return data.peso_sugerido;
  },

  async calcRepsSugeridas(
    afiliadoId: string,
    ejNombre: string,
    dia: string,
    repsMin: number,
    repsMax: number
  ): Promise<number> {
    const params = new URLSearchParams({
      afiliado_id: afiliadoId,
      ej_nombre: ejNombre,
      dia,
      reps_min: repsMin.toString(),
      reps_max: repsMax.toString(),
    });
    const response = await fetch(`${API_URL}/calculos/reps-sugeridas?${params}`, {
      method: 'POST',
    });
    if (!response.ok) throw new Error('Error al calcular reps sugeridas');
    const data = await response.json();
    return data.reps_sugeridas;
  },

  async calcRM1(peso: number, reps: number): Promise<number> {
    const params = new URLSearchParams({
      peso: peso.toString(),
      reps: reps.toString(),
    });
    const response = await fetch(`${API_URL}/calculos/rm1?${params}`, {
      method: 'POST',
    });
    if (!response.ok) throw new Error('Error al calcular RM1');
    const data = await response.json();
    return data.rm1;
  },
};
