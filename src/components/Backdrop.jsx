import { useEffect, useRef } from 'react';

/**
 * The painted background, built from Milo's layout sketch.
 *
 * Three materials, in the sketch's own proportions:
 *   - azure  large organic masses, the biggest shapes on the page
 *   - amber  long thin crescents cutting across them
 *   - red    short sparse strokes, used as punctuation only
 *
 * Two things about how it's positioned:
 *
 * 1. The layer is FIXED. Sized to the document it re-stretched every time a
 *    section opened and the whole painting visibly shifted. Fixed, it is
 *    completely independent of layout.
 *
 * 2. The parallax is driven by scroll POSITION, never by document height —
 *    which is what keeps (1) true. Opening an accordion changes the page
 *    height but not the scroll offset, so the art doesn't budge.
 *
 * The inner canvas is taller than the viewport by PARALLAX_RANGE so there's
 * always art to reveal as it drifts, and the offset is clamped to that range
 * so it can never run past the bottom edge.
 */

const PARALLAX_RANGE = 900; // px of extra canvas, and the travel limit
const PARALLAX_RATE = 0.09; // how fast it drifts relative to the page

export default function Backdrop() {
  const innerRef = useRef(null);

  useEffect(() => {
    const inner = innerRef.current;
    if (!inner) return undefined;

    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    let frame = null;

    const write = () => {
      frame = null;
      // Clamped, so the canvas never runs out from under itself.
      const offset = Math.min(window.scrollY * PARALLAX_RATE, PARALLAX_RANGE);
      inner.style.transform = `translate3d(0, ${-offset.toFixed(1)}px, 0)`;
    };

    const onScroll = () => {
      // One write per frame at most; the listener itself does nothing.
      if (frame === null) frame = requestAnimationFrame(write);
    };

    write();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="backdrop" aria-hidden="true">
      <div className="backdrop-inner" ref={innerRef}>
        <svg viewBox="0 0 1000 2600" preserveAspectRatio="none" role="presentation">
          <g className="bd-blue">
          {/* ── Azure: the big masses. One enters from the right behind the
                 masthead and sweeps left; the second fills the lower left and
                 runs off the bottom, as in the sketch. ── */}
          <path
            fill="var(--bg-blue)"
            d="M1000,150 C880,250 760,300 640,380 C540,446 470,520 360,548
               C280,568 190,560 120,534 L120,760 C230,800 350,790 470,752
               C620,704 760,660 1000,668 Z"
          />
          <path
            fill="var(--bg-blue)"
            d="M0,760 C140,700 300,706 430,760 C560,814 660,880 810,888
               C890,892 950,880 1000,860 L1000,1240 C900,1270 790,1248 660,1210
               C500,1164 340,1150 190,1186 C120,1202 56,1228 0,1258 Z"
          />
          <path
            fill="var(--bg-blue)"
            d="M0,1420 C180,1356 400,1388 580,1472 C740,1546 850,1620 1000,1636
               L1000,2240 C860,2268 740,2210 600,2156 C430,2090 240,2082 0,2130 Z"
          />
          <path
            fill="var(--bg-blue)"
            d="M0,2330 C220,2280 450,2320 650,2410 C790,2472 900,2520 1000,2528
               L1000,2600 L0,2600 Z"
          />

          </g>

          <g className="bd-warm">
          {/* ── Amber: long thin crescents. Each is a closed stroke that meets
                 at both ends, so it tapers to a point like a brush mark. ── */}
          <path
            fill="var(--bg-gold)"
            d="M520,120 C680,170 790,290 846,440 C868,498 880,552 884,600
               C862,540 836,468 792,404 C702,274 596,186 470,146 Z"
          />
          <path
            fill="var(--bg-gold)"
            d="M96,470 C180,560 226,676 240,800 C246,854 246,902 240,944
               C222,880 206,800 176,724 C136,622 78,540 10,492 Z"
          />
          <path
            fill="var(--bg-gold)"
            d="M560,900 C690,1030 754,1210 764,1400 C770,1520 752,1626 718,1712
               C726,1600 720,1472 690,1346 C648,1168 574,1028 470,936 Z"
          />
          <path
            fill="var(--bg-gold)"
            d="M150,1780 C236,1892 280,2038 288,2190 C292,2282 282,2360 262,2420
               C262,2330 250,2220 220,2114 C184,1988 122,1884 46,1816 Z"
          />

          {/* ── Red: short sparse strokes. These are punctuation, not fields. ── */}
          <path fill="var(--bg-red)" d="M44,160 C62,250 68,344 60,436 C40,352 30,254 36,166 Z" />
          <path
            fill="var(--bg-red)"
            d="M690,280 C654,386 612,486 566,566 C598,452 638,344 682,256 Z"
          />
          <path fill="var(--bg-red)" d="M30,900 C50,1000 56,1110 46,1212 C26,1110 16,998 22,906 Z" />
          <path fill="var(--bg-red)" d="M500,1140 L556,1132 L548,1186 L492,1192 Z" />
          <path
            fill="var(--bg-red)"
            d="M940,1560 C910,1656 866,1746 812,1818 C848,1716 892,1626 932,1540 Z"
          />
          <path fill="var(--bg-red)" d="M64,2160 C86,2256 92,2360 84,2456 C62,2360 52,2256 56,2166 Z" />
          <path
            fill="var(--bg-red)"
            d="M120,2470 C260,2492 400,2534 520,2588 C390,2556 250,2520 110,2504 Z"
          />
          </g>
        </svg>
      </div>
    </div>
  );
}
