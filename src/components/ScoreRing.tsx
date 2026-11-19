type Props = { score: number; size?: number; light?: boolean };

export default function ScoreRing({ score, size = 96, light = false }: Props) {
  const r = 40;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, score)) / 100;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={`Pontuação ${Math.round(score)} de 100`}>
      <circle cx="50" cy="50" r={r} fill="none" stroke={light ? 'rgba(248,244,236,.25)' : 'rgba(43,58,133,.15)'} strokeWidth="9" />
      <circle
        cx="50" cy="50" r={r} fill="none" stroke="#EEA903" strokeWidth="9" strokeLinecap="round"
        strokeDasharray={`${c * pct} ${c}`} transform="rotate(-90 50 50)"
      />
      <text x="50" y="57" textAnchor="middle" fontSize="26" fontWeight="700" fill={light ? '#F8F4EC' : '#2B3A85'}>
        {Math.round(score)}
      </text>
    </svg>
  );
}
