// Simple figures for each movement: a head, a body and four limbs, posed.
type Pose = 'shake' | 'swing' | 'sky' | 'fold' | 'jump';

const POSES: Record<Pose, { head: [number, number]; lines: [number, number, number, number][] }> = {
  shake: { head: [50, 22], lines: [[50, 30, 50, 62], [50, 38, 36, 56], [50, 38, 64, 56], [50, 62, 42, 88], [50, 62, 58, 88], [36, 56, 33, 60], [64, 56, 67, 60]] },
  swing: { head: [50, 22], lines: [[50, 30, 50, 62], [50, 38, 74, 44], [50, 38, 30, 52], [50, 62, 40, 88], [50, 62, 60, 88]] },
  sky: { head: [50, 26], lines: [[50, 34, 50, 64], [50, 40, 44, 12], [50, 40, 56, 12], [44, 12, 56, 12], [50, 64, 44, 90], [50, 64, 56, 90]] },
  fold: { head: [70, 66], lines: [[42, 52, 66, 60], [62, 58, 60, 86], [64, 58, 66, 86], [42, 52, 40, 88], [42, 52, 48, 88]] },
  jump: { head: [50, 16], lines: [[50, 24, 50, 54], [50, 32, 36, 18], [50, 32, 64, 18], [50, 54, 42, 74], [50, 54, 58, 74]] },
};

export function Figure({ pose }: { pose: Pose }) {
  const p = POSES[pose] ?? POSES.shake;
  return (
    <svg viewBox="0 0 100 100" style={{ position: 'relative', display: 'block', width: 'min(44vw, 24svh, 190px)', height: 'auto', margin: '0 auto' }} role="img" aria-label={pose}>
      <g stroke="#1d2231" strokeWidth="6" strokeLinecap="round" fill="none">
        {p.lines.map(([a, b, c, d], i) => <line key={i} x1={a} y1={b} x2={c} y2={d} />)}
      </g>
      <circle cx={p.head[0]} cy={p.head[1]} r="7.5" fill="#1d2231" />
    </svg>
  );
}
