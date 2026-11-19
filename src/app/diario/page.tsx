'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Star, Trash2 } from 'lucide-react';
import { deleteEntry, listEntries, type DiaryEntry } from '@/lib/diary';

export default function DiarioPage() {
  const [entries, setEntries] = useState<DiaryEntry[] | null>(null);

  useEffect(() => { listEntries().then(setEntries); }, []);

  const remove = async (id: string) => {
    await deleteEntry(id);
    setEntries((prev) => prev?.filter((e) => e.id !== id) ?? []);
  };

  if (entries === null) return null;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-4xl font-bold">Meu diário cervejeiro</h1>

      {entries.length === 0 ? (
        <div className="rounded-2xl bg-foam-dim p-8 text-center">
          <p className="font-display text-xl font-semibold">Nenhuma cerveja salva ainda</p>
          <p className="mt-1 text-malt/70">Analise uma cerveja e toque em “Salvar no meu diário”.</p>
          <Link href="/" className="mt-5 inline-block rounded-full bg-bottle px-5 py-3 font-medium text-foam">
            Analisar uma cerveja
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {entries.map((e) => (
            <li key={e.id} className="flex gap-4 rounded-2xl bg-white p-3 ring-1 ring-bottle/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={e.imageUrl} alt="" loading="lazy" className="h-24 w-24 shrink-0 rounded-xl object-cover" />
              <div className="min-w-0 flex-1">
                <h2 className="truncate font-display text-lg font-bold">{e.analysis.name}</h2>
                <p className="truncate text-sm text-malt/70">
                  {e.analysis.style}{e.analysis.abv != null ? ` · ${e.analysis.abv}%` : ''}
                </p>
                <div className="mt-1 flex" aria-label={`Sua nota: ${e.rating} de 5`}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} className={`h-4 w-4 ${n <= e.rating ? 'fill-amber text-amber' : 'text-bottle/25'}`} />
                  ))}
                </div>
                {e.review && <p className="mt-1 line-clamp-2 text-sm">{e.review}</p>}
                <p className="mt-1 text-xs text-malt/50">{new Date(e.createdAt).toLocaleDateString('pt-BR')}</p>
              </div>
              <button type="button" onClick={() => remove(e.id)} aria-label={`Remover ${e.analysis.name}`} className="self-start rounded-full p-2 text-malt/50 hover:bg-foam-dim hover:text-red-700">
                <Trash2 className="h-5 w-5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
