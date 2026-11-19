import { Droplets, Flame, Globe2, Thermometer, Wine, AlertTriangle } from 'lucide-react';
import type { BeerAnalysis } from '@/lib/ai/schema';
import ScoreRing from './ScoreRing';
import SensoryChart from './SensoryChart';

function Spec({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2">
      <span className="mt-0.5 text-amber-deep">{icon}</span>
      <div>
        <dt className="text-xs text-malt/60">{label}</dt>
        <dd className="font-medium">{value}</dd>
      </div>
    </div>
  );
}

export default function BeerCard({ beer }: { beer: BeerAnalysis }) {
  const lowConfidence = !beer.identified || beer.confidence < 0.6;
  const est = beer.estimated ? ' (estimado)' : '';

  return (
    <article className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-bottle/10">
      {lowConfidence && (
        <div className="flex items-start gap-2 bg-amber/15 px-5 py-3 text-sm text-amber-deep" role="status">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>Não tenho certeza desta identificação. Tente uma foto mais próxima do rótulo, com boa luz.</p>
        </div>
      )}

      <div className="flex items-start justify-between gap-4 p-5">
        <div>
          <h2 className="font-display text-3xl font-bold leading-tight">{beer.name}</h2>
          <p className="mt-1 text-malt/70">
            {beer.style}
            {beer.brewery ? ` · ${beer.brewery}` : ''}
          </p>
        </div>
        <ScoreRing score={beer.score} />
      </div>

      <p className="px-5 text-malt/80">{beer.summary}</p>

      <dl className="grid grid-cols-2 gap-4 p-5 sm:grid-cols-3">
        <Spec icon={<Flame className="h-4 w-4" />} label="Teor alcoólico" value={beer.abv != null ? `${beer.abv}% ABV${est}` : '—'} />
        <Spec icon={<Droplets className="h-4 w-4" />} label="Amargor" value={beer.ibu != null ? `${beer.ibu} IBU${est}` : '—'} />
        <Spec icon={<Globe2 className="h-4 w-4" />} label="País de origem" value={beer.country} />
        <Spec icon={<Thermometer className="h-4 w-4" />} label="Temperatura ideal" value={beer.servingTemp} />
        <Spec icon={<Wine className="h-4 w-4" />} label="Copo indicado" value={beer.glass} />
      </dl>

      <div className="border-t border-bottle/10 bg-foam/60 p-5">
        <h3 className="font-display text-lg font-semibold">Perfil sensorial</h3>
        <SensoryChart sensory={beer.sensory} />
        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Notas de degustação">
          {beer.tastingNotes.map((n) => (
            <li key={n} className="rounded-full bg-bottle px-3 py-1 text-sm text-foam">{n}</li>
          ))}
        </ul>
      </div>
    </article>
  );
}
