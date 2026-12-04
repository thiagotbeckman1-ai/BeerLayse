import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { getMe, type MeInfo } from '@/lib/api';
import { useSession } from '@/lib/session';
import { supabase } from '@/lib/supabase';
import { colors, radius } from '@/lib/theme';

export default function AccountScreen() {
  const { session } = useSession();
  const [me, setMe] = useState<MeInfo | null>(null);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (!session) return;
      getMe(session.access_token).then(setMe).catch((e: Error) => setError(e.message));
    }, [session]),
  );

  const signOut = () =>
    Alert.alert('Sair da conta?', undefined, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: () => supabase.auth.signOut() },
    ]);

  return (
    <ScrollView contentContainerStyle={s.container}>
      <View style={s.card}>
        <Text style={s.label}>Conta</Text>
        <Text style={s.email}>{session?.user.email}</Text>
      </View>

      <View style={s.card}>
        <Text style={s.label}>Plano</Text>
        {me ? (
          <>
            <Text style={s.plan}>{me.plan === 'pro' ? 'Beerlyze Pro' : 'Gratuito'}</Text>
            <Text style={s.usage}>
              {me.used} de {me.limit} análises usadas neste mês.
              {me.periodEnd ? ` Renova em ${new Date(me.periodEnd).toLocaleDateString('pt-BR')}.` : ''}
            </Text>
            <View style={s.track} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: me.limit, now: me.used }}>
              <View style={[s.fill, { width: `${Math.min(100, (me.used / me.limit) * 100)}%` }]} />
            </View>
          </>
        ) : error ? (
          <Text style={s.error}>{error}</Text>
        ) : (
          <ActivityIndicator color={colors.bottle} style={{ alignSelf: 'flex-start', marginTop: 8 }} />
        )}
      </View>

      <Pressable onPress={signOut} style={s.signOut} accessibilityRole="button">
        <Text style={s.signOutText}>Sair</Text>
      </Pressable>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { padding: 16, gap: 14 },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, padding: 18 },
  label: { fontSize: 13, color: colors.muted },
  email: { marginTop: 4, fontSize: 17, fontWeight: '600', color: colors.malt },
  plan: { marginTop: 4, fontSize: 24, fontWeight: '800', color: colors.malt },
  usage: { marginTop: 4, fontSize: 15, color: colors.muted },
  track: { marginTop: 12, height: 8, borderRadius: 4, backgroundColor: colors.foamDim, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: colors.amber },
  error: { marginTop: 6, color: colors.danger },
  signOut: { borderWidth: 1, borderColor: colors.bottle, borderRadius: radius.pill, paddingVertical: 15, alignItems: 'center' },
  signOutText: { color: colors.bottle, fontSize: 16, fontWeight: '700' },
});
