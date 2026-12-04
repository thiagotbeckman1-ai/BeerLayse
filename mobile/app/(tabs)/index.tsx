import { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';
import { Ionicons } from '@expo/vector-icons';
import BeerCard from '@/components/BeerCard';
import PairingSection from '@/components/PairingSection';
import RatingInput from '@/components/RatingInput';
import ShareCard from '@/components/ShareCard';
import { ApiError, analyzeBeer } from '@/lib/api';
import { saveEntry } from '@/lib/diary';
import { prepareImage, type PreparedImage } from '@/lib/image';
import { useSession } from '@/lib/session';
import { supabase } from '@/lib/supabase';
import { colors, radius } from '@/lib/theme';
import type { BeerAnalysis } from '@/lib/types';

type Status = 'idle' | 'loading' | 'done' | 'error';

export default function AnalyzeScreen() {
  const { session } = useSession();
  const cardRef = useRef<View>(null);

  const [photo, setPhoto] = useState<PreparedImage | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);
  const [quota, setQuota] = useState(false);
  const [beer, setBeer] = useState<BeerAnalysis | null>(null);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState<'save' | 'share' | null>(null);

  const reset = () => {
    setPhoto(null); setBeer(null); setStatus('idle'); setError(null); setQuota(false);
    setRating(0); setReview(''); setSaved(false);
  };

  const pick = async (source: 'camera' | 'library') => {
    const perm = source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permissão necessária', source === 'camera'
        ? 'Permita o acesso à câmera nos Ajustes do aparelho para fotografar o rótulo.'
        : 'Permita o acesso às fotos nos Ajustes do aparelho.');
      return;
    }
    const result = source === 'camera'
      ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 1 })
      : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
    if (result.canceled || !result.assets[0]) return;

    const asset = result.assets[0];
    reset();
    try {
      setPhoto(await prepareImage(asset.uri, asset.width, asset.height));
    } catch {
      setError('Não foi possível ler essa imagem. Tente outra.');
      setStatus('error');
    }
  };

  const analyze = async () => {
    if (!photo || !session) return;
    setStatus('loading'); setError(null); setQuota(false); setSaved(false);
    try {
      setBeer(await analyzeBeer(photo.dataUrl, session.access_token));
      setStatus('done');
    } catch (e) {
      const err = e as ApiError;
      if (err.status === 401) await supabase.auth.signOut(); // sessão inválida: volta ao login
      setQuota(err.code === 'quota');
      setError(err.message || 'Falha na análise.');
      setStatus('error');
    }
  };

  const save = async () => {
    if (!photo || !beer) return;
    setBusy('save');
    try {
      const thumb = await prepareImage(photo.uri, photo.width, photo.height, 900, 0.8); // diário usa versão menor
      await saveEntry({ imageBase64: thumb.base64, analysis: beer, rating, review });
      setSaved(true);
    } catch (e) {
      Alert.alert('Não foi possível salvar', (e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const share = async () => {
    setBusy('share');
    try {
      const uri = await captureRef(cardRef, { format: 'png', quality: 1, width: 1080, height: 1350, result: 'tmpfile' });
      if (!(await Sharing.isAvailableAsync())) {
        Alert.alert('Compartilhamento indisponível', 'Este aparelho não permite compartilhar arquivos.');
        return;
      }
      await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: `${beer?.name ?? 'Cerveja'} no Beerlyze` });
    } catch {
      Alert.alert('Não foi possível gerar o card', 'Tente novamente.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
      <Text style={s.h1}>Que cerveja é essa?</Text>
      <Text style={s.lead}>Tire uma foto do rótulo e veja estilo, amargor, teor alcoólico e o que servir junto.</Text>

      {photo ? (
        <View style={s.preview}>
          <Image source={{ uri: photo.uri }} style={s.previewImg} resizeMode="contain" accessibilityLabel="Foto da cerveja selecionada" />
          {status !== 'loading' && (
            <Pressable onPress={reset} style={s.swap} accessibilityRole="button">
              <Ionicons name="close" size={16} color={colors.foam} />
              <Text style={s.swapText}>Trocar foto</Text>
            </Pressable>
          )}
        </View>
      ) : (
        <View style={s.drop}>
          <Text style={s.dropTitle}>Fotografe o rótulo</Text>
          <Text style={s.dropText}>Enquadre o rótulo inteiro, com boa luz.</Text>
          <Pressable onPress={() => pick('camera')} style={s.btnDark} accessibilityRole="button">
            <Ionicons name="camera" size={20} color={colors.foam} />
            <Text style={s.btnDarkText}>Usar câmera</Text>
          </Pressable>
          <Pressable onPress={() => pick('library')} style={s.btnLight} accessibilityRole="button">
            <Ionicons name="images-outline" size={20} color={colors.bottle} />
            <Text style={s.btnLightText}>Escolher da galeria</Text>
          </Pressable>
        </View>
      )}

      {photo && status !== 'done' && (
        <Pressable onPress={analyze} disabled={status === 'loading'} style={[s.analyze, status === 'loading' && { opacity: 0.75 }]} accessibilityRole="button">
          {status === 'loading' ? (
            <><ActivityIndicator color={colors.malt} /><Text style={s.analyzeText}>Analisando rótulo…</Text></>
          ) : (
            <><Ionicons name="sparkles" size={20} color={colors.malt} /><Text style={s.analyzeText}>Analisar cerveja</Text></>
          )}
        </Pressable>
      )}

      {status === 'error' && error && (
        <View style={s.errorBox} accessibilityRole="alert">
          <Text style={s.errorText}>{error}{quota ? ' Assinantes do plano Pro têm limite maior; veja a aba Conta.' : ''}</Text>
        </View>
      )}

      {status === 'done' && beer && photo && (
        <View style={{ gap: 28, marginTop: 8 }}>
          <BeerCard beer={beer} />
          <PairingSection pairings={beer.pairings} />
          <RatingInput rating={rating} review={review} onRating={setRating} onReview={setReview} />

          <View style={{ gap: 14 }}>
            <Text style={s.h2} accessibilityRole="header">Card para compartilhar</Text>
            <ShareCard cardRef={cardRef} imageUri={photo.uri} beer={beer} rating={rating} review={review} />
            <Pressable onPress={share} disabled={busy !== null} style={[s.btnDark, busy && { opacity: 0.6 }]} accessibilityRole="button">
              {busy === 'share' ? <ActivityIndicator color={colors.foam} /> : <Ionicons name="share-outline" size={20} color={colors.foam} />}
              <Text style={s.btnDarkText}>Compartilhar card</Text>
            </Pressable>
          </View>

          <Pressable onPress={save} disabled={saved || busy !== null} style={[s.btnDark, saved && { backgroundColor: colors.hop }, busy === 'save' && { opacity: 0.6 }]} accessibilityRole="button">
            {busy === 'save' ? <ActivityIndicator color={colors.foam} /> : <Ionicons name={saved ? 'checkmark' : 'bookmark-outline'} size={20} color={colors.foam} />}
            <Text style={s.btnDarkText}>{saved ? 'Salvo no diário' : 'Salvar no meu diário'}</Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { padding: 16, paddingBottom: 48, gap: 16 },
  h1: { fontSize: 32, fontWeight: '800', color: colors.malt, lineHeight: 36 },
  h2: { fontSize: 24, fontWeight: '800', color: colors.malt },
  lead: { fontSize: 16, color: colors.muted, lineHeight: 22 },
  drop: { backgroundColor: colors.foamDim, borderRadius: radius.lg, borderWidth: 2, borderStyle: 'dashed', borderColor: 'rgba(43,58,133,0.3)', padding: 24, gap: 12, alignItems: 'stretch' },
  dropTitle: { fontSize: 20, fontWeight: '700', color: colors.malt, textAlign: 'center' },
  dropText: { fontSize: 14, color: colors.muted, textAlign: 'center', marginBottom: 6 },
  preview: { backgroundColor: colors.malt, borderRadius: radius.lg, overflow: 'hidden' },
  previewImg: { width: '100%', height: 360 },
  swap: { position: 'absolute', top: 12, right: 12, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(43,58,133,0.9)', borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 8 },
  swapText: { color: colors.foam, fontSize: 14 },
  btnDark: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: colors.bottle, borderRadius: radius.pill, paddingVertical: 15 },
  btnDarkText: { color: colors.foam, fontSize: 16, fontWeight: '700' },
  btnLight: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1, borderColor: colors.bottle, borderRadius: radius.pill, paddingVertical: 15 },
  btnLightText: { color: colors.bottle, fontSize: 16, fontWeight: '700' },
  analyze: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: colors.amber, borderRadius: radius.pill, paddingVertical: 17 },
  analyzeText: { color: colors.malt, fontSize: 18, fontWeight: '700' },
  errorBox: { backgroundColor: colors.dangerBg, borderRadius: radius.md, padding: 14 },
  errorText: { color: colors.danger, fontSize: 15 },
});
