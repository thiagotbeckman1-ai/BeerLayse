import { createClient } from '@/lib/supabase/client';
import type { BeerAnalysis } from './ai/schema';

export type DiaryEntry = {
  id: string;
  createdAt: string;
  imageUrl: string; // URL assinada (expira em 1 h)
  analysis: BeerAnalysis;
  rating: number; // 0 a 5
  review: string;
};

const BUCKET = 'beer-photos';

export async function listEntries(): Promise<DiaryEntry[]> {
  const sb = createClient();
  const { data, error } = await sb
    .from('diary_entries')
    .select('id, image_path, analysis, rating, review, created_at')
    .order('created_at', { ascending: false })
    .limit(100);
  if (error || !data?.length) return [];

  const { data: signed } = await sb.storage.from(BUCKET).createSignedUrls(data.map((d) => d.image_path), 3600);
  const urls = new Map((signed ?? []).map((s) => [s.path, s.signedUrl]));

  return data.map((d) => ({
    id: d.id,
    createdAt: d.created_at,
    imageUrl: urls.get(d.image_path) ?? '',
    analysis: d.analysis as BeerAnalysis,
    rating: d.rating,
    review: d.review,
  }));
}

export async function saveEntry(entry: {
  imageDataUrl: string;
  analysis: BeerAnalysis;
  rating: number;
  review: string;
}): Promise<void> {
  const sb = createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) throw new Error('Entre na sua conta para salvar.');

  const blob = await (await fetch(entry.imageDataUrl)).blob();
  const path = `${user.id}/${crypto.randomUUID()}.jpg`; // pasta = id do usuário (exigido pelas policies)

  const up = await sb.storage.from(BUCKET).upload(path, blob, { contentType: 'image/jpeg' });
  if (up.error) throw new Error('Não foi possível enviar a foto.');

  const ins = await sb.from('diary_entries').insert({
    image_path: path,
    analysis: entry.analysis,
    rating: entry.rating,
    review: entry.review,
  });
  if (ins.error) {
    await sb.storage.from(BUCKET).remove([path]); // não deixa foto órfã
    throw new Error('Não foi possível salvar no diário.');
  }
}

export async function deleteEntry(id: string): Promise<void> {
  const sb = createClient();
  const { data } = await sb.from('diary_entries').select('image_path').eq('id', id).maybeSingle();
  await sb.from('diary_entries').delete().eq('id', id);
  if (data?.image_path) await sb.storage.from(BUCKET).remove([data.image_path]);
}
