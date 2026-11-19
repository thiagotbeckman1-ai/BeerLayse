import Svg, { Circle, Text as SvgText } from 'react-native-svg';
import { colors } from '@/lib/theme';

type Props = { score: number; size?: number; light?: boolean };

export default function ScoreRing({ score, size = 88, light = false }: Props) {
  const r = 40;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, score)) / 100;
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      accessibilityRole="image"
      accessibilityLabel={`Pontuação ${Math.round(score)} de 100`}
    >
      <Circle cx="50" cy="50" r={r} fill="none" strokeWidth={9}
        stroke={light ? 'rgba(248,244,236,0.25)' : 'rgba(43,58,133,0.15)'} />
      <Circle cx="50" cy="50" r={r} fill="none" strokeWidth={9} strokeLinecap="round" stroke={colors.amber}
        strokeDasharray={`${c * pct} ${c}`} transform="rotate(-90 50 50)" />
      <SvgText x="50" y="58" textAnchor="middle" fontSize="26" fontWeight="700"
        fill={light ? colors.foam : colors.bottle}>
        {String(Math.round(score))}
      </SvgText>
    </Svg>
  );
}
