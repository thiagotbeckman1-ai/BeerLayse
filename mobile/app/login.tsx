import { useState } from 'react';
import {
  ActivityIndicator, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { supabase } from '@/lib/supabase';
import { colors, radius } from '@/lib/theme';

type Step = 'email' | 'code';

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendCode = async () => {
    setBusy(true);
    setError(null);
    const { error: err } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: true } });
    setBusy(false);
    if (err) setError('Não foi possível enviar o código. Confira o e-mail e tente de novo.');
    else setStep('code');
  };

  const verify = async () => {
    setBusy(true);
    setError(null);
    const { error: err } = await supabase.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: 'email' });
    setBusy(false);
    if (err) setError('Código inválido ou expirado. Peça um novo.');
    // sucesso: o SessionProvider detecta a sessão e o guard troca de rota
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.foam }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={[s.container, { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 24 }]} keyboardShouldPersistTaps="handled">
        <Image source={require('../assets/logo.png')} style={s.logo} accessibilityLabel="Logo do Beerlyze" />
        <Text style={s.title} accessibilityRole="header">Entrar no Beerlyze</Text>

        {step === 'email' ? (
          <>
            <Text style={s.lead}>Informe seu e-mail e enviaremos um código de acesso. Sem senha.</Text>
            <Text style={s.label}>E-mail</Text>
            <TextInput
              value={email} onChangeText={setEmail} style={s.input}
              keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress"
            />
            <PrimaryButton label="Enviar código" busy={busy} disabled={!email.includes('@')} onPress={sendCode} />
          </>
        ) : (
          <>
            <Text style={s.lead}>Enviamos um código para {email}. Digite-o abaixo.</Text>
            <Text style={s.label}>Código</Text>
            <TextInput
              value={code} onChangeText={setCode} style={[s.input, s.codeInput]}
              keyboardType="number-pad" autoComplete="one-time-code" textContentType="oneTimeCode" maxLength={10}
            />
            <PrimaryButton label="Entrar" busy={busy} disabled={code.trim().length < 6} onPress={verify} />
            <Pressable onPress={() => { setStep('email'); setCode(''); setError(null); }} style={{ marginTop: 14 }}>
              <Text style={s.link}>Usar outro e-mail</Text>
            </Pressable>
          </>
        )}

        {error && <Text style={s.error} accessibilityRole="alert">{error}</Text>}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function PrimaryButton({ label, onPress, busy, disabled }: { label: string; onPress: () => void; busy?: boolean; disabled?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={busy || disabled}
      accessibilityRole="button"
      style={({ pressed }) => [s.button, (busy || disabled) && { opacity: 0.55 }, pressed && { backgroundColor: colors.bottleSoft }]}
    >
      {busy ? <ActivityIndicator color={colors.foam} /> : <Text style={s.buttonText}>{label}</Text>}
    </Pressable>
  );
}

const s = StyleSheet.create({
  container: { paddingHorizontal: 24, maxWidth: 520, width: '100%', alignSelf: 'center' },
  logo: { width: 96, height: 96, borderRadius: 24, alignSelf: 'center' },
  title: { marginTop: 20, fontSize: 30, fontWeight: '800', color: colors.malt, textAlign: 'center' },
  lead: { marginTop: 8, marginBottom: 20, fontSize: 16, color: colors.muted, textAlign: 'center' },
  label: { fontSize: 14, color: colors.muted, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, backgroundColor: colors.white, padding: 14, fontSize: 17, color: colors.malt, marginBottom: 16 },
  codeInput: { textAlign: 'center', fontSize: 24, letterSpacing: 6 },
  button: { backgroundColor: colors.bottle, borderRadius: radius.pill, paddingVertical: 16, alignItems: 'center' },
  buttonText: { color: colors.foam, fontSize: 17, fontWeight: '700' },
  link: { color: colors.bottle, fontSize: 15, textAlign: 'center', textDecorationLine: 'underline' },
  error: { marginTop: 16, color: colors.danger, textAlign: 'center', fontSize: 14 },
});
