import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '@/lib/theme';

type Props = { rating: number; review: string; onRating: (n: number) => void; onReview: (s: string) => void };

export default function RatingInput({ rating, review, onRating, onReview }: Props) {
  return (
    <View style={s.box}>
      <Text style={s.title} accessibilityRole="header">Sua avaliação</Text>
      <View style={s.stars} accessibilityRole="radiogroup">
        {[1, 2, 3, 4, 5].map((n) => (
          <Pressable
            key={n}
            onPress={() => onRating(rating === n ? 0 : n)}
            hitSlop={6}
            accessibilityRole="radio"
            accessibilityState={{ checked: rating === n }}
            accessibilityLabel={`${n} ${n === 1 ? 'estrela' : 'estrelas'}`}
          >
            <Ionicons name={n <= rating ? 'star' : 'star-outline'} size={36} color={n <= rating ? colors.amber : 'rgba(43,58,133,0.3)'} />
          </Pressable>
        ))}
      </View>
      <Text style={s.label}>O que você achou?</Text>
      <TextInput
        value={review}
        onChangeText={(t) => onReview(t.slice(0, 180))}
        multiline
        placeholder="Ex.: Cítrica, amarga na medida e ótima com torresmo."
        placeholderTextColor="rgba(42,20,16,0.4)"
        style={s.input}
        maxLength={180}
      />
      <Text style={s.count}>{review.length}/180</Text>
    </View>
  );
}

const s = StyleSheet.create({
  box: { backgroundColor: colors.white, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, padding: 18 },
  title: { fontSize: 20, fontWeight: '800', color: colors.malt },
  stars: { flexDirection: 'row', gap: 6, marginTop: 12 },
  label: { marginTop: 16, fontSize: 14, color: colors.muted },
  input: { marginTop: 6, minHeight: 80, textAlignVertical: 'top', borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, backgroundColor: colors.foam, padding: 12, fontSize: 16, color: colors.malt },
  count: { marginTop: 4, textAlign: 'right', fontSize: 12, color: 'rgba(42,20,16,0.5)' },
});
