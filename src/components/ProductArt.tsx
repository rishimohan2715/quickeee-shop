import type { ReactNode } from 'react'
import type { ArtKey } from '../types'

const INK = '#0e0e0e'
const PAPER = '#ece7db'
const ORANGE = '#ff4b1f'
const YELLOW = '#f5c400'

interface Props {
  art: ArtKey
  /** Tile colour; the accent flips so the drawing never disappears into it. */
  tone: string
}

function drawing(art: ArtKey, accent: string): ReactNode {
  switch (art) {
    case 'thruster':
      return (
        <>
          <path d="M74 34h52l-8 32c26 18 42 58 46 104H36c4-46 20-86 46-104z" fill={PAPER} />
          <rect x="64" y="22" width="72" height="14" fill={accent} />
          <path d="M84 70h32M66 100h68M52 134h96" />
          <ellipse cx="100" cy="170" rx="64" ry="10" fill={INK} />
        </>
      )
    case 'panel':
      return (
        <g transform="rotate(-10 100 100)">
          <rect x="30" y="52" width="140" height="96" fill={PAPER} />
          <path d="M65 52v96M100 52v96M135 52v96M30 84h140M30 116h140" />
          <path d="M96 52l-10 24 18 12-14 30 12 30" fill="none" stroke={accent} strokeWidth="5" />
          <rect x="94" y="148" width="12" height="22" fill={INK} />
        </g>
      )
    case 'hatch':
      return (
        <>
          <circle cx="100" cy="100" r="74" fill={PAPER} />
          <circle cx="100" cy="100" r="52" fill={INK} />
          <circle cx="100" cy="100" r="40" fill={accent} />
          <path d="M100 62v76M62 100h76" />
          <circle cx="100" cy="100" r="9" fill={PAPER} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <circle
              key={a}
              cx={100 + 63 * Math.cos((a * Math.PI) / 180)}
              cy={100 + 63 * Math.sin((a * Math.PI) / 180)}
              r="3.5"
              fill={INK}
            />
          ))}
        </>
      )
    case 'helmet':
      return (
        <>
          <path d="M44 116a56 64 0 0 1 112 0v22c0 26-24 38-56 38s-56-12-56-38z" fill={PAPER} />
          <path d="M60 104c0-14 18-24 40-24s40 10 40 24v14c0 14-18 22-40 22s-40-8-40-22z" fill={accent} />
          <path d="M72 96c8-6 22-8 30-6" fill="none" strokeWidth="3" />
          <rect x="52" y="168" width="96" height="14" fill={INK} />
        </>
      )
    case 'visor':
      return (
        <>
          <path d="M26 100c0-34 32-54 74-54s74 20 74 54c0 30-26 48-74 48s-74-18-74-48z" fill={accent} />
          <path d="M52 94c10-14 28-20 48-20" fill="none" stroke={PAPER} strokeWidth="6" />
          <path d="M26 100H8M174 100h18" strokeWidth="8" />
        </>
      )
    case 'gloves':
      return (
        <>
          <rect x="62" y="90" width="76" height="64" rx="14" fill={PAPER} />
          {[66, 85, 104, 123].map((x, i) => (
            <rect key={x} x={x} y={36 + (i === 1 || i === 2 ? 0 : 12)} width="16" height={62 - (i === 1 || i === 2 ? 0 : 12)} rx="8" fill={PAPER} />
          ))}
          <path d="M62 120l-22-14c-8-4-14 6-8 12l30 28" fill={PAPER} />
          <rect x="56" y="152" width="88" height="22" fill={accent} />
        </>
      )
    case 'patches':
      return (
        <>
          <g transform="rotate(-12 70 90)">
            <circle cx="70" cy="90" r="40" fill={PAPER} strokeDasharray="4 5" />
            <path d="M70 62l7 18 19 1-15 12 5 19-16-11-16 11 5-19-15-12 19-1z" fill={accent} />
          </g>
          <g transform="rotate(10 130 110)">
            <rect x="92" y="78" width="76" height="64" rx="10" fill={accent} strokeDasharray="4 5" />
            <circle cx="130" cy="110" r="14" fill={PAPER} />
            <path d="M104 142v-10M156 142v-10" />
          </g>
          <g transform="rotate(4 100 160)">
            <rect x="60" y="148" width="80" height="26" rx="13" fill={PAPER} strokeDasharray="4 5" />
          </g>
        </>
      )
    case 'lamp':
      return (
        <>
          <circle cx="100" cy="46" r="24" fill={YELLOW} />
          <path d="M92 66h16v14H92z" fill={PAPER} />
          <rect x="62" y="80" width="76" height="92" rx="28" fill={PAPER} />
          <rect x="82" y="68" width="36" height="14" fill={accent} />
          <path d="M62 112h76" />
          <rect x="52" y="172" width="96" height="10" fill={INK} />
        </>
      )
    case 'clock':
      return (
        <>
          <circle cx="100" cy="100" r="74" fill={PAPER} />
          {Array.from({ length: 24 }, (_, i) => {
            const a = (i * 15 * Math.PI) / 180
            const long = i % 6 === 0
            return (
              <line
                key={i}
                x1={100 + (long ? 52 : 58) * Math.sin(a)}
                y1={100 - (long ? 52 : 58) * Math.cos(a)}
                x2={100 + 66 * Math.sin(a)}
                y2={100 - 66 * Math.cos(a)}
                strokeWidth={long ? 5 : 2.5}
              />
            )
          })}
          <path d="M100 100V58M100 100l30 20" strokeWidth="6" />
          <path d="M100 100l-34-10" stroke={accent} strokeWidth="4" />
          <circle cx="100" cy="100" r="6" fill={INK} />
        </>
      )
    case 'coasters':
      return (
        <>
          <ellipse cx="100" cy="140" rx="68" ry="24" fill={INK} />
          <ellipse cx="100" cy="126" rx="68" ry="24" fill={PAPER} />
          <ellipse cx="100" cy="108" rx="68" ry="24" fill={accent} />
          <ellipse cx="100" cy="100" rx="68" ry="24" fill={PAPER} />
          <path d="M70 100h60M82 94l36 10" strokeWidth="3" />
        </>
      )
    case 'mug':
      return (
        <>
          <path d="M52 66h86v82c0 18-14 28-43 28s-43-10-43-28z" fill={PAPER} />
          <path d="M138 84h14c14 0 20 10 20 24s-6 24-22 24h-12" fill="none" strokeWidth="8" />
          <path d="M52 66h86" strokeWidth="7" />
          <path d="M64 130c10-8 22-4 30-14s26-6 34-16l10 40c0 18-12 28-40 28-26 0-34-8-34-20z" fill={accent} stroke="none" />
          <path d="M80 50c-8-10 8-14 0-26M104 50c-8-10 8-14 0-26" fill="none" strokeWidth="3" />
        </>
      )
    case 'wrench':
      return (
        <g transform="rotate(-38 100 100)">
          <rect x="82" y="62" width="36" height="116" rx="12" fill={PAPER} />
          <circle cx="100" cy="52" r="34" fill={PAPER} />
          <path d="M92 28h16v24H92z" fill={accent} />
          <rect x="82" y="116" width="36" height="22" fill={accent} />
          <circle cx="100" cy="176" r="8" fill="none" />
        </g>
      )
    case 'tether':
      return (
        <>
          {[70, 56, 42, 28].map((r, i) => (
            <ellipse key={r} cx="96" cy={108 + i * 3} rx={r} ry={r * 0.55} fill={i % 2 ? PAPER : accent} />
          ))}
          <ellipse cx="96" cy="108" rx="14" ry="8" fill={INK} />
          <path d="M150 124c18 4 30 16 32 40" fill="none" strokeWidth="5" />
          <rect x="168" y="156" width="28" height="24" rx="12" fill={PAPER} />
        </>
      )
    case 'vial':
      return (
        <>
          <path d="M76 54h48v100c0 14-10 24-24 24s-24-10-24-24z" fill={PAPER} />
          <rect x="70" y="30" width="60" height="28" rx="6" fill={accent} />
          <path d="M76 120h48" />
          <g fill={INK} stroke="none">
            {[
              [90, 140, 3],
              [106, 148, 2.5],
              [98, 158, 3.5],
              [112, 138, 2],
              [92, 150, 2],
            ].map(([x, y, r]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
            ))}
          </g>
        </>
      )
  }
}

export function ProductArt({ art, tone }: Props) {
  const accent = tone === ORANGE ? YELLOW : ORANGE
  return (
    <svg
      viewBox="0 0 200 200"
      className="art"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke={INK}
      strokeWidth="4"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {drawing(art, accent)}
    </svg>
  )
}
