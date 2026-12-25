import type { ReactNode } from 'react'
import type { ItemId } from './items'

/** A gradient across a shape: from light to shade. */
const shade = (id: string, ...stops: [offset: number, color: string][]) => <linearGradient id={id} x1="0" y1="0" x2="1" y2="0.35">{stops.map(([offset, color]) => <stop key={offset} offset={offset} stopColor={color} />)}</linearGradient>
const wood = (id: string) => shade(id, [0, '#c99a62'], [0.45, '#a3713f'], [1, '#5e3b1e']), iron = (id: string) => shade(id, [0, '#e4e8ea'], [0.4, '#8f979c'], [1, '#3f464b'])

const DRAWINGS: Record<ItemId, ReactNode> = {
  'banh-mi': <>
    <defs>{shade('bm-a', [0, '#f2c274'], [0.5, '#d68a35'], [1, '#8f4c17'])}{shade('bm-b', [0, '#f7e3b8'], [1, '#d9a75f'])}</defs>
    <g transform="rotate(-24 48 48)">
      <path d="M6 54c0-10 12-15 42-15s42 5 42 15-12 14-42 14S6 64 6 54z" fill="url(#bm-b)" />
      <path d="M10 51c5-6 9 2 14-4s9 3 14-3 9 4 14-3 9 4 14-2 9 4 14-1l4 6c-4 4-14 6-38 6s-32-1-38-5z" fill="#5fa03f" /><path d="M14 55c18 4 48 5 68-1" stroke="#c7402c" strokeWidth="4" strokeLinecap="round" fill="none" /><path d="M20 51l14 3M44 50l12 4M62 51l13 1" stroke="#f2ead2" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M6 50C5 34 20 27 48 27s43 7 42 23c-8-5-22-7-42-7S14 45 6 50z" fill="url(#bm-a)" />
      <path d="M25 31c5 3 7 7 7 12M42 28c5 3 7 8 7 14M59 28c5 3 7 8 7 14M75 32c3 3 5 7 5 12" stroke="#fbe2ab" strokeWidth="3.5" fill="none" strokeLinecap="round" opacity="0.85" />
    </g>
  </>,
  'nuoc-suoi': <>
    <defs>{shade('ns-a', [0, '#dff4fb'], [0.35, '#9fd4ea'], [0.8, '#5aa5c9'], [1, '#2f7398'])}{shade('ns-b', [0, '#4a9ad0'], [1, '#1c4f7e'])}</defs>
    <path d="M40 18h16v8c0 5 10 8 10 18v38c0 5-3 8-8 8H38c-5 0-8-3-8-8V44c0-10 10-13 10-18z" fill="url(#ns-a)" fillOpacity="0.92" /><rect x="38.5" y="8" width="19" height="11" rx="2.5" fill="url(#ns-b)" /><path d="M43 9v9M48 9v9M53 9v9" stroke="#0e3355" strokeWidth="1.2" opacity="0.6" />
    <rect x="30" y="48" width="36" height="21" fill="#f4f8f9" /><path d="M30 63q6-7 12 0t12 0 12 0v6H30z" fill="#2f86b5" /><path d="M35 54h20" stroke="#1c4f7e" strokeWidth="3" strokeLinecap="round" />
    <path d="M36 32c-2 4-3 7-3 12M34 74v8" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.9" /><path d="M31 76h34M31 82h34" stroke="#2f7398" strokeWidth="1" opacity="0.4" />
  </>,
  'ca-phe': <>
    <defs>{shade('cp-a', [0, '#ffffff'], [0.5, '#cfe0e2'], [1, '#8ba6aa'])}<linearGradient id="cp-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a1d0c" /><stop offset="0.55" stopColor="#6e3d1c" /><stop offset="0.8" stopColor="#c79a68" /><stop offset="1" stopColor="#efdcb6" /></linearGradient></defs>
    <path d="M26 24h44l-6 62c0 3-3 5-6 5H38c-3 0-6-2-6-5z" fill="url(#cp-a)" fillOpacity="0.55" /><path d="M28.5 36h39l-4.6 48c0 3-2 4-5 4H38c-3 0-5-1-5-4z" fill="url(#cp-b)" />
    <g fill="#f3e6d3" fillOpacity="0.55" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.2"><rect x="33" y="33" width="13" height="13" rx="2.5" transform="rotate(-14 39 39)" /><rect x="49" y="32" width="13" height="13" rx="2.5" transform="rotate(18 55 38)" /><rect x="41" y="46" width="12" height="12" rx="2.5" transform="rotate(9 47 52)" /></g>
    <path d="M58 6L50 60" stroke="#c7402c" strokeWidth="4.5" strokeLinecap="round" /><ellipse cx="48" cy="24" rx="22" ry="5" fill="none" stroke="#fff" strokeWidth="2.2" /><path d="M32 40l4 40" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
  </>,
  'dua': <>
    <defs><radialGradient id="du-a" cx="0.36" cy="0.3" r="0.8"><stop offset="0" stopColor="#b9d873" /><stop offset="0.5" stopColor="#6d9e3a" /><stop offset="1" stopColor="#2c4c18" /></radialGradient></defs>
    <path d="M12 54c0-20 15-32 36-32s36 12 36 32-15 36-36 36-36-16-36-36z" fill="url(#du-a)" /><path d="M24 80c-7-9-9-22-4-35M72 80c7-9 9-22 4-35M48 89V60" stroke="#2c4c18" strokeWidth="1.5" fill="none" opacity="0.4" />
    <path d="M22 32l12-12h28l12 12-8 8H30z" fill="#efe6c8" /><ellipse cx="48" cy="29" rx="15" ry="6.5" fill="#fffdf4" /><ellipse cx="48" cy="30" rx="10.5" ry="4.2" fill="#bfd9d2" />
    <path d="M50 30L62 4l9 3" stroke="#e6632f" strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M21 52c1-6 4-10 8-12" stroke="#e5f3b9" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.7" />
  </>,
  'nuoc-ep': <>
    <defs><linearGradient id="ne-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff86b4" /><stop offset="0.5" stopColor="#e8277d" /><stop offset="1" stopColor="#8f0f56" /></linearGradient></defs>
    <path d="M27 20h42c0 26-6 36-16 41v20h12c3 0 4 6 1 7H30c-3-1-2-7 1-7h12V61c-10-5-16-15-16-41z" fill="#eaf5f6" fillOpacity="0.45" stroke="#fff" strokeWidth="1.8" /><path d="M29 29h38c-1 19-7 27-19 30-12-3-18-11-19-30z" fill="url(#ne-b)" />
    <g fill="#2b0a1c">{[[38, 38], [46, 45], [55, 37], [51, 52], [42, 50], [60, 43]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.3" />)}</g>
    <circle cx="70" cy="20" r="12.5" fill="#7fae3a" /><circle cx="70" cy="20" r="10" fill="#e3f0ae" /><path d="M70 11v18M61 20h18M64 14l12 12M76 14L64 26" stroke="#9cc552" strokeWidth="1.6" /><path d="M43 4l6 46" stroke="#fff" strokeWidth="4" strokeLinecap="round" /><path d="M33 34c1 8 3 13 6 17" stroke="#ffd0e2" strokeWidth="3" strokeLinecap="round" fill="none" />
  </>,
  'ban-do': <>
    <defs>{shade('bd-a', [0, '#f6e9c6'], [1, '#d5b981'])}{shade('bd-b', [0, '#d9c08c'], [1, '#a98852'])}</defs>
    <path d="M8 22l26-9v62L8 84z" fill="url(#bd-a)" /><path d="M34 13l28 9v62l-28-9z" fill="url(#bd-b)" /><path d="M62 22l26-9v62l-26 9z" fill="url(#bd-a)" />
    <path d="M44 24c8 1 12 6 8 12s-12 8-8 15 14 8 13 17-10 9-15 10" stroke="#3f7a56" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M12 64l8-6 8 4 8-12M66 34l9 5 8-4" stroke="#0b5e66" strokeWidth="1.8" fill="none" strokeDasharray="4 3" /><path d="M57 52l7-7 7 7-7 15z" fill="#b3261e" /><circle cx="64" cy="52" r="2.6" fill="#f7efdc" /><circle cx="19" cy="32" r="6" fill="none" stroke="#8a6b3a" strokeWidth="1.5" /><path d="M19 24v16M11 32h16" stroke="#8a6b3a" strokeWidth="1.2" />
  </>,
  'may-anh': <>
    <defs>{shade('ma-a', [0, '#e6eaec'], [0.5, '#a2a9ad'], [1, '#5c6468'])}<radialGradient id="ma-b" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#8d83d6" /><stop offset="0.3" stopColor="#2b2f66" /><stop offset="1" stopColor="#05060d" /></radialGradient></defs>
    <path d="M10 32c0-4 2-6 6-6h14l6-10h24l6 10h14c4 0 6 2 6 6v6H10z" fill="url(#ma-a)" /><rect x="8" y="36" width="80" height="38" rx="3" fill="#2a2523" /><path d="M10 74h76v3c0 4-2 6-6 6H16c-4 0-6-2-6-6z" fill="url(#ma-a)" />
    <circle cx="48" cy="54" r="25" fill="#17191b" /><circle cx="48" cy="54" r="22.5" fill="none" stroke="#a2a9ad" strokeWidth="2" /><circle cx="48" cy="54" r="17" fill="none" stroke="#4b5054" strokeWidth="4" strokeDasharray="1.5 2" /><circle cx="48" cy="54" r="12.5" fill="url(#ma-b)" /><ellipse cx="43.5" cy="48.5" rx="4" ry="2.6" fill="#fff" opacity="0.75" transform="rotate(-35 43.5 48.5)" />
    <rect x="41" y="19" width="14" height="6" rx="1.5" fill="#23272a" /><rect x="15" y="21" width="12" height="6" rx="1.5" fill="#d5dadd" /><circle cx="76" cy="31" r="3" fill="#e2432f" />
  </>,
  'so-tay': <>
    <defs>{shade('st-a', [0, '#9a5b32'], [0.5, '#6d3a1c'], [1, '#3d1e0d'])}</defs>
    <g transform="rotate(-8 48 48)"><path d="M22 14h50c4 0 6 2 6 6v58c0 4-2 6-6 6H22z" fill="#efe2c0" /><path d="M76 20v60M73 18v64" stroke="#c9b27e" strokeWidth="1" /><path d="M18 10h50c4 0 6 2 6 6v60c0 4-2 6-6 6H18z" fill="url(#st-a)" /><path d="M26 10v72" stroke="#2c1508" strokeWidth="2" opacity="0.7" /><path d="M60 10v72" stroke="#c0532f" strokeWidth="5" />
      <g fill="none" stroke="#e9b949" strokeWidth="2" strokeLinejoin="round"><circle cx="43" cy="44" r="13" /><path d="M39 48V40l4-6 4 6v8zM33 51q5-3 10 0t10 0" /></g></g>
  </>,
  'cuoc': <>
    <defs>{wood('cu-a')}{iron('cu-b')}</defs>
    <path d="M80 88L28 22" stroke="url(#cu-a)" strokeWidth="7" strokeLinecap="round" /><path d="M78 87L29 25" stroke="#e2bd87" strokeWidth="1.5" opacity="0.6" />
    <path d="M22 14l13 10-5 8-13-9z" fill="#4a5257" /><path d="M24 24c-8 6-14 16-16 32l24 6c0-14 2-24 6-30z" fill="url(#cu-b)" /><path d="M8 56l24 6-.5 4-24-6z" fill="#eef2f3" />
  </>,
  'riu': <>
    <defs>{wood('ri-a')}{iron('ri-b')}</defs>
    <path d="M24 90c6-20 18-44 40-74" stroke="url(#ri-a)" strokeWidth="8" fill="none" strokeLinecap="round" /><path d="M25 86c6-18 18-41 38-68" stroke="#e8c795" strokeWidth="1.5" fill="none" opacity="0.6" />
    <path d="M50 20l18-10 7 7-14 18c-8 3-13 9-15 18-10-4-19-13-22-25 9 1 18-1 26-8z" fill="url(#ri-b)" /><path d="M24 28c3 12 12 21 22 25l1-5C38 44 31 37 28 28z" fill="#f4f7f8" /><path d="M56 16l12 11" stroke="#30363a" strokeWidth="2" opacity="0.6" />
  </>,
  'bat-lua': <>
    <defs>{shade('bl-a', [0, '#ff9c8a'], [0.4, '#d8392b'], [1, '#7f150f'])}{iron('bl-b')}<radialGradient id="bl-c" cx="0.5" cy="0.8" r="0.8"><stop offset="0" stopColor="#fff6c9" /><stop offset="0.45" stopColor="#ffb52e" /><stop offset="1" stopColor="#ee5a12" stopOpacity="0.85" /></radialGradient></defs>
    <path d="M50 4c9 9 13 15 9 23-3 5-14 5-17 0-4-8 4-12 8-23z" fill="url(#bl-c)" /><path d="M33 34h30v14H33z" fill="url(#bl-b)" /><circle cx="40" cy="33" r="6" fill="#3c4347" /><circle cx="40" cy="33" r="6" fill="none" stroke="#a9b1b5" strokeWidth="2" strokeDasharray="1.5 1.5" /><path d="M52 29h12c2 0 3 2 2 4l-3 6H52z" fill="#1e2326" />
    <path d="M32 46h32v38c0 4-3 6-6 6H38c-3 0-6-2-6-6z" fill="url(#bl-a)" /><path d="M38 52v30" stroke="#ffd2c9" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" /><path d="M44 62h16v22H44z" fill="#fff" opacity="0.12" />
  </>,
  'day-thung': <>
    <defs>{shade('dt-a', [0, '#edd6a4'], [0.5, '#c39c5e'], [1, '#7d5a2c'])}</defs>
    <g fill="none" stroke="url(#dt-a)" strokeLinecap="round"><ellipse cx="46" cy="56" rx="33" ry="26" strokeWidth="9" /><ellipse cx="46" cy="50" rx="30" ry="23" strokeWidth="9" /><ellipse cx="46" cy="44" rx="27" ry="20" strokeWidth="9" /><path d="M66 60c12 2 20 8 22 24" strokeWidth="8" /></g>
    <g fill="none" stroke="#6d4c23" strokeWidth="1.5" opacity="0.65"><ellipse cx="46" cy="56" rx="33" ry="26" strokeDasharray="2 6" strokeWidth="8" /><ellipse cx="46" cy="50" rx="30" ry="23" strokeDasharray="2 6" strokeWidth="8" /><ellipse cx="46" cy="44" rx="27" ry="20" strokeDasharray="2 6" strokeWidth="8" /></g>
    <path d="M36 22c-4 14-4 40 0 62h14c-4-22-4-48 0-63z" fill="url(#dt-a)" /><path d="M35 34h13M34 44h13M34 54h13M34 64h13M35 74h13" stroke="#6d4c23" strokeWidth="2" opacity="0.7" />
  </>,
  'xe-may': <>
    <defs>{shade('xm-a', [0, '#ef6a5c'], [0.45, '#b3282d'], [1, '#5f1014'])}</defs>
    <g fill="#1d2022"><circle cx="20" cy="68" r="15" /><circle cx="76" cy="68" r="15" /></g><g fill="none" stroke="#aeb6ba" strokeWidth="2.2"><circle cx="20" cy="68" r="9" /><circle cx="76" cy="68" r="9" /></g><g fill="#d5dadd"><circle cx="20" cy="68" r="3" /><circle cx="76" cy="68" r="3" /></g>
    <path d="M76 66L64 26" stroke="#8f979c" strokeWidth="4.5" strokeLinecap="round" /><path d="M36 74h30l6-8" stroke="#5c6468" strokeWidth="5" fill="none" strokeLinejoin="round" /><path d="M30 70h26" stroke="#c9d0d3" strokeWidth="5" strokeLinecap="round" />
    <path d="M10 50c6-9 16-11 26-9l12 12h8c2-10 4-18 7-25l7 3c2 14 1 22 2 32-8-2-10 5-12 11H40c0-12-8-19-18-19-5 0-9 1-12 3z" fill="url(#xm-a)" /><path d="M14 40c10-6 24-6 32 1l4 6c-10 0-26 0-36-1z" fill="#1f1a18" />
    <path d="M56 22l12 4 4-6M60 20l-8-3" stroke="#23282b" strokeWidth="4" fill="none" strokeLinecap="round" /><circle cx="70" cy="33" r="5" fill="#fff4c9" stroke="#8f979c" strokeWidth="1.5" /><path d="M7 47l7-2v6l-6 1z" fill="#ff5d3a" />
  </>,
  'thung-chai': <>
    <defs>{shade('tc-a', [0, '#d6a866'], [0.5, '#9a6b36'], [1, '#4f3215'])}</defs>
    <path d="M6 46c0 24 18 40 42 40s42-16 42-40z" fill="url(#tc-a)" /><g stroke="#4f3215" strokeWidth="1.5" opacity="0.5" fill="none"><path d="M9 58q39 18 78 0M16 70q32 16 64 0M22 48l14 36M38 50l8 36M58 50l-8 36M74 48L60 84" /></g>
    <ellipse cx="48" cy="46" rx="42" ry="14" fill="#5f3f1d" /><ellipse cx="48" cy="48" rx="36" ry="10" fill="#8b6334" /><ellipse cx="48" cy="46" rx="42" ry="14" fill="none" stroke="#e0b675" strokeWidth="4.5" /><path d="M20 45h56" stroke="#c79a62" strokeWidth="6" />
    <path d="M84 8L46 54" stroke="#c99a62" strokeWidth="4" strokeLinecap="round" /><path d="M88 4l6 6-14 16-8-7z" fill="#b98450" />
  </>,
  'cui': <>
    <defs>{shade('ci-a', [0, '#b58a5c'], [0.5, '#7b5433'], [1, '#432a16'])}</defs>
    {[[10, 58, -6], [22, 40, 9], [12, 74, 3]].map(([x, y, turn]) => <g key={y} transform={`rotate(${turn} 48 ${y})`}><rect x={x} y={y! - 9} width="66" height="17" rx="8" fill="url(#ci-a)" /><path d={`M${x! + 14} ${y! - 4}h30M${x! + 20} ${y! + 2}h34`} stroke="#3b2412" strokeWidth="1.5" opacity="0.5" /><ellipse cx={x! + 64} cy={y! - 0.5} rx="6" ry="8.5" fill="#e2c08e" /><ellipse cx={x! + 64} cy={y! - 0.5} rx="3" ry="4.5" fill="none" stroke="#a87b48" strokeWidth="1.2" /></g>)}
  </>,
  'vo-oc': <>
    <defs>{shade('vo-a', [0, '#fff3e2'], [0.45, '#eebd93'], [1, '#a8603f'])}</defs>
    <path d="M48 6c6 8 11 15 15 24 14 5 24 17 22 32-2 16-18 27-37 27-21 0-36-12-36-29 0-14 9-23 20-28 4-10 9-18 16-26z" fill="url(#vo-a)" /><path d="M34 32c8 5 20 5 29-2M27 37c12 9 30 9 41-3M18 48c14 13 44 12 60-5M41 20c4 3 9 3 14-1" stroke="#a8603f" strokeWidth="2.2" fill="none" opacity="0.65" />
    <path d="M44 58c12-6 31-8 40 1 0 14-14 28-34 30-9-6-13-22-6-31z" fill="#f7a98f" /><path d="M52 62c9-3 19-4 25 1-1 9-10 19-22 22-6-6-8-17-3-23z" fill="#b85a48" /><path d="M24 58c2-6 6-10 11-13" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.75" />
  </>,
}

/** The thing itself, as large as its place allows. */
export const ItemPicture = ({ id, className = '' }: { id: ItemId; className?: string }) => <svg viewBox="0 0 96 96" aria-hidden className={className}>{DRAWINGS[id]}</svg>
