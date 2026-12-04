import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '@/lib/theme';
import type { Pairing } from '@/lib/types';

const META: Record<Pairing['category'], { label: string; icon: keyof typeof Ionicons.glyphMap }> = {
  prato: { label: 'Pratos', icon: 'restaurant-outline' },
  petisco: { label: 'Petiscos', icon: 'fast-food-outline' },
  queijo: { label: 'Queijos', icon: 'nutrition-outline' },
  sobremesa: { label: 'Sobremesas', icon: 'ice-cream-outline' },
};

export default function PairingSection({ pairings }: { pairings: Pairing[] }) {
  const groups = (Object.keys(META) as Pairing['category'][])
    .map((cat) => ({ cat, items: pairings.filter((p) => p.category === cat) }))
    .filter((g) => g.items.length > 0);

  return (
    <View>
      <Text style={s.title} accessibilityRole="header">Para comer com ela</Text>
      {groups.map(({ cat, items }) => (
        <View key={cat} style={{ marginTop: 16 }}>
          <View style={s.groupHead}>
            <Ionicons name={META[cat].icon} size={16} color={colors.hop} />
            <Text style={s.groupLabel}>{META[cat].label}</Text>
          </View>
          <View style={s.list}>
            {items.map((p, i) => (
              <View key={p.dish} style={[s.item, i > 0 && s.itemBorder]}>
                <Text style={s.dish}>{p.dish}</Text>
                <Text style={s.why}>{p.why}</Text>
              </View>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '800', color: colors.malt },
  groupHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  groupLabel: { fontSize: 16, fontWeight: '600', color: colors.hop },
  list: { marginTop: 8, backgroundColor: colors.white, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line },
  item: { padding: 14 },
  itemBorder: { borderTopWidth: 1, borderTopColor: colors.line },
  dish: { fontSize: 16, fontWeight: '600', color: colors.malt },
  why: { marginTop: 2, fontSize: 14, color: colors.muted },
});
