// Hand-drawn SVG illustrations (no image files, so the app stays small and works offline).
import type { ArtKind } from '../data/species'
import type { Illus } from '../data/guide'
import type { ProblemArt } from '../data/problems'
import { cx } from '../lib/util'

const BAG = '#EDE6D6'
const BAG_EDGE = '#CFC3AC'
const MYC = '#FBFAF6'
const STEM = '#F1EADB'

function Frame({ children, className, label, bg = 'var(--c-brown-soft)' }: { children: React.ReactNode; className?: string; label: string; bg?: string }) {
  return (
    <svg viewBox="0 0 160 120" role="img" aria-label={label} className={cx('block h-auto w-full', className)}>
      <rect width="160" height="120" rx="18" fill={bg} />
      {children}
    </svg>
  )
}

/** Oyster-like fan cap pointing right/left from (x,y). */
function Fan({ x, y, w, h, c1, c2, flip = false, rot = 0 }: { x: number; y: number; w: number; h: number; c1: string; c2: string; flip?: boolean; rot?: number }) {
  const s = flip ? -1 : 1
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s} 1)`}>
      <path d={`M0 0 C ${w * 0.2} ${-h * 0.9}, ${w * 0.95} ${-h}, ${w} ${-h * 0.25} C ${w * 1.02} ${h * 0.25}, ${w * 0.45} ${h * 0.35}, 0 0 Z`} fill={c1} stroke={c2} strokeWidth="1.2" />
      {[0.35, 0.55, 0.75].map((t) => (
        <path key={t} d={`M${w * 0.08} ${-h * 0.05} Q ${w * t} ${-h * 0.2}, ${w * (t + 0.18)} ${-h * 0.1}`} stroke={c2} strokeWidth="0.9" fill="none" opacity="0.7" />
      ))}
    </g>
  )
}

function Dome({ x, y, r, c1, c2, stem = 10, stemW = 7, spots }: { x: number; y: number; r: number; c1: string; c2: string; stem?: number; stemW?: number; spots?: string }) {
  return (
    <g>
      <rect x={x - stemW / 2} y={y - 2} width={stemW} height={stem} rx={stemW / 2.5} fill={STEM} stroke="#D8CDB6" strokeWidth="0.8" />
      <path d={`M${x - r} ${y} A ${r} ${r * 0.8} 0 0 1 ${x + r} ${y} Q ${x} ${y + r * 0.28} ${x - r} ${y} Z`} fill={c1} stroke={c2} strokeWidth="1.2" />
      {spots && [-0.45, 0, 0.42].map((t, i) => <ellipse key={i} cx={x + r * t} cy={y - r * (0.45 - Math.abs(t) * 0.35)} rx={r * 0.13} ry={r * 0.08} fill={spots} opacity="0.85" />)}
    </g>
  )
}

export function MushroomArt({ kind, colors, className, label }: { kind: ArtKind; colors: [string, string]; className?: string; label: string }) {
  const [c1, c2] = colors
  let body: React.ReactNode
  switch (kind) {
    case 'tiram':
      body = (
        <g>
          <rect x="18" y="40" width="44" height="66" rx="10" fill={BAG} stroke={BAG_EDGE} strokeWidth="1.5" />
          <rect x="18" y="40" width="44" height="66" rx="10" fill={MYC} opacity="0.6" />
          <Fan x={60} y={62} w={58} h={26} c1={c1} c2={c2} rot={-12} />
          <Fan x={60} y={74} w={68} h={30} c1={c1} c2={c2} rot={6} />
          <Fan x={60} y={86} w={50} h={22} c1={c1} c2={c2} rot={18} />
        </g>
      )
      break
    case 'merang':
      body = (
        <g>
          <rect x="14" y="88" width="132" height="16" rx="6" fill="#C9A86A" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${18 + i * 19} 92 l 10 8`} stroke="#A88A4E" strokeWidth="2" />)}
          {[[40, 70, 14], [64, 76, 10], [92, 66, 16], [120, 76, 11]].map(([x, y, r], i) => (
            <g key={i}>
              <ellipse cx={x} cy={y + r * 0.4} rx={r * 0.85} ry={r * 1.15} fill={c1} stroke="#4E3F33" strokeWidth="1.2" />
              <ellipse cx={x - r * 0.25} cy={y} rx={r * 0.25} ry={r * 0.45} fill={c2} opacity="0.55" />
            </g>
          ))}
        </g>
      )
      break
    case 'kuping':
      body = (
        <g>
          <rect x="62" y="22" width="36" height="84" rx="10" fill={BAG} stroke={BAG_EDGE} strokeWidth="1.5" />
          {[[60, 48, -1, 1], [100, 62, 1, 1.1], [58, 84, -1, 0.9]].map(([x, y, s, k], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${s * k} ${k})`}>
              <path d="M0 0 C 10 -22, 40 -20, 38 4 C 36 22, 14 26, 4 14 C 10 10, 8 4, 0 0 Z" fill={c1} stroke="#3A2419" strokeWidth="1.2" />
              <path d="M8 2 C 18 -8, 30 -6, 30 6" stroke={c2} strokeWidth="2" fill="none" opacity="0.7" />
            </g>
          ))}
        </g>
      )
      break
    case 'kancing':
      body = (
        <g>
          <rect x="14" y="90" width="132" height="16" rx="6" fill="#7A5B40" />
          <Dome x={50} y={78} r={20} c1={c1} c2={c2} stem={14} stemW={12} />
          <Dome x={92} y={72} r={24} c1={c1} c2={c2} stem={20} stemW={14} />
          <Dome x={126} y={82} r={13} c1={c1} c2={c2} stem={10} stemW={9} />
        </g>
      )
      break
    case 'shiitake':
      body = (
        <g>
          <rect x="14" y="94" width="132" height="12" rx="6" fill="#8B6848" opacity="0.6" />
          <Dome x={52} y={64} r={26} c1={c1} c2="#4A2C18" stem={32} stemW={9} spots="#E8D6BE" />
          <Dome x={108} y={74} r={20} c1={c2} c2="#4A2C18" stem={22} stemW={8} spots="#EADCC6" />
        </g>
      )
      break
    case 'enoki':
      body = (
        <g>
          <path d="M56 106 h48 l-6 -18 h-36 z" fill="#E7DCC4" stroke={BAG_EDGE} />
          {Array.from({ length: 13 }, (_, i) => {
            const x = 60 + i * 3.3
            const top = 22 + Math.abs(6 - i) * 4 + (i % 3) * 3
            const lean = (i - 6) * 2.2
            return (
              <g key={i}>
                <path d={`M${x} 90 Q ${x + lean * 0.4} ${(90 + top) / 2}, ${x + lean} ${top}`} stroke={c2} strokeWidth="2.2" fill="none" />
                <ellipse cx={x + lean} cy={top - 1} rx="3.4" ry="2.6" fill={c1} stroke={c2} strokeWidth="0.8" />
              </g>
            )
          })}
        </g>
      )
      break
    case 'lingzhi':
      body = (
        <g>
          <rect x="20" y="40" width="40" height="66" rx="10" fill={BAG} stroke={BAG_EDGE} strokeWidth="1.5" />
          <path d="M58 58 C 80 34, 140 34, 142 60 C 144 78, 110 82, 60 70 Z" fill={c1} stroke="#5A1D12" strokeWidth="1.5" />
          <path d="M70 60 C 92 44, 128 44, 134 60" stroke={c2} strokeWidth="3" fill="none" opacity="0.7" />
          <path d="M134 56 C 142 62, 140 72, 128 76" stroke="#F2D27A" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <ellipse cx="96" cy="50" rx="18" ry="4" fill="#fff" opacity="0.25" />
        </g>
      )
      break
    case 'shimeji':
      body = (
        <g>
          <path d="M58 106 h44 l-4 -14 h-36 z" fill="#E7DCC4" stroke={BAG_EDGE} />
          {[[64, 52, 9, -8], [76, 40, 10, -3], [90, 44, 11, 3], [102, 56, 9, 8], [82, 62, 8, 0], [70, 68, 7, -4], [96, 70, 7, 5]].map(([x, y, r, l], i) => (
            <g key={i}>
              <path d={`M${80 + l * 0.6} 94 Q ${x - l * 0.3} ${(94 + y) / 2}, ${x} ${y + 2}`} stroke="#EFE7D6" strokeWidth="5" fill="none" strokeLinecap="round" />
              <path d={`M${x - r} ${y + 2} A ${r} ${r * 0.85} 0 0 1 ${x + r} ${y + 2} Z`} fill={c1} stroke={c2} strokeWidth="1" />
              <circle cx={x - r * 0.3} cy={y - r * 0.2} r={r * 0.15} fill="#fff" opacity="0.35" />
            </g>
          ))}
        </g>
      )
      break
  }
  return (
    <Frame label={label} className={className}>
      {body}
    </Frame>
  )
}

const G = '#2E8B57'
const F = '#174D32'
const B = '#8B6848'

export function Illustration({ kind, className, label }: { kind: Illus; className?: string; label?: string }) {
  let body: React.ReactNode
  switch (kind) {
    case 'kumbung':
      body = (
        <g>
          <path d="M22 54 L80 20 L138 54 Z" fill={B} />
          <rect x="30" y="54" width="100" height="52" fill="#EADBC2" stroke={B} strokeWidth="1.5" />
          {[66, 80, 94].map((y) => <rect key={y} x="38" y={y} width="84" height="3" fill={B} />)}
          {[66, 80, 94].flatMap((y) => [0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={`${y}-${i}`} x={42 + i * 11} y={y - 9} width="8" height="9" rx="2" fill={MYC} stroke={BAG_EDGE} />))}
          <rect x="70" y="30" width="20" height="10" rx="2" fill="#A7BFA3" />
        </g>
      )
      break
    case 'baglog':
      body = (
        <g>
          <rect x="56" y="30" width="48" height="76" rx="12" fill={BAG} stroke={BAG_EDGE} strokeWidth="1.5" />
          <rect x="56" y="48" width="48" height="58" rx="12" fill={MYC} />
          <rect x="68" y="18" width="24" height="14" rx="4" fill="#A7BFA3" stroke={F} strokeWidth="1.2" />
          <rect x="72" y="12" width="16" height="8" rx="3" fill="#fff" stroke={BAG_EDGE} />
          {[60, 74, 88].map((y) => <path key={y} d={`M62 ${y} q 18 -6 36 0`} stroke="#E4DDCC" strokeWidth="1.5" fill="none" />)}
        </g>
      )
      break
    case 'media':
      body = (
        <g>
          <path d="M20 104 Q 50 52 82 60 Q 112 50 140 104 Z" fill="#C9A36E" />
          {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={34 + ((i * 37) % 96)} cy={84 + ((i * 13) % 18)} r="1.6" fill="#8B6848" />)}
          <path d="M104 30 L120 82" stroke={B} strokeWidth="4" strokeLinecap="round" />
          <path d="M114 78 l14 -4 l6 18 l-16 4 z" fill="#9AA3A0" />
          <circle cx="40" cy="38" r="12" fill="#F6F1E6" stroke={BAG_EDGE} />
          <text x="40" y="42" fontSize="10" textAnchor="middle" fill={B} fontWeight="700">CaCO₃</text>
        </g>
      )
      break
    case 'steamer':
      body = (
        <g>
          <rect x="48" y="38" width="64" height="62" rx="6" fill="#8E9A96" stroke="#5F6B67" strokeWidth="1.5" />
          <rect x="44" y="34" width="72" height="8" rx="3" fill="#6E7A76" />
          {[54, 70, 86].map((y) => <rect key={y} x="48" y={y} width="64" height="2" fill="#6E7A76" />)}
          <path d="M60 100 l-6 8 M100 100 l6 8" stroke="#5F6B67" strokeWidth="3" />
          <path d="M66 104 q 14 -8 28 0" stroke="#E0663A" strokeWidth="5" fill="none" strokeLinecap="round" />
          {[64, 80, 96].map((x, i) => <path key={x} d={`M${x} 30 q -6 -8 0 -14 q 6 -6 0 -12`} stroke="#fff" strokeWidth="3" fill="none" opacity={0.8 - i * 0.15} strokeLinecap="round" />)}
        </g>
      )
      break
    case 'inokulasi':
      body = (
        <g>
          <rect x="30" y="40" width="40" height="64" rx="10" fill={BAG} stroke={BAG_EDGE} strokeWidth="1.5" />
          <rect x="40" y="30" width="20" height="12" rx="3" fill="#A7BFA3" />
          <path d="M80 34 L104 60" stroke="#9AA3A0" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="78" cy="32" rx="7" ry="4" fill="#F3E7C3" stroke={B} />
          <rect x="106" y="74" width="26" height="30" rx="4" fill="#DDE7EE" stroke="#9FB2BF" />
          <path d="M119 74 q -8 -12 0 -22 q 8 10 0 22" fill="#F2A33A" />
          <path d="M119 72 q -3 -6 0 -11 q 3 5 0 11" fill="#FCE38A" />
        </g>
      )
      break
    case 'inkubasi':
      body = (
        <g>
          {[42, 72, 102].map((y) => <rect key={y} x="18" y={y} width="124" height="4" rx="2" fill={B} />)}
          {[42, 72, 102].flatMap((y, r) =>
            Array.from({ length: 8 }, (_, i) => {
              const full = (i + r) % 4 !== 0
              return <rect key={`${y}-${i}`} x={22 + i * 15} y={y - 24} width="12" height="24" rx="4" fill={full ? MYC : BAG} stroke={BAG_EDGE} />
            }),
          )}
        </g>
      )
      break
    case 'produksi':
      body = (
        <g>
          <rect x="20" y="58" width="56" height="34" rx="12" fill={MYC} stroke={BAG_EDGE} strokeWidth="1.5" />
          <Fan x={76} y={68} w={46} h={20} c1="#F4EFE6" c2="#BFB29A" rot={-14} />
          <Fan x={76} y={78} w={56} h={24} c1="#F4EFE6" c2="#BFB29A" rot={6} />
          <Fan x={76} y={86} w={40} h={16} c1="#F4EFE6" c2="#BFB29A" rot={22} />
          {[30, 46, 120, 134].map((x, i) => <circle key={x} cx={x} cy={26 + (i % 2) * 8} r="2" fill="#7FB6D6" />)}
        </g>
      )
      break
    case 'panen':
      body = (
        <g>
          <Fan x={50} y={62} w={34} h={16} c1="#F4EFE6" c2="#BFB29A" rot={-30} />
          <Fan x={80} y={58} w={36} h={18} c1="#F4EFE6" c2="#BFB29A" rot={-80} />
          <Fan x={108} y={62} w={34} h={16} c1="#F4EFE6" c2="#BFB29A" flip rot={30} />
          <path d="M30 64 h100 l-12 40 h-76 z" fill="#C49A5A" stroke={B} strokeWidth="1.5" />
          {[74, 86, 98].map((y) => <path key={y} d={`M${34 + (y - 64) * 0.3} ${y} h${92 - (y - 64) * 0.6}`} stroke={B} strokeWidth="1.2" />)}
        </g>
      )
      break
    case 'kemasan':
      body = (
        <g>
          <rect x="34" y="40" width="54" height="62" rx="6" fill="#F7F5F0" stroke="#C9C0AE" strokeWidth="1.5" />
          <rect x="34" y="40" width="54" height="14" rx="6" fill={G} />
          <Fan x={46} y={80} w={30} h={14} c1="#F4EFE6" c2="#BFB29A" rot={-10} />
          <rect x="96" y="58" width="38" height="44" rx="6" fill="#EFE5D4" stroke={B} strokeWidth="1.5" />
          <rect x="104" y="72" width="22" height="10" rx="2" fill="#fff" />
          {[0, 1, 2].map((i) => <circle key={i} cx={44 + i * 8} cy={47} r="1.6" fill="#fff" />)}
        </g>
      )
      break
    case 'alat':
      body = (
        <g>
          <rect x="30" y="48" width="30" height="54" rx="8" fill={G} />
          <path d="M45 48 v-10 h16" stroke={F} strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M64 36 q 10 -4 18 2" stroke="#7FB6D6" strokeWidth="2" fill="none" strokeDasharray="2 3" />
          <rect x="92" y="30" width="14" height="60" rx="7" fill="#fff" stroke="#9FB2BF" strokeWidth="1.5" />
          <rect x="96" y="50" width="6" height="36" rx="3" fill="#E0663A" />
          <circle cx="99" cy="92" r="9" fill="#E0663A" />
          <rect x="114" y="60" width="26" height="40" rx="4" fill="#EFE5D4" stroke={B} />
          <circle cx="127" cy="76" r="8" fill="#fff" stroke={B} />
        </g>
      )
      break
    case 'jamur':
      body = (
        <g>
          <Dome x={80} y={66} r={36} c1="#F4EFE6" c2="#BFB29A" stem={36} stemW={18} />
          <Dome x={40} y={88} r={16} c1="#E8DCC8" c2="#BFB29A" stem={16} stemW={8} />
          <Dome x={122} y={86} r={14} c1="#E8DCC8" c2="#BFB29A" stem={18} stemW={7} />
          <path d="M14 106 h132" stroke={G} strokeWidth="4" strokeLinecap="round" />
        </g>
      )
      break
    case 'uang':
      body = (
        <g>
          <rect x="28" y="44" width="80" height="44" rx="6" fill="#9FD3B3" stroke={F} strokeWidth="1.5" transform="rotate(-8 68 66)" />
          <rect x="40" y="52" width="80" height="44" rx="6" fill="#BFE3CB" stroke={F} strokeWidth="1.5" />
          <circle cx="80" cy="74" r="11" fill="none" stroke={F} strokeWidth="2" />
          <text x="80" y="78" fontSize="11" textAnchor="middle" fill={F} fontWeight="700">Rp</text>
          {[0, 1, 2].map((i) => <ellipse key={i} cx="126" cy={98 - i * 7} rx="14" ry="5" fill="#E2B85C" stroke="#9A7424" />)}
        </g>
      )
      break
    case 'lokasi':
      body = (
        <g>
          <circle cx="36" cy="56" r="20" fill="#7DAE7A" />
          <rect x="33" y="70" width="6" height="34" fill={B} />
          <circle cx="128" cy="52" r="22" fill="#6E9F6B" />
          <rect x="125" y="68" width="6" height="36" fill={B} />
          <path d="M58 70 L84 52 L110 70 Z" fill={B} />
          <rect x="62" y="70" width="44" height="34" fill="#EADBC2" stroke={B} />
          <rect x="78" y="82" width="12" height="22" fill={F} />
          <path d="M14 104 h132" stroke="#A7BFA3" strokeWidth="4" />
        </g>
      )
      break
    case 'kontaminasi':
      body = (
        <g>
          <rect x="56" y="24" width="48" height="82" rx="12" fill={MYC} stroke={BAG_EDGE} strokeWidth="1.5" />
          <circle cx="70" cy="56" r="9" fill="#4E9A5B" opacity="0.85" />
          <circle cx="88" cy="78" r="12" fill="#3E7F4A" opacity="0.8" />
          <circle cx="74" cy="92" r="6" fill="#2F2F2F" opacity="0.7" />
          <circle cx="92" cy="46" r="4" fill="#E58A3A" opacity="0.8" />
          <circle cx="126" cy="38" r="14" fill="none" stroke="#B23F3A" strokeWidth="3" />
          <path d="M126 30 v10 M126 44 v1" stroke="#B23F3A" strokeWidth="3" strokeLinecap="round" />
        </g>
      )
      break
    case 'termometer':
      body = (
        <g>
          <rect x="50" y="18" width="16" height="70" rx="8" fill="#fff" stroke="#9FB2BF" strokeWidth="1.5" />
          <rect x="54" y="44" width="8" height="46" rx="4" fill="#E0663A" />
          <circle cx="58" cy="94" r="12" fill="#E0663A" />
          {[28, 38, 48, 58, 68].map((y) => <path key={y} d={`M68 ${y} h6`} stroke="#9FB2BF" strokeWidth="1.5" />)}
          <path d="M108 34 C 96 54, 92 64, 92 74 a 16 16 0 0 0 32 0 C 124 64, 120 54, 108 34 Z" fill="#7FB6D6" stroke="#4C88AA" strokeWidth="1.5" />
          <text x="108" y="80" fontSize="11" textAnchor="middle" fill="#fff" fontWeight="700">RH</text>
        </g>
      )
      break
    case 'pasar':
      body = (
        <g>
          <path d="M24 46 h112 l-8 -18 h-96 z" fill={G} />
          {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${24 + i * 19} 46 q 9.5 10 19 0`} fill={i % 2 ? '#fff' : G} stroke={F} strokeWidth="1" />)}
          <rect x="30" y="56" width="100" height="10" fill={B} />
          <rect x="34" y="66" width="6" height="38" fill={B} />
          <rect x="120" y="66" width="6" height="38" fill={B} />
          <Fan x={48} y={56} w={22} h={10} c1="#F4EFE6" c2="#BFB29A" rot={-40} />
          <Fan x={84} y={56} w={22} h={10} c1="#F4EFE6" c2="#BFB29A" rot={-60} />
          <Fan x={112} y={56} w={20} h={9} c1="#E8B4BC" c2="#C47E8A" flip rot={40} />
        </g>
      )
      break
  }
  return (
    <Frame label={label ?? ''} className={className} bg="var(--c-sage-soft)">
      {body}
    </Frame>
  )
}

export function ProblemIllustration({ kind, className }: { kind: ProblemArt; className?: string }) {
  const spots: Record<ProblemArt, React.ReactNode> = {
    kosong: <rect x="62" y="56" width="36" height="44" rx="6" fill="#D9CDB4" />,
    lambat: <rect x="62" y="70" width="36" height="30" rx="6" fill="#D9CDB4" />,
    hijau: <g><circle cx="72" cy="62" r="9" fill="#4E9A5B" /><circle cx="88" cy="82" r="12" fill="#3E7F4A" /><circle cx="70" cy="90" r="5" fill="#4E9A5B" /></g>,
    hitam: <g><circle cx="74" cy="64" r="8" fill="#2F2F2F" /><circle cx="90" cy="84" r="9" fill="#E58A3A" /><circle cx="70" cy="90" r="5" fill="#D9819A" /></g>,
    bau: <g>{[66, 80, 94].map((x) => <path key={x} d={`M${x} 40 q -5 -6 0 -12 q 5 -6 0 -12`} stroke="#9A6512" strokeWidth="2.5" fill="none" />)}<rect x="62" y="74" width="36" height="26" rx="6" fill="#CDBB8E" /></g>,
    basah: <g><rect x="60" y="90" width="40" height="12" rx="4" fill="#7FB6D6" opacity="0.8" />{[70, 86].map((x) => <path key={x} d={`M${x} 60 q -4 6 0 10 q 4 -4 0 -10`} fill="#7FB6D6" />)}</g>,
    kering: <g><path d="M64 40 l8 10 l-6 8 l10 10 M92 44 l-6 12 l8 8" stroke="#9A8A6E" strokeWidth="2" fill="none" /></g>,
    'tidak-tumbuh': <g><path d="M70 28 h20" stroke="#9A8A6E" strokeWidth="3" strokeLinecap="round" /><text x="80" y="22" fontSize="14" textAnchor="middle" fill="#9A8A6E">?</text></g>,
    kecil: <g>{[68, 80, 92].map((x) => <Fan key={x} x={x - 6} y={30} w={10} h={5} c1="#F4EFE6" c2="#BFB29A" rot={-40} />)}</g>,
    abnormal: <g><path d="M80 30 q -2 -12 4 -20 M74 30 q -8 -10 -6 -18 M86 30 q 10 -8 10 -16" stroke="#E8DCC8" strokeWidth="4" fill="none" strokeLinecap="round" /><circle cx="84" cy="10" r="3" fill="#F4EFE6" /></g>,
    lembap: <g><path d="M120 30 C 112 44, 110 50, 110 56 a 10 10 0 0 0 20 0 C 130 50, 128 44, 120 30 Z" fill="#7FB6D6" /><path d="M36 50 h10 M36 58 h16" stroke="#B23F3A" strokeWidth="3" strokeLinecap="round" /></g>,
    pengap: <g>{[30, 44].map((y) => <path key={y} d={`M24 ${y} q 10 -6 20 0 t 20 0`} stroke="#9A8A6E" strokeWidth="2.5" fill="none" />)}<path d="M120 26 l14 14 M134 26 l-14 14" stroke="#B23F3A" strokeWidth="3" /></g>,
    hama: <g>{[[118, 30], [130, 44], [112, 52]].map(([x, y], i) => <g key={i}><ellipse cx={x} cy={y} rx="4" ry="2.6" fill="#333" /><path d={`M${x - 2} ${y - 2} l-4 -4 M${x + 2} ${y - 2} l4 -4`} stroke="#333" strokeWidth="1" /></g>)}</g>,
  }
  return (
    <Frame label="" className={className}>
      <rect x="56" y="24" width="48" height="82" rx="12" fill={MYC} stroke={BAG_EDGE} strokeWidth="1.5" />
      {spots[kind]}
    </Frame>
  )
}

export function AppMark({ size = 56, className }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={className} aria-hidden="true">
      <rect width="64" height="64" rx="18" fill="#174D32" />
      <path d="M14 36 C 14 22, 50 22, 50 36 Q 32 40 14 36 Z" fill="#F8F6EF" />
      <path d="M18 34 C 20 26, 44 26, 46 34" stroke="#E8DCC8" strokeWidth="2" fill="none" />
      <path d="M27 37 h10 l-1.5 14 a 3.5 3.5 0 0 1 -7 0 z" fill="#E8DCC8" />
      <path d="M40 50 c 4 -6 10 -6 12 -2 c -4 1 -7 3 -12 2 z" fill="#5CBF86" />
    </svg>
  )
}
