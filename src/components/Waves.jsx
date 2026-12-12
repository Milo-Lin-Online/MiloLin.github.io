/**
 * Painted water strokes, used as dividers between sections.
 *
 * These are brush strokes, not squiggly lines. Each stroke is a closed path
 * whose top and bottom edges MEET at both ends — that's what makes it taper to
 * a point, the way a loaded brush does as it leaves the paper — and swell in
 * the middle where the bristles press hardest. Droplets thrown off the edge
 * finish the gesture.
 *
 * Three variants with genuinely different paths, so a page with several of
 * these doesn't look like one shape stamped over and over.
 *
 * @param variant 1, 2 or 3 — different gestures
 * @param flip    mirrors vertically
 * @param tone    'blue' | 'warm' | 'fire'
 */

const GESTURES = {
  1: {
    // Rises from a point on the left, swells through the middle, tapers right.
    back:
      'M0,74 C190,30 420,40 620,64 C830,89 1040,124 1240,104 C1340,94 1400,78 1440,66 ' +
      'C1396,96 1332,118 1240,128 C1036,150 826,112 620,88 C418,64 192,56 0,74 Z',
    mid:
      'M30,86 C230,54 440,62 640,84 C840,106 1030,136 1230,120 C1320,112 1380,98 1430,88 ' +
      'C1384,110 1318,128 1230,138 C1026,158 836,126 640,102 C442,78 232,70 30,86 Z',
    front:
      'M90,98 C280,74 470,82 660,100 C850,118 1020,142 1200,130 C1280,124 1340,114 1390,106 ' +
      'C1344,122 1286,134 1200,142 C1016,156 846,134 660,114 C474,94 284,88 90,98 Z',
    drops: [
      { cx: 250, cy: 40, rx: 27, ry: 10, layer: 1, o: 0.9 },
      { cx: 905, cy: 48, rx: 17, ry: 7, layer: 0, o: 1 },
      { cx: 1205, cy: 30, rx: 10, ry: 5, layer: 1, o: 0.85 },
      { cx: 520, cy: 144, rx: 19, ry: 7, layer: 0, o: 0.9 },
      { cx: 1050, cy: 152, rx: 11, ry: 5, layer: 1, o: 0.7 },
      { cx: 690, cy: 26, rx: 6, ry: 6, layer: 2, o: 0.8 },
    ],
  },
  2: {
    // Breaks the other way: heavy on the left, trailing off to the right.
    back:
      'M0,58 C140,92 300,118 520,112 C760,105 980,62 1200,52 C1320,46 1390,50 1440,58 ' +
      'C1388,76 1318,82 1200,80 C976,76 764,132 520,138 C296,144 134,96 0,58 Z',
    mid:
      'M20,74 C170,104 330,126 540,120 C770,113 970,78 1180,68 C1294,63 1362,66 1412,72 ' +
      'C1360,88 1296,94 1180,92 C960,88 774,138 540,144 C322,150 170,110 20,74 Z',
    front:
      'M70,92 C210,116 360,132 560,127 C780,121 960,94 1150,86 C1252,82 1312,84 1360,88 ' +
      'C1310,100 1254,104 1150,103 C952,100 782,142 560,147 C356,152 212,124 70,92 Z',
    drops: [
      { cx: 1290, cy: 32, rx: 22, ry: 9, layer: 1, o: 0.9 },
      { cx: 400, cy: 26, rx: 13, ry: 6, layer: 0, o: 0.95 },
      { cx: 760, cy: 36, rx: 8, ry: 4, layer: 1, o: 0.8 },
      { cx: 980, cy: 152, rx: 20, ry: 8, layer: 0, o: 0.85 },
      { cx: 300, cy: 154, rx: 10, ry: 4, layer: 1, o: 0.7 },
      { cx: 1130, cy: 20, rx: 6, ry: 6, layer: 2, o: 0.8 },
    ],
  },
  3: {
    // A long shallow sweep with a late swell.
    back:
      'M0,96 C220,78 440,66 680,70 C900,74 1100,104 1290,86 C1366,79 1410,68 1440,58 ' +
      'C1404,92 1360,112 1290,120 C1094,142 894,104 680,98 C442,92 222,106 0,96 Z',
    mid:
      'M40,106 C250,92 460,82 690,86 C900,90 1086,116 1268,100 C1338,94 1382,84 1416,74 ' +
      'C1382,102 1340,118 1268,126 C1080,142 896,116 690,110 C464,104 254,114 40,106 Z',
    front:
      'M110,116 C300,106 490,98 700,102 C898,106 1066,126 1234,112 C1296,107 1334,100 1364,92 ' +
      'C1332,112 1296,124 1234,130 C1062,144 898,126 700,122 C494,118 304,122 110,116 Z',
    drops: [
      { cx: 170, cy: 62, rx: 24, ry: 9, layer: 1, o: 0.88 },
      { cx: 1340, cy: 36, rx: 15, ry: 7, layer: 0, o: 1 },
      { cx: 560, cy: 46, rx: 9, ry: 4, layer: 1, o: 0.8 },
      { cx: 860, cy: 146, rx: 18, ry: 7, layer: 0, o: 0.9 },
      { cx: 420, cy: 152, rx: 9, ry: 4, layer: 1, o: 0.65 },
      { cx: 1010, cy: 30, rx: 7, ry: 7, layer: 2, o: 0.75 },
    ],
  },
};

const PALETTES = {
  blue: ['var(--shallow)', 'var(--lagoon)', 'var(--ocean)'],
  warm: ['var(--sunshine)', 'var(--apricot)', 'var(--mango)'],
  fire: ['var(--apricot)', 'var(--mango)', 'var(--coral)'],
};

export default function Wave({ variant = 1, flip = false, tone = 'blue', className = '' }) {
  const gesture = GESTURES[variant] ?? GESTURES[1];
  const palette = PALETTES[tone] ?? PALETTES.blue;

  return (
    <div className={`wave${flip ? ' is-flipped' : ''} ${className}`.trim()} aria-hidden="true">
      <svg viewBox="0 0 1440 170" preserveAspectRatio="none" role="presentation">
        {/* Palest and widest underneath, darkest and narrowest on top — the way
            overlapping washes of paint build up. */}
        <path fill={palette[0]} d={gesture.back} />
        <path fill={palette[1]} d={gesture.mid} />
        <path fill={palette[2]} d={gesture.front} />
        {gesture.drops.map((drop, i) => (
          <ellipse
            key={i}
            cx={drop.cx}
            cy={drop.cy}
            rx={drop.rx}
            ry={drop.ry}
            fill={palette[drop.layer]}
            opacity={drop.o}
          />
        ))}
      </svg>
    </div>
  );
}

/**
 * SideLock — a large colour shape anchored to the left or right edge of the
 * page and running off it. These are the lockups that stop long stretches of
 * cream from reading as empty: big teal, orange and red forms in the margin
 * rather than small dots in the middle.
 */
export function SideLock({ side = 'left', tone = 'ocean', top = '0', height = '58vh', parallax = 0.18 }) {
  return (
    <span
      className={`side-lock side-${side} lock-${tone}`}
      style={{ top, height }}
      data-parallax={parallax}
      aria-hidden="true"
    />
  );
}
