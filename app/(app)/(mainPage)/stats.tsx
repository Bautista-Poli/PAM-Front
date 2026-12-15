import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import LoaderBall from '@/components/animations/animacionCarga';
import {
  useUserRatings, promedio, colorRating, equiposMasEvaluados, USANDO_DATOS_DE_EJEMPLO,
} from '@/apiConnections/userRatings';

export default function EstadisticasScreen() {
  const router = useRouter();
  const { ratings, loading, error, recargar } = useUserRatings();

  if (loading) return <LoaderBall message="Cargando estadísticas..." fullScreen />;

  const partidos = new Set(ratings.map((r) => r.matchId)).size;
  const media = promedio(ratings);
  const equipos = equiposMasEvaluados(ratings);

  return (
    <ScrollView style={s.container} contentContainerStyle={s.content}>
      <Stack.Screen options={{ title: 'Mis estadísticas', headerShown: true }} />
      {USANDO_DATOS_DE_EJEMPLO && <Text style={s.aviso}>Datos de ejemplo</Text>}

      {error ? (
        <Pressable onPress={recargar}>
          <Text style={s.muted}>{error}. Tocá para reintentar.</Text>
        </Pressable>
      ) : ratings.length === 0 ? (
        <Text style={s.muted}>Todavía no calificaste ningún partido. Elegí uno desde el inicio.</Text>
      ) : (
        <>
          <View style={s.marcador}>
            <View style={s.lado}>
              <Text style={s.numero}>{partidos}</Text>
              <Text style={s.muted}>partidos evaluados</Text>
            </View>
            <View style={s.divisor} />
            <View style={s.lado}>
              <Text style={[s.numero, { color: colorRating(media) }]}>{media.toFixed(1)}</Text>
              <Text style={s.muted}>promedio que das</Text>
            </View>
          </View>

          <Text style={s.titulo}>Equipos más evaluados</Text>
          {equipos.map((e) => (
            <Pressable
              key={e.equipo}
              style={({ pressed }) => [s.fila, pressed && { opacity: 0.7 }]}
              onPress={() => router.push({ pathname: '/historialRatings', params: { equipo: e.equipo } })}
            >
              <View style={s.filaTexto}>
                <Text style={s.equipo}>{e.equipo}</Text>
                <Text style={s.muted2}>Partidos: {e.partidos}. Calificaciones: {e.calificaciones}</Text>
                <View style={s.barraFondo}>
                  <View style={[s.barra, { width: `${(e.partidos / equipos[0].partidos) * 100}%` }]} />
                </View>
              </View>
              <Text style={[s.nota, { color: colorRating(e.promedio) }]}>{e.promedio.toFixed(1)}</Text>
            </Pressable>
          ))}

          <Pressable style={s.boton} onPress={() => router.push('/historialRatings')}>
            <Text style={s.botonTexto}>Ver historial completo</Text>
          </Pressable>
        </>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#112336' },
  content: { padding: 20, gap: 12, paddingBottom: 60 },
  aviso: { color: '#f59e0b', textAlign: 'center' },
  marcador: { flexDirection: 'row', backgroundColor: '#12263A', borderRadius: 14, borderWidth: 1, borderColor: '#1E6091', paddingVertical: 20, marginBottom: 12 },
  lado: { flex: 1, alignItems: 'center' },
  divisor: { width: 1, backgroundColor: '#1E6091' },
  numero: { color: '#fff', fontSize: 48, fontWeight: '800', fontVariant: ['tabular-nums'] },
  muted: { color: '#94a3b8', textAlign: 'center' },
  muted2: { color: '#94a3b8', fontSize: 12 },
  titulo: { color: '#e9ebee', fontSize: 18, fontWeight: '600' },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 10 },
  filaTexto: { flex: 1, gap: 4 },
  equipo: { color: '#fff', fontSize: 16, fontWeight: '700' },
  barraFondo: { height: 6, borderRadius: 3, backgroundColor: '#12263A' },
  barra: { height: 6, borderRadius: 3, backgroundColor: '#A9D6E5' },
  nota: { fontSize: 22, fontWeight: '800' },
  boton: { backgroundColor: '#1E6091', borderRadius: 14, paddingVertical: 14, marginTop: 12 },
  botonTexto: { color: '#fff', fontWeight: '600', textAlign: 'center' },
});
