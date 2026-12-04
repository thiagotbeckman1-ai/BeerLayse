import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Image, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { deleteEntry, listEntries, type DiaryEntry } from '@/lib/diary';
import { colors, radius } from '@/lib/theme';

export default function DiaryScreen() {
  const [entries, setEntries] = useState<DiaryEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setError(null);
      setEntries(await listEntries());
    } catch (e) {
      setError((e as Error).message);
      setEntries((prev) => prev ?? []);
    }
  }, []);

  // recarrega sempre que a aba ganha foco (URLs assinadas expiram em 1 h)
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const confirmDelete = (entry: DiaryEntry) =>
    Alert.alert('Remover do diário?', `${entry.analysis.name} será apagada junto com a foto.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover', style: 'destructive',
        onPress: async () => {
          try {
            await deleteEntry(entry.id);
            setEntries((prev) => prev?.filter((e) => e.id !== entry.id) ?? []);
          } catch (e) {
            Alert.alert('Erro', (e as Error).message);
          }
        },
      },
    ]);

  if (entries === null) {
    return <View style={s.center}><ActivityIndicator color={colors.bottle} /></View>;
  }

  return (
    <FlatList
      data={entries}
      keyExtractor={(e) => e.id}
      contentContainerStyle={s.list}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      ListHeaderComponent={error ? <Text style={s.error} accessibilityRole="alert">{error}</Text> : null}
      ListEmptyComponent={
        <View style={s.empty}>
          <Text style={s.emptyTitle}>Nenhuma cerveja salva ainda</Text>
          <Text style={s.emptyText}>Analise uma cerveja e toque em “Salvar no meu diário”.</Text>
        </View>
      }
      renderItem={({ item }) => (
        <View style={s.item}>
          {item.imageUrl ? <Image source={{ uri: item.imageUrl }} style={s.thumb} /> : <View style={[s.thumb, { backgroundColor: colors.foamDim }]} />}
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={s.name}>{item.analysis.name}</Text>
            <Text numberOfLines={1} style={s.sub}>
              {item.analysis.style}{item.analysis.abv != null ? ` · ${item.analysis.abv}%` : ''}
            </Text>
            <View style={s.stars} accessibilityLabel={`Sua nota: ${item.rating} de 5`}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Ionicons key={n} name={n <= item.rating ? 'star' : 'star-outline'} size={14} color={n <= item.rating ? colors.amber : 'rgba(43,58,133,0.25)'} />
              ))}
            </View>
            {item.review ? <Text numberOfLines={2} style={s.review}>{item.review}</Text> : null}
            <Text style={s.date}>{new Date(item.createdAt).toLocaleDateString('pt-BR')}</Text>
          </View>
          <Pressable onPress={() => confirmDelete(item)} hitSlop={10} accessibilityRole="button" accessibilityLabel={`Remover ${item.analysis.name}`} style={{ alignSelf: 'flex-start' }}>
            <Ionicons name="trash-outline" size={22} color="rgba(42,20,16,0.5)" />
          </Pressable>
        </View>
      )}
    />
  );
}

const s = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { padding: 16, gap: 12, flexGrow: 1 },
  item: { flexDirection: 'row', gap: 12, backgroundColor: colors.white, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, padding: 12 },
  thumb: { width: 92, height: 92, borderRadius: radius.md },
  name: { fontSize: 18, fontWeight: '800', color: colors.malt },
  sub: { fontSize: 14, color: colors.muted },
  stars: { flexDirection: 'row', marginTop: 4 },
  review: { marginTop: 4, fontSize: 14, color: colors.malt },
  date: { marginTop: 4, fontSize: 12, color: 'rgba(42,20,16,0.5)' },
  empty: { backgroundColor: colors.foamDim, borderRadius: radius.lg, padding: 28, alignItems: 'center' },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: colors.malt },
  emptyText: { marginTop: 4, fontSize: 15, color: colors.muted, textAlign: 'center' },
  error: { color: colors.danger, marginBottom: 8 },
});
