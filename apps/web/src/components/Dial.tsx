import { useMemo, useRef, useState } from 'react';
import { BAND_WIDTH, MIN_ANGLE, MAX_ANGLE } from '@wavelength/engine';

/** SVG user-space geometry. Angles: 0° = far left of the arc, 180° = far right. */
const CX = 400;
const CY = 430;
const R_RIM = 330;
const R_FACE = 294;
const VIEW = '0 0 800 478';

const pt = (angle: number, r: number) => {
  const t = ((180 - angle) * Math.PI) / 180;
  return { x: CX + r * Math.cos(t), y: CY - r * Math.sin(t) };
};

const wedgePath = (a0: number, a1: number, r: number) => {
  const p0 = pt(a0, r);
  const p1 = pt(a1, r);
  return `M ${CX} ${CY} L ${p0.x.toFixed(2)} ${p0.y.toFixed(2)} A ${r} ${r} 0 0 1 ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} Z`;
};

const semicirclePath = (r: number) =>
  `M ${CX - r} ${CY} A ${r} ${r} 0 0 1 ${CX + r} ${CY} Z`;

/** Scoring wedges drawn centered on 90°; the whole group is rotated to the target. */
const BANDS: { offset: number; points: number; color: string }[] = [
  { offset: -2, points: 2, color: 'var(--band-2)' },
  { offset: -1, points: 3, color: 'var(--band-3)' },
  { offset: 0, points: 4, color: 'var(--band-4)' },
  { offset: 1, points: 3, color: 'var(--band-3)' },
  { offset: 2, points: 2, color: 'var(--band-2)' },
];

/** Deterministic speckle "stars" on the navy rim (stable across renders). */
function speckles(count: number, seed: number) {
  const dots: { x: number; y: number; r: number }[] = [];
  let s = seed;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  for (let i = 0; i < count; i++) {
    const a = 4 + rand() * 172;
    const r = R_FACE + 6 + rand() * (R_RIM - R_FACE - 12);
    const p = pt(a, r);
    dots.push({ x: p.x, y: p.y, r: 1 + rand() * 2.1 });
  }
  return dots;
}

interface DialProps {
  /** Current needle angle (0–180). */
  guess: number;
  /** Cumulative rotation of the target wheel in degrees (includes extra spin turns). */
  wheelRotation: number;
  /** True while the target should be hidden behind the cover. */
  coverClosed: boolean;
  /** Whether the guesser may drag the needle right now. */
  draggable: boolean;
  onGuessChange?: (angle: number) => void;
  onDragStateChange?: (dragging: boolean) => void;
}

export default function Dial({
  guess,
  wheelRotation,
  coverClosed,
  draggable,
  onGuessChange,
  onDragStateChange,
}: DialProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [dragging, setDragging] = useState(false);
  const rimDots = useMemo(() => speckles(70, 42), []);
  const scallops = useMemo(() => {
    const out: { x: number; y: number }[] = [];
    for (let a = 0; a <= 180; a += 7.5) out.push(pt(a, R_RIM + 4));
    return out;
  }, []);

  const angleFromEvent = (e: React.PointerEvent): number | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 800;
    const y = ((e.clientY - rect.top) / rect.height) * 478;
    const dx = x - CX;
    const dy = CY - y;
    if (dx * dx + dy * dy < 20 * 20) return null; // dead zone at the hub
    const theta = (Math.atan2(dy, dx) * 180) / Math.PI; // 0 = right, 90 = up
    const a = 180 - theta;
    return Math.min(MAX_ANGLE, Math.max(MIN_ANGLE, a));
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!draggable) return;
    (e.target as Element).setPointerCapture(e.pointerId);
    setDragging(true);
    onDragStateChange?.(true);
    const a = angleFromEvent(e);
    if (a !== null) onGuessChange?.(a);
  };
  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggable || !dragging) return;
    const a = angleFromEvent(e);
    if (a !== null) onGuessChange?.(a);
  };
  const endDrag = () => {
    if (!dragging) return;
    setDragging(false);
    onDragStateChange?.(false);
  };

  const needleRotation = guess - 90;
  const rotStyle = (deg: number, transition: string): React.CSSProperties => ({
    transform: `rotate(${deg}deg)`,
    transformOrigin: `${CX}px ${CY}px`,
    transition,
  });

  return (
    <svg
      ref={svgRef}
      className="dial"
      viewBox={VIEW}
      role="img"
      aria-label="Wavelength dial"
    >
      <defs>
        <clipPath id="dial-window">
          <path d={semicirclePath(R_FACE)} />
        </clipPath>
        <radialGradient id="face-glow" cx="50%" cy="100%" r="90%">
          <stop offset="0%" stopColor="#FFFDF6" />
          <stop offset="100%" stopColor="#FFF3DC" />
        </radialGradient>
        <linearGradient id="knob-shine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FF6B81" />
          <stop offset="100%" stopColor="#D93A54" />
        </linearGradient>
        <linearGradient id="cover-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FEF6E4" />
          <stop offset="100%" stopColor="#FBEBC9" />
        </linearGradient>
      </defs>

      {/* scalloped white edge peeking out behind the rim */}
      {scallops.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={13} fill="#FFFDF4" />
      ))}

      {/* navy rim with speckles */}
      <path d={semicirclePath(R_RIM)} fill="var(--navy)" />
      {rimDots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={d.r} fill="#FFFFFF" opacity={0.75} />
      ))}

      {/* cream face */}
      <path d={semicirclePath(R_FACE)} fill="url(#face-glow)" />

      {/* faint guide ticks every 15° */}
      {Array.from({ length: 11 }, (_, i) => 15 + i * 15).map((a) => {
        const p0 = pt(a, R_FACE - 4);
        const p1 = pt(a, R_FACE - 18);
        return (
          <line
            key={a}
            x1={p0.x}
            y1={p0.y}
            x2={p1.x}
            y2={p1.y}
            stroke="var(--navy)"
            strokeOpacity={0.14}
            strokeWidth={4}
            strokeLinecap="round"
          />
        );
      })}

      {/* target wheel — rotates behind the window like the physical game */}
      <g clipPath="url(#dial-window)">
        <g style={rotStyle(wheelRotation, 'transform 1.5s cubic-bezier(.18,.75,.22,1)')}>
          {BANDS.map((b, i) => (
            <path
              key={i}
              d={wedgePath(
                90 + (b.offset - 0.5) * BAND_WIDTH,
                90 + (b.offset + 0.5) * BAND_WIDTH,
                R_FACE,
              )}
              fill={b.color}
            />
          ))}
          {BANDS.map((b, i) => {
            const a = 90 + b.offset * BAND_WIDTH;
            const p = pt(a, R_FACE - 26);
            return (
              <text
                key={`n${i}`}
                x={p.x}
                y={p.y}
                textAnchor="middle"
                dominantBaseline="middle"
                transform={`rotate(${a - 90} ${p.x} ${p.y})`}
                className="band-number"
              >
                {b.points}
              </text>
            );
          })}
        </g>

        {/* sliding cover — swings in from the left like a fan shutter */}
        <g
          style={rotStyle(
            coverClosed ? 0 : -180,
            coverClosed
              ? 'transform 0.9s cubic-bezier(.3,1.55,.45,1)'
              : 'transform 0.95s cubic-bezier(.65,-0.25,.3,1)',
          )}
        >
          <path d={semicirclePath(R_FACE)} fill="url(#cover-grad)" />
          {/* cover doodles */}
          <circle cx={CX - 150} cy={CY - 150} r={22} fill="var(--band-2)" opacity={0.5} />
          <circle cx={CX + 170} cy={CY - 120} r={14} fill="var(--band-3)" opacity={0.45} />
          <circle cx={CX + 105} cy={CY - 215} r={9} fill="var(--teal)" opacity={0.5} />
          <circle cx={CX - 90} cy={CY - 235} r={12} fill="var(--band-3)" opacity={0.35} />
          <path
            d={`M ${CX - 120} ${CY - 78} q 20 -16 40 0 q 20 16 40 0 q 20 -16 40 0 q 20 16 40 0`}
            fill="none"
            stroke="var(--teal)"
            strokeWidth={7}
            strokeLinecap="round"
            opacity={0.55}
          />
          <text x={CX} y={CY - 160} textAnchor="middle" className="cover-text">
            no peeking!
          </text>
          <text x={CX} y={CY - 118} textAnchor="middle" className="cover-subtext">
            🫧 psychic gives the clue 🫧
          </text>
        </g>
      </g>

      {/* inner rim ring to crisp up the window edge */}
      <path
        d={`M ${CX - R_FACE} ${CY} A ${R_FACE} ${R_FACE} 0 0 1 ${CX + R_FACE} ${CY}`}
        fill="none"
        stroke="var(--navy)"
        strokeWidth={10}
      />

      {/* baseline bar */}
      <rect x={38} y={CY - 6} width={724} height={40} rx={20} fill="var(--navy)" />
      <circle cx={90} cy={CY + 14} r={2} fill="#fff" opacity={0.6} />
      <circle cx={210} cy={CY + 20} r={1.6} fill="#fff" opacity={0.5} />
      <circle cx={600} cy={CY + 18} r={2} fill="#fff" opacity={0.6} />
      <circle cx={710} cy={CY + 12} r={1.5} fill="#fff" opacity={0.5} />

      {/* needle + handle (always above the cover, like the physical dial) */}
      <g
        style={rotStyle(
          needleRotation,
          dragging ? 'none' : 'transform 0.25s cubic-bezier(.3,1.4,.5,1)',
        )}
      >
        <rect
          x={CX - 4}
          y={CY - R_FACE + 12}
          width={8}
          height={R_FACE - 70}
          rx={4}
          fill="var(--red)"
        />
        <rect
          x={CX - 10}
          y={CY - 148}
          width={20}
          height={120}
          rx={10}
          fill="var(--red)"
          stroke="#C22B44"
          strokeWidth={2}
        />
      </g>

      {/* hub knob */}
      <g className={draggable ? 'knob knob--live' : 'knob'}>
        <ellipse cx={CX} cy={CY + 16} rx={46} ry={40} fill="#B92E47" />
        <circle cx={CX} cy={CY} r={44} fill="url(#knob-shine)" />
        <circle cx={CX} cy={CY} r={24} fill="#CC3350" />
        <ellipse cx={CX - 12} cy={CY - 14} rx={12} ry={7} fill="#FF98A8" opacity={0.8} />
      </g>

      {/* drag capture overlay */}
      <path
        d={semicirclePath(R_FACE + 20)}
        fill="transparent"
        style={{ cursor: draggable ? (dragging ? 'grabbing' : 'grab') : 'default' }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      />
      <circle
        cx={CX}
        cy={CY + 10}
        r={70}
        fill="transparent"
        style={{ cursor: draggable ? (dragging ? 'grabbing' : 'grab') : 'default' }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      />
    </svg>
  );
}
