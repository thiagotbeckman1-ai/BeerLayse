import type { BeerAnalysis } from '@/lib/ai/schema';

const AXES: { key: keyof BeerAnalysis['sensory']; label: string }[] = [
  { key: 'bitterness', label: 'Amargor' },
  { key: 'hoppiness', label: 'Lúpulo' },
  { key: 'fruitiness', label: 'Frutado' },
  { key: 'sweetness', label: 'Docura' },
  { key: 'maltiness', label: 'Malte' },
  { key: 'body', label: 'Corpo' },
];

export default function SensoryChart({ sensory, light = false }: { sensory: BeerAnalysis['sensory']; light?: boolean }) {
  const cx = 130, cy = 130, R = 85;
  const point = (i: number, v: number) => {
    const a = (Math.PI * 2 * i) / AXES.length - Math.PI / 2;
    return [cx + Math.cos(a) * R * (v / 10), cy + Math.sin(a) * R * (v / 10)] as const;
  };
  const poly = (v: (i: number) => number) => AXES.map((_, i) => point(i, v(i)).join(',')).join(' ');
  const grid = light ? 'rgba(248,244,236,.3)' : 'rgba(43,58,133,.2)';
  const text = light ? '#F8F4EC' : '#2B3A85';

  return (
    <svg viewBox="0 0 260 260" className="mx-auto w-full max-w-[18rem]" role="img"
      aria-label={'Perfil sensorial: ' + AXES.map((a) => `${a.label} ${sensory[a.key]} de 10`).join(', ')}>
      {[2.5, 5, 7.5, 10].map((lvl) => (
        <polygon key={lvl} points={poly(() => lvl)} fill="none" stroke={grid} />
      ))}
      {AXES.map((_, i) => {
        const [x, y] = point(i, 10);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke={grid} />;
      })}
      <polygon points={poly((i) => sensory[AXES[i].key])} fill="#EEA903" fillOpacity="0.35" stroke="#EEA903" strokeWidth="2" />
      {AXES.map((a, i) => {
        const [x, y] = point(i, 11.9);
        return (
          <text key={a.key} x={x} y={y} fontSize="11" fill={text} textAnchor="middle" dominantBaseline="middle">
            {a.label}
          </text>
        );
      })}
    </svg>
  );
}
