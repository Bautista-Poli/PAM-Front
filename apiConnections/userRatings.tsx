import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';

// TODO: poné en false cuando conectes tu backend en getUserRatings()
export const USANDO_DATOS_DE_EJEMPLO = true;

// Una fila por cada calificación que hizo el usuario
export interface UserRating {
  id: number;
  matchId: number;
  date: string; // ISO con hora
  homeTeam: string;
  awayTeam: string;
  competition: string;
  playerId: number;
  playerName: string;
  playerTeam: string;
  rating: number; // 0 a 5
}

const fila = (
  id: number, matchId: number, date: string, homeTeam: string, awayTeam: string,
  competition: string, playerName: string, playerTeam: string, rating: number,
): UserRating => ({ id, matchId, date, homeTeam, awayTeam, competition, playerId: id, playerName, playerTeam, rating });

const EJEMPLO: UserRating[] = [
  fila(1, 10, '2026-12-12T21:00:00Z', 'Equipo A', 'Equipo B', 'Liga de ejemplo', 'Jugador 1', 'Equipo A', 4.5),
  fila(2, 10, '2026-12-12T21:00:00Z', 'Equipo A', 'Equipo B', 'Liga de ejemplo', 'Jugador 2', 'Equipo B', 3),
  fila(3, 11, '2026-12-06T19:00:00Z', 'Equipo C', 'Equipo A', 'Liga de ejemplo', 'Jugador 1', 'Equipo A', 2.5),
];

export async function getUserRatings(): Promise<UserRating[]> {
  if (USANDO_DATOS_DE_EJEMPLO) return EJEMPLO;
  // Reemplazá esto por la llamada a tu API, con el mismo cliente y auth que getMatches.
  // Tiene que devolver las calificaciones del usuario logueado como UserRating[].
  throw new Error('Falta conectar getUserRatings con el backend');
}

// Recarga cada vez que se vuelve a la pantalla
export function useUserRatings() {
  const [ratings, setRatings] = useState<UserRating[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const recargar = useCallback(async () => {
    try {
      setError(null);
      setRatings(await getUserRatings());
    } catch (e: any) {
      setError(e.message ?? 'No se pudieron cargar tus calificaciones');
    } finally {
      setLoading(false);
    }
  }, []);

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
