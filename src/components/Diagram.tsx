/* Small explanatory drawings, one idea each. Colours come from the current world. */
const ink = 'var(--fg)', gold = '#A9845A', dim = 'var(--mute)'
const T = ({ x, y, children, a = 'middle' }: { x: number; y: number; children: React.ReactNode; a?: 'start' | 'middle' | 'end' }) => <text x={x} y={y} textAnchor={a} fontSize="11" fontFamily="var(--font-mono)" fill={ink}>{children}</text>
const draw = (len: number, d = 0) => ({ strokeDasharray: len, strokeDashoffset: len, animation: `dash 1.6s ${d}s cubic-bezier(.16,1,.3,1) forwards` })

export default function Diagram({ id }: { id: string }) {
  return <svg key={id} viewBox="0 0 320 120" className="w-full" role="img" aria-label={labels[id]} fill="none">{shapes[id]}</svg>
}
const labels: Record<string, string> = {
  'vitamin-c': 'Clear glass lets most light through. Amber glass lets through much less.',
  niacinamide: 'A pH scale from 4 to 8. Niacinamide is most stable between 5 and 7; our serum sits at 6.2.',
  'hyaluronic-acid': 'A long coiled chain with water droplets gathering along it.',
  ceramides: 'Brick-shaped cells separated by thin layers of lipids.',
  peptides: 'Three amino acids joined by two peptide bonds.',
}
const shapes: Record<string, React.ReactNode> = {
  'vitamin-c': <>{[0, 1].map((k) => <g key={k} transform={`translate(${k * 165} 0)`}>
    <rect x="62" y="8" width="16" height="84" rx="3" fill={k ? '#D9913F' : 'none'} fillOpacity=".75" stroke={ink} strokeOpacity=".5" />
    {[0, 1, 2, 3, 4].map((i) => <g key={i}><line x1="4" x2="62" y1={20 + i * 15} y2={20 + i * 15} stroke={gold} strokeWidth="1.5" style={draw(58, i * 0.08)} />{(!k || i === 2) && <line x1="78" x2="136" y1={20 + i * 15} y2={20 + i * 15} stroke={gold} strokeWidth="1.5" style={draw(58, 0.5 + i * 0.08)} />}</g>)}
    <T x={70} y={112}>{k ? 'Amber glass' : 'Clear glass'}</T></g>)}</>,
  niacinamide: <><rect x="90" y="38" width="140" height="22" fill="#C4A989" fillOpacity=".55"><animate attributeName="width" from="0" to="140" dur=".9s" fill="freeze" calcMode="spline" keySplines=".16 1 .3 1" keyTimes="0;1" /></rect><line x1="20" x2="300" y1="60" y2="60" stroke={ink} />{[4, 5, 6, 7, 8].map((n, i) => <g key={n}><line x1={20 + i * 70} x2={20 + i * 70} y1="55" y2="65" stroke={ink} /><T x={20 + i * 70} y={82}>{n}</T></g>)}<circle cx="174" cy="49" r="6" fill={ink} /><line x1="174" x2="174" y1="43" y2="24" stroke={ink} /><T x={174} y={17}>pH 6.2</T><T x={160} y={108}>Most stable from 5 to 7</T></>,
  'hyaluronic-acid': <><path d="M8 62 C 36 0, 52 0, 66 62 S 96 122, 124 62 S 154 0, 182 62 S 212 122, 240 62 S 276 0, 312 62" stroke={ink} strokeWidth="1.6" style={draw(620)} />{Array.from({ length: 22 }, (_, i) => { const x = 18 + i * 13.5, y = 62 - Math.sin((x - 8) / 18.5) * 34 + (i % 2 ? 15 : -15); return <circle key={i} cx={x} cy={y} r={2.5 + (i % 3) * 1.3} fill={gold} fillOpacity=".7" style={{ animation: `drift ${3 + (i % 4)}s ${i * -0.3}s ease-in-out infinite` }} /> })}</>,
  ceramides: <>{[0, 1, 2, 3].map((r) => Array.from({ length: 6 }, (_, c) => <rect key={`${r}${c}`} x={(r % 2 ? -22 : 8) + c * 58} y={10 + r * 26} width="50" height="17" rx="5" fill={dim} fillOpacity=".28" stroke={dim} strokeOpacity=".6" />))}{[0, 1, 2].map((r) => <path key={r} d={`M0 ${31.5 + r * 26} H320`} stroke={gold} strokeWidth="3" style={draw(320, r * 0.15)} />)}</>,
  peptides: <>{[0, 1, 2].map((i) => <g key={i}>{i > 0 && <line x1={i * 100 - 18} x2={i * 100 + 38} y1="50" y2="50" stroke={gold} strokeWidth="3" style={draw(56, i * 0.3)} />}<circle cx={60 + i * 100} cy="50" r="27" fill={['#C4A989', 'none', dim][i]} fillOpacity=".55" stroke={ink} strokeOpacity=".7" /><T x={60 + i * 100} y={54}>{['Gly', 'His', 'Lys'][i]}</T></g>)}<T x={110} y={108}>bond</T><T x={210} y={108}>bond</T></>,
}
