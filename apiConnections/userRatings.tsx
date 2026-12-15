import { API_BASE, handleResponse } from './config';
import { useCallback, useState } from 'react';
import { useAuth } from '@/auth/authContext';
import { useFocusEffect } from 'expo-router';
import { UserRating } from './types';


export async function getUserRatings(userId: number): Promise<UserRating[]> {
  const res = await fetch(`${API_BASE}/user-stats?userId=${userId}`);
  return handleResponse(res, 'Error al obtener los estadisticas de ratings del usuario');
}



export function useUserRatings() {
  const { user } = useAuth();
  const userId = user?.id;
  const [ratings, setRatings] = useState<UserRating[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const recargar = useCallback(async () => {
    if (!userId) return;
    try {
      setError(null);
      setRatings(await getUserRatings(userId));
    } catch (e: any) {
      setError(e.message ?? 'No se pudieron cargar tus calificaciones');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useFocusEffect(useCallback(() => { recargar(); }, [recargar]));

  return { ratings, loading, error, recargar };
  }

export const promedio = (rs: UserRating[]) =>
  rs.length ? rs.reduce((s, r) => s + r.rating, 0) / rs.length : 0;

export const colorRating = (n: number) =>
  n >= 4.5 ? '#10b981' : n >= 3 ? '#0bbbf5' : n >= 2.5 ? '#f59e0b' : '#e80f0f';

export function equiposMasEvaluados(rs: UserRating[], max = 5) {
  const porEquipo = new Map<string, UserRating[]>();
  rs.forEach((r) => porEquipo.set(r.playerTeam, [...(porEquipo.get(r.playerTeam) ?? []), r]));
  return [...porEquipo]
    .map(([equipo, filas]) => ({
      equipo,
      partidos: new Set(filas.map((f) => f.matchId)).size,
      calificaciones: filas.length,
      promedio: promedio(filas),
    }))
    .sort((a, b) => b.partidos - a.partidos || b.calificaciones - a.calificaciones)
    .slice(0, max);
}
