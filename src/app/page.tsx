'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { BookmarkPlus, Check, Loader2, Sparkles } from 'lucide-react';
import ImageUploader from '@/components/ImageUploader';
import BeerCard from '@/components/BeerCard';
import PairingSection from '@/components/PairingSection';
import RatingInput from '@/components/RatingInput';
import WatermarkGenerator from '@/components/WatermarkGenerator';
import { resizeImage, makeThumbnail } from '@/lib/image';
import { saveEntry } from '@/lib/diary';
import type { BeerAnalysis } from '@/lib/ai/schema';

type Status = 'idle' | 'loading' | 'done' | 'error';

export default function HomePage() {
  const [image, setImage] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);
  const [beer, setBeer] = useState<BeerAnalysis | null>(null);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [saved, setSaved] = useState(false);
  const [quota, setQuota] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const reset = () => {
    setImage(null); setBeer(null); setStatus('idle'); setError(null);
    setRating(0); setReview(''); setSaved(false);
  };

  const onSelect = async (file: File) => {
    reset();
    try {
      setImage(await resizeImage(file));
    } catch {
      setError('Não foi possível ler essa imagem. Tente outra.');
      setStatus('error');
    }
  };

  const analyze = async () => {
    if (!image) return;
    setStatus('loading'); setError(null); setSaved(false); setQuota(false);
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image }),
      });
      const json = await res.json();
      if (!res.ok) {
        if (json.code === 'quota') setQuota(true);
        if (res.status === 401) window.location.href = '/login';
        throw new Error(json.error ?? 'Falha na análise.');
      }
      setBeer(json.analysis);
      setStatus('done');
    } catch (e) {
      setError((e as Error).message);
      setStatus('error');
    }
  };

  const save = async () => {
    if (!image || !beer) return;
    setSaveError(null);
    try {
      await saveEntry({ imageDataUrl: await makeThumbnail(image, 900), analysis: beer, rating, review });
      setSaved(true);
    } catch (e) {
      setSaveError((e as Error).message);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-5">
        <div>
          <h1 className="font-display text-4xl font-bold leading-tight">Que cerveja é essa?</h1>
          <p className="mt-2 max-w-xl text-malt/70">
            Tire uma foto do rótulo e veja estilo, amargor, teor alcoólico e o que servir junto.
          </p>
        </div>
        <Image src="/logo.png" alt="Logo do Beerlyze" width={112} height={112} priority
          className="hidden h-28 w-28 shrink-0 rounded-3xl shadow-md sm:block" />
      </div>

      <ImageUploader image={image} disabled={status === 'loading'} onSelect={onSelect} onClear={reset} />

      {image && status !== 'done' && (
        <button
          type="button"
          onClick={analyze}
          disabled={status === 'loading'}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-amber px-6 py-4 text-lg font-semibold text-malt hover:bg-amber-deep hover:text-foam disabled:opacity-70"
        >
          {status === 'loading' ? (
            <><Loader2 className="h-5 w-5 animate-spin" aria-hidden /> Analisando rótulo…</>
          ) : (
            <><Sparkles className="h-5 w-5" aria-hidden /> Analisar cerveja</>
          )}
        </button>
      )}

      {status === 'error' && error && (
        <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-800">
          {error}{' '}
          {quota && <Link href="/planos" className="font-semibold underline">Ver planos</Link>}
        </p>
      )}

      {status === 'done' && beer && image && (
        <div className="space-y-10">
          <BeerCard beer={beer} />
          <PairingSection pairings={beer.pairings} />
          <RatingInput rating={rating} review={review} onRating={setRating} onReview={setReview} />
          <WatermarkGenerator image={image} beer={beer} rating={rating} review={review} />

          {saveError && <p role="alert" className="text-center text-sm text-red-700">{saveError}</p>}
          <button
            type="button"
            onClick={save}
            disabled={saved}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-bottle px-6 py-4 font-semibold text-foam hover:bg-bottle-soft disabled:bg-hop"
          >
            {saved ? <><Check className="h-5 w-5" aria-hidden /> Salvo no diário</> : <><BookmarkPlus className="h-5 w-5" aria-hidden /> Salvar no meu diário</>}
          </button>
        </div>
      )}
    </div>
  );
}
