'use client';

import { Star } from 'lucide-react';

type Props = { rating: number; review: string; onRating: (n: number) => void; onReview: (s: string) => void };

export default function RatingInput({ rating, review, onRating, onReview }: Props) {
  return (
    <section aria-labelledby="minha-nota" className="rounded-2xl bg-white p-5 ring-1 ring-bottle/10">
      <h2 id="minha-nota" className="font-display text-xl font-bold">Sua avaliação</h2>
      <div className="mt-3 flex gap-1" role="radiogroup" aria-label="Nota de 1 a 5 estrelas">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={rating === n}
            aria-label={`${n} ${n === 1 ? 'estrela' : 'estrelas'}`}
            onClick={() => onRating(rating === n ? 0 : n)}
            className="p-1"
          >
            <Star className={`h-8 w-8 ${n <= rating ? 'fill-amber text-amber' : 'text-bottle/30'}`} />
          </button>
        ))}
      </div>
      <label htmlFor="review" className="mt-4 block text-sm text-malt/70">O que você achou?</label>
      <textarea
        id="review"
        value={review}
        onChange={(e) => onReview(e.target.value.slice(0, 180))}
        rows={3}
        placeholder="Ex.: Cítrica, amarga na medida e ótima com torresmo."
        className="mt-1 w-full rounded-xl border border-bottle/20 bg-foam p-3"
      />
      <p className="mt-1 text-right text-xs text-malt/50">{review.length}/180</p>
    </section>
  );
}
