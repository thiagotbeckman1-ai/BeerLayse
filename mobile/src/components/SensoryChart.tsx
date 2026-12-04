import Svg, { Line, Polygon, Text as SvgText } from 'react-native-svg';
import { colors } from '@/lib/theme';
import type { Sensory } from '@/lib/types';

const AXES: { key: keyof Sensory; label: string }[] = [
  { key: 'bitterness', label: 'Amargor' },
  { key: 'hoppiness', label: 'Lúpulo' },
  { key: 'fruitiness', label: 'Frutado' },
  { key: 'sweetness', label: 'Docura' },
  { key: 'maltiness', label: 'Malte' },
  { key: 'body', label: 'Corpo' },
];

const CX = 130;
const CY = 130;
const R = 85;

function point(i: number, v: number): [number, number] {
  const a = (Math.PI * 2 * i) / AXES.length - Math.PI / 2;
  return [CX + Math.cos(a) * R * (v / 10), CY + Math.sin(a) * R * (v / 10)];
}
const poly = (value: (i: number) => number) => AXES.map((_, i) => point(i, value(i)).join(',')).join(' ');

export default function SensoryChart({ sensory, size = 260 }: { sensory: Sensory; size?: number }) {
  const grid = 'rgba(43,58,133,0.2)';
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 260 260"
      accessibilityRole="image"
      accessibilityLabel={'Perfil sensorial: ' + AXES.map((a) => `${a.label} ${sensory[a.key]} de 10`).join(', ')}
    >
      {[2.5, 5, 7.5, 10].map((lvl) => (
        <Polygon key={lvl} points={poly(() => lvl)} fill="none" stroke={grid} />
      ))}
      {AXES.map((a, i) => {
        const [x, y] = point(i, 10);
        return <Line key={a.key} x1={CX} y1={CY} x2={x} y2={y} stroke={grid} />;
      })}
      <Polygon points={poly((i) => sensory[AXES[i].key])} fill={colors.amber} fillOpacity={0.35}
        stroke={colors.amber} strokeWidth={2} />
      {AXES.map((a, i) => {
        const [x, y] = point(i, 11.9);
        return (
          <SvgText key={a.key} x={x} y={y + 4} fontSize="11" fill={colors.bottle} textAnchor="middle">
            {a.label}
          </SvgText>
        );
      })}
    </Svg>
  );
}
