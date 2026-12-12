/**
 * Paper-cut star confetti drifting over the page.
 *
 * Modelled on Milo's reference: five-point stars cut from coloured paper,
 * scattered at mixed sizes and angles, with small punched dots mixed in
 * between them. Not geometric sparkles — the points are slightly uneven and
 * the corners are softened, because scissors don't cut perfect vertices.
 *
 * Everything animates in CSS; no JavaScript runs per frame. The layer ignores
 * pointer events, and every position, size, colour and timing comes from a
 * fixed table rather than Math.random, so the scatter is identical on every
 * render and every visit.
 */

/* Three hand-cut silhouettes. The same five-point star, but each has its
   points pulled around by a pixel or two, so a group doesn't read as one
   shape stamped repeatedly. */
const SHAPES = [
  'M12 1.2 L14.8 8.2 L22.4 8.7 L16.4 13.5 L18.5 20.9 L12 16.6 L5.5 21.0 L7.6 13.4 L1.6 8.5 L9.2 8.3 Z',
  'M12.3 1.0 L15.1 8.5 L22.2 8.3 L16.1 13.8 L18.9 20.6 L11.8 16.4 L5.8 21.2 L7.3 13.1 L1.8 8.8 L9.4 8.0 Z',
  'M11.8 1.4 L14.6 7.9 L22.6 9.0 L16.7 13.2 L18.2 21.2 L12.2 16.8 L5.2 20.7 L7.9 13.7 L1.4 8.3 L9.0 8.6 Z',
];

/* `left`/`top` are viewport percentages — the layer is fixed, so they stay
   put however tall the page gets. */
const STARS = [
  /* Left margin */
  { left: '2%', top: '9%', size: 30, tone: 'mango', shape: 0, spin: -18, delay: 0, drift: 11 },
  { left: '5%', top: '34%', size: 17, tone: 'coral', shape: 2, spin: -7, delay: 3.2, drift: 9 },
  { left: '1.5%', top: '58%', size: 24, tone: 'ocean', shape: 1, spin: 24, delay: 1.7, drift: 13 },
  { left: '6%', top: '82%', size: 15, tone: 'sunshine', shape: 2, spin: 16, delay: 5.1, drift: 13 },
  /* Right margin */
  { left: '95%', top: '12%', size: 26, tone: 'sunshine', shape: 0, spin: 33, delay: 0.9, drift: 14 },
  { left: '91%', top: '33%', size: 16, tone: 'mango', shape: 2, spin: -11, delay: 0.5, drift: 11 },
  { left: '96%', top: '56%', size: 28, tone: 'coral', shape: 0, spin: -21, delay: 1.2, drift: 10 },
  { left: '90%', top: '78%', size: 19, tone: 'ocean', shape: 1, spin: -34, delay: 2.0, drift: 12 },
  /* Top and bottom edges, kept well clear of the centre column */
  { left: '22%', top: '3%', size: 18, tone: 'ocean', shape: 1, spin: -29, delay: 2.5, drift: 10 },
  { left: '74%', top: '4%', size: 14, tone: 'coral', shape: 2, spin: 12, delay: 4.3, drift: 12 },
  { left: '26%', top: '93%', size: 20, tone: 'sunshine', shape: 1, spin: 38, delay: 3.7, drift: 15 },
  { left: '71%', top: '94%', size: 22, tone: 'mango', shape: 0, spin: 27, delay: 3.0, drift: 9 },
];

/* Punched dots, as in the reference — also kept to the margins. */
const DOTS = [
  { left: '8%', top: '20%', size: 7, tone: 'coral', delay: 1.1, drift: 10 },
  { left: '3%', top: '46%', size: 6, tone: 'lagoon', delay: 2.8, drift: 12 },
  { left: '9%', top: '70%', size: 5, tone: 'sunshine', delay: 0.6, drift: 9 },
  { left: '93%', top: '22%', size: 7, tone: 'ocean', delay: 3.9, drift: 11 },
  { left: '88%', top: '45%', size: 5, tone: 'mango', delay: 1.5, drift: 13 },
  { left: '94%', top: '68%', size: 6, tone: 'coral', delay: 4.6, drift: 10 },
  { left: '40%', top: '2.5%', size: 5, tone: 'lagoon', delay: 2.2, drift: 12 },
  { left: '57%', top: '96%', size: 6, tone: 'sunshine', delay: 3.4, drift: 11 },
];

function PaperStar({ shape, color }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {/* The stroke matches the fill and simply rounds the points off — a
          paper cut-out's corners never come to a needle. */}
      <path
        d={SHAPES[shape]}
        fill={color}
        stroke={color}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      {/* A soft wash across the piece, so it reads as painted paper rather
          than flat vector. */}
      <path d={SHAPES[shape]} fill="url(#paperShade)" opacity="0.3" />
    </svg>
  );
}

export default function StarField({ enabled }) {
  if (!enabled) return null;

  return (
    <div className="starfield" aria-hidden="true">
      {/* One gradient, referenced by every star. */}
      <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
        <defs>
          <linearGradient id="paperShade" x1="0" y1="0" x2="0.35" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
            <stop offset="55%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.45" />
          </linearGradient>
        </defs>
      </svg>

      {STARS.map((star, i) => (
        <span
          className="star"
          key={`s${i}`}
          style={{
            left: star.left,
            top: star.top,
            '--star-size': `${star.size}px`,
            '--star-spin': `${star.spin}deg`,
            '--star-delay': `${star.delay}s`,
            '--star-drift': `${star.drift}s`,
          }}
        >
          <PaperStar shape={star.shape} color={`var(--${star.tone})`} />
        </span>
      ))}

      {DOTS.map((dot, i) => (
        <span
          className="star star-dot"
          key={`d${i}`}
          style={{
            left: dot.left,
            top: dot.top,
            '--star-size': `${dot.size}px`,
            '--star-spin': '0deg',
            '--star-delay': `${dot.delay}s`,
            '--star-drift': `${dot.drift}s`,
            background: `var(--${dot.tone})`,
          }}
        />
      ))}
    </div>
  );
}
