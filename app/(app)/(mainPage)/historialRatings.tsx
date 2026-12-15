import { View, Text, StyleSheet, SectionList, Pressable } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import LoaderBall from '@/components/animations/animacionCarga';
import {
  useUserRatings, promedio, UserRating, USANDO_DATOS_DE_EJEMPLO,
} from '@/apiConnections/userRatings';

export default function HistorialRatingsScreen() {
  const router = useRouter();
  const { equipo } = useLocalSearchParams<{ equipo?: string }>();
  const { ratings, loading, error, recargar } = useUserRatings();

  if (loading) return <LoaderBall message="Cargando historial..." fullScreen />;

  // Agrupa por partido, del más nuevo al más viejo
  const porPartido = new Map<number, UserRating[]>();
  ratings
    .filter((r) => !equipo || r.playerTeam === equipo)
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
    .forEach((r) => porPartido.set(r.matchId, [...(porPartido.get(r.matchId) ?? []), r]));
  const secciones = [...porPartido.values()].map((data) => ({ partido: data[0], data }));

  return (
    <View style={s.container}>
      <Stack.Screen options={{ title: equipo ?? 'Historial de ratings', headerShown: true }} />
      <SectionList
        sections={secciones}
        keyExtractor={(r) => r.id.toString()}
        contentContainerStyle={s.content}
        refreshing={false}
        onRefresh={recargar}
        ListHeaderComponent={
          USANDO_DATOS_DE_EJEMPLO ? <Text style={s.aviso}>Datos de ejemplo</Text> : null
        }
        ListEmptyComponent={
          <Text style={s.muted}>
            {error ? `${error}. Deslizá hacia abajo para reintentar.` : 'Todavía no hay calificaciones.'}
          </Text>
        }
        renderSectionHeader={({ section }) => {
          const media = promedio(section.data);
          const p = section.partido;
          return (
            <View style={s.cabecera}>
              <View style={{ flex: 1 }}>
                <Text style={s.partido}>{p.homeTeam} vs {p.awayTeam}</Text>
                <Text style={s.detalle}>
                  {new Date(p.date).toLocaleDateString()}, {p.competition}
                </Text>
              </View>
              <Text style={s.media}>{media.toFixed(1)} ★</Text>
            </View>
          );
        }}
        renderItem={({ item }) => (
          <Pressable
            style={({ pressed }) => [s.fila, pressed && { opacity: 0.7 }]}
            disabled={USANDO_DATOS_DE_EJEMPLO}
            onPress={() => router.push({
              pathname: '/ratingJugador',
              params: { id: item.playerId, nombre: item.playerName, equipoNombre: item.playerTeam },
            })}
          >
            <Text style={s.jugador} numberOfLines={1}>• {item.playerName}</Text>
            <View
              style={s.estrellas}
              accessible
              accessibilityLabel={`${item.rating} de 5 estrellas`}
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <Text key={n} style={[s.estrella, item.rating >= n ? s.on : s.off]}>★</Text>
              ))}
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b1220' },
  content: { paddingHorizontal: 16, paddingBottom: 60 },
  aviso: { color: '#f59e0b', textAlign: 'center', marginTop: 12 },
  muted: { color: '#9ca3af', textAlign: 'center', marginTop: 24 },
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 16, paddingBottom: 8, backgroundColor: '#0b1220' },
  partido: { color: '#93c5fd', fontSize: 14, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 },
  detalle: { color: '#9ca3af', fontSize: 12, marginTop: 2 },
  media: { color: '#facc15', fontSize: 16, fontWeight: '700' },
  fila: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0f172a', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 8, marginBottom: 8 },
  jugador: { color: '#e5e7eb', flex: 1, marginRight: 8 },
  estrellas: { flexDirection: 'row' },
  estrella: { fontSize: 16, paddingHorizontal: 4, paddingVertical: 2, marginHorizontal: 2, borderRadius: 6, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.04)' },
  on: { color: '#facc15' },
  off: { color: '#94a3b8' },
});
