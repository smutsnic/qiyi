type Kind = 'sun' | 'waves' | 'moon' | 'stone' | 'ripple' | 'horizon';

const W = 'rgba(255,255,255,';
const D = 'rgba(10,20,40,';

/** Simple, bold illustrations that sit behind each card. */
export function Art({ kind, color, className = 'art' }: { kind: Kind; color: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="300" height="200" fill={color} />
      {kind === 'sun' && (
        <>
          <circle cx="222" cy="70" r="78" fill={W + '.16)'} />
          <circle cx="222" cy="70" r="50" fill={W + '.9)'} />
          <path d="M0 150 Q75 128 150 150 T300 150 V200 H0Z" fill={D + '.16)'} />
          <path d="M0 172 Q75 152 150 172 T300 172 V200 H0Z" fill={D + '.14)'} />
        </>
      )}
      {kind === 'waves' && (
        <>
          <circle cx="60" cy="52" r="26" fill={W + '.85)'} />
          <path d="M-10 108 C40 70 80 70 120 104 S200 140 310 88 V200 H-10Z" fill={W + '.22)'} />
          <path d="M-10 138 C50 108 100 110 150 136 S240 162 310 122 V200 H-10Z" fill={W + '.3)'} />
          <path d="M-10 168 C60 146 120 150 170 168 S260 186 310 160 V200 H-10Z" fill={D + '.18)'} />
        </>
      )}
      {kind === 'moon' && (
        <>
          <circle cx="226" cy="64" r="44" fill={W + '.92)'} />
          <circle cx="246" cy="52" r="40" fill={color} />
          {[
            [40, 40, 2.4],
            [92, 78, 1.6],
            [140, 30, 2],
            [170, 96, 1.4],
            [60, 120, 1.8],
            [276, 130, 1.6],
          ].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill={W + '.8)'} />
          ))}
          <path d="M0 176 Q150 150 300 176 V200 H0Z" fill={D + '.2)'} />
        </>
      )}
      {kind === 'stone' && (
        <>
          <ellipse cx="210" cy="176" rx="74" ry="22" fill={D + '.18)'} />
          <ellipse cx="210" cy="152" rx="62" ry="24" fill={W + '.88)'} />
          <ellipse cx="206" cy="112" rx="46" ry="20" fill={W + '.7)'} />
          <ellipse cx="212" cy="80" rx="32" ry="15" fill={W + '.55)'} />
          <ellipse cx="208" cy="56" rx="19" ry="10" fill={W + '.42)'} />
        </>
      )}
      {kind === 'ripple' && (
        <>
          {[110, 86, 62, 40].map((r, i) => (
            <circle key={r} cx="214" cy="100" r={r} fill="none" stroke={W + (0.18 + i * 0.12) + ')'} strokeWidth="6" />
          ))}
          <circle cx="214" cy="100" r="18" fill={W + '.9)'} />
        </>
      )}
      {kind === 'horizon' && (
        <>
          <circle cx="210" cy="118" r="60" fill={W + '.88)'} />
          {[128, 142, 156, 170, 184].map((y, i) => (
            <rect key={y} x="0" y={y} width="300" height={6 + i} fill={color} />
          ))}
          <rect x="0" y="118" width="300" height="82" fill={D + '.12)'} />
        </>
      )}
    </svg>
  );
}
