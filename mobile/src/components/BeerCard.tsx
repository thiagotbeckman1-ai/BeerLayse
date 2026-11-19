import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScoreRing from './ScoreRing';
import SensoryChart from './SensoryChart';
import { colors, radius } from '@/lib/theme';
import type { BeerAnalysis } from '@/lib/types';

function Spec({ icon, label, value }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string }) {
  return (
    <View style={s.spec}>
      <Ionicons name={icon} size={18} color={colors.amberDeep} style={{ marginTop: 2 }} />
      <View style={{ flex: 1 }}>
        <Text style={s.specLabel}>{label}</Text>
        <Text style={s.specValue}>{value}</Text>
      </View>
    </View>
  );
}

export default function BeerCard({ beer }: { beer: BeerAnalysis }) {
  const lowConfidence = !beer.identified || beer.confidence < 0.6;
  const est = beer.estimated ? ' (estimado)' : '';

  return (
    <View style={s.card}>
      {lowConfidence && (
        <View style={s.warn} accessibilityRole="alert">
          <Ionicons name="warning-outline" size={18} color={colors.amberDeep} />
          <Text style={s.warnText}>
            Não tenho certeza desta identificação. Tente uma foto mais próxima do rótulo, com boa luz.
          </Text>
        </View>
      )}

      <View style={s.head}>
        <View style={{ flex: 1 }}>
          <Text style={s.name}>{beer.name}</Text>
          <Text style={s.sub}>
            {beer.style}
            {beer.brewery ? ` · ${beer.brewery}` : ''}
          </Text>
        </View>
        <ScoreRing score={beer.score} />
      </View>

      <Text style={s.summary}>{beer.summary}</Text>

      <View style={s.specs}>
        <Spec icon="flame-outline" label="Teor alcoólico" value={beer.abv != null ? `${beer.abv}% ABV${est}` : '—'} />
        <Spec icon="water-outline" label="Amargor" value={beer.ibu != null ? `${beer.ibu} IBU${est}` : '—'} />
        <Spec icon="earth-outline" label="País de origem" value={beer.country} />
        <Spec icon="thermometer-outline" label="Temperatura ideal" value={beer.servingTemp} />
        <Spec icon="wine-outline" label="Copo indicado" value={beer.glass} />
      </View>

      <View style={s.sensory}>
        <Text style={s.h3}>Perfil sensorial</Text>
        <View style={{ alignItems: 'center' }}>
          <SensoryChart sensory={beer.sensory} />
        </View>
        <View style={s.chips}>
          {beer.tastingNotes.map((n) => (
            <View key={n} style={s.chip}>
              <Text style={s.chipText}>{n}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, overflow: 'hidden' },
  warn: { flexDirection: 'row', gap: 8, backgroundColor: 'rgba(238,169,3,0.15)', padding: 14 },
  warnText: { flex: 1, color: colors.amberDeep, fontSize: 14 },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 18 },
  name: { fontSize: 26, fontWeight: '800', color: colors.malt, lineHeight: 30 },
  sub: { marginTop: 4, color: colors.muted, fontSize: 15 },
  summary: { paddingHorizontal: 18, color: colors.muted, fontSize: 15, lineHeight: 22 },
  specs: { padding: 18, gap: 14 },
  spec: { flexDirection: 'row', gap: 10 },
  specLabel: { fontSize: 12, color: colors.muted },
  specValue: { fontSize: 16, fontWeight: '600', color: colors.malt },
  sensory: { padding: 18, backgroundColor: colors.foam, borderTopWidth: 1, borderTopColor: colors.line },
  h3: { fontSize: 18, fontWeight: '700', color: colors.malt, marginBottom: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  chip: { backgroundColor: colors.bottle, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 5 },
  chipText: { color: colors.foam, fontSize: 14 },
});
