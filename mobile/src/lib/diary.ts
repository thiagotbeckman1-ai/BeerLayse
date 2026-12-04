import { decode } from 'base64-arraybuffer';
import { supabase } from './supabase';
import type { BeerAnalysis } from './types';

export type DiaryEntry = {
  id: string;
  createdAt: string;
  imageUrl: string; // URL assinada (expira em 1 h)
  analysis: BeerAnalysis;
  rating: number;
  review: string;
};

const BUCKET = 'beer-photos';

export async function listEntries(): Promise<DiaryEntry[]> {
  const { data, error } = await supabase
    .from('diary_entries')
    .select('id, image_path, analysis, rating, review, created_at')
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) throw new Error('Não foi possível carregar o diário.');
  if (!data?.length) return [];

  const { data: signed } = await supabase.storage
    .from(BUCKET)
    .createSignedUrls(data.map((d) => d.image_path), 3600);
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
  imageBase64: string;
  analysis: BeerAnalysis;
  rating: number;
  review: string;
}): Promise<void> {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error('Entre na sua conta para salvar.');

  const path = `${auth.user.id}/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.jpg`; // pasta = id do usuário (RLS)
  const up = await supabase.storage.from(BUCKET).upload(path, decode(entry.imageBase64), { contentType: 'image/jpeg' });
  if (up.error) throw new Error('Não foi possível enviar a foto.');

  const ins = await supabase.from('diary_entries').insert({
    image_path: path,
    analysis: entry.analysis,
    rating: entry.rating,
    review: entry.review,
  });
  if (ins.error) {
    await supabase.storage.from(BUCKET).remove([path]); // não deixa foto órfã
    throw new Error('Não foi possível salvar no diário.');
  }
}

export async function deleteEntry(id: string): Promise<void> {
  const { data } = await supabase.from('diary_entries').select('image_path').eq('id', id).maybeSingle();
  const del = await supabase.from('diary_entries').delete().eq('id', id);
  if (del.error) throw new Error('Não foi possível remover.');
  if (data?.image_path) await supabase.storage.from(BUCKET).remove([data.image_path]);
}
