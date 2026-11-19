import { Utensils, Popcorn, Milk, IceCreamCone } from 'lucide-react';
import type { BeerAnalysis } from '@/lib/ai/schema';

type Category = BeerAnalysis['pairings'][number]['category'];

const META: Record<Category, { label: string; Icon: typeof Utensils }> = {
  prato: { label: 'Pratos', Icon: Utensils },
  petisco: { label: 'Petiscos', Icon: Popcorn },
  queijo: { label: 'Queijos', Icon: Milk },
  sobremesa: { label: 'Sobremesas', Icon: IceCreamCone },
};

export default function PairingSection({ pairings }: { pairings: BeerAnalysis['pairings'] }) {
  const groups = (Object.keys(META) as Category[])
    .map((cat) => ({ cat, items: pairings.filter((p) => p.category === cat) }))
    .filter((g) => g.items.length > 0);

  return (
    <section aria-labelledby="harmonizacao">
      <h2 id="harmonizacao" className="font-display text-2xl font-bold">Para comer com ela</h2>
      <div className="mt-4 space-y-5">
        {groups.map(({ cat, items }) => {
          const { label, Icon } = META[cat];
          return (
            <div key={cat}>
              <h3 className="flex items-center gap-2 font-medium text-hop">
                <Icon className="h-4 w-4" aria-hidden /> {label}
              </h3>
              <ul className="mt-2 divide-y divide-bottle/10 rounded-xl bg-white ring-1 ring-bottle/10">
                {items.map((p) => (
                  <li key={p.dish} className="p-4">
                    <p className="font-medium">{p.dish}</p>
                    <p className="text-sm text-malt/70">{p.why}</p>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
