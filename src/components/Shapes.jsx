import { useEffect, useRef } from 'react';
import { ArrowRight } from './Icons.jsx';
import { ScrollReveal, Parallax } from '../services/ScrollEffects.js';
import { StickyDrag } from '../services/StickyDrag.js';

/**
 * CloudPanel — a large soft shape you can write on.
 *
 * Used for explaining a piece of work, a product, or a section. The shape
 * comes from a lopsided border-radius rather than a fixed SVG path, so it
 * stretches to fit however much text goes in and never needs redrawing.
 *
 * @param tone  'cream' (default) or 'sky' for the teal-filled variant
 * @param soft  flatter radius, better for longer paragraphs that a strong
 *              blob curve would crowd
 */
export function CloudPanel({ tone = 'cream', soft = false, children, className = '', ...rest }) {
  const classes = [
    'cloud',
    soft ? 'cloud-soft' : '',
    tone === 'sky' ? 'cloud-sky' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} {...rest}>
      {children}
    </div>
  );
}

/**
 * Split — a section where half the width is an accent colour with white text
 * and the other half is cream with brown text.
 *
 * @param tone     'ocean' (default), 'coral' or 'mango' for the colour half
 * @param reverse  puts the colour on the right instead of the left, so
 *                 consecutive splits alternate down the page
 * @param fill     content for the colour half
 * @param plain    content for the cream half
 *
 * Below 860px the two halves stack with the colour one on top, so the section
 * still opens with the accent rather than a wall of cream.
 */
export function Split({ tone = 'ocean', reverse = false, fill, plain }) {
  return (
    <section className={`split${reverse ? ' is-reverse' : ''}`}>
      <div className={`split-fill tone-${tone}`}>
        <div className="split-inner" data-reveal>
          {fill}
        </div>
      </div>
      <div className="split-plain">
        <div className="split-inner" data-reveal data-delay="1">
          {plain}
        </div>
      </div>
    </section>
  );
}

/**
 * Blobs — the decorative shapes drifting behind content.
 *
 * Purely ornamental and `pointer-events: none`, so they can never sit between
 * a visitor and something clickable. Positions are passed in because they're
 * composed per section rather than being random.
 */
export function Blob({ variant = 'ocean', parallax = 0.2, style }) {
  return (
    <span
      className={`blob blob-${variant}`}
      style={style}
      data-parallax={parallax}
      aria-hidden="true"
    />
  );
}

/**
 * StickyNotes — "What are YOU most interested in?"
 *
 * Cream-yellow notes with blue writing, each tilted slightly. Hovering one
 * straightens it, lifts it, brings it in front of its neighbours, and reveals
 * its blurb. On touch there's no hover, so the blurbs show by default.
 *
 * Each note's destination comes from the data file, so the questions and where
 * they lead can be edited without touching this component.
 */
/* Fixed scatter rather than Math.random, so the board looks the same on every
   visit and on every render. */
const NOTE_SCATTER = [
  { r: -4.5, x: 6, y: 0 },
  { r: 3, x: -10, y: 14 },
  { r: -2, x: 4, y: -6 },
  { r: 5, x: -6, y: 10 },
  { r: -3.5, x: 10, y: 2 },
];

export function StickyNotes({ notes, onNavigate }) {
  const fieldRef = useRef(null);

  useEffect(() => {
    if (!fieldRef.current) return undefined;
    const drag = new StickyDrag(fieldRef.current).attach();
    return () => drag.detach();
  }, [notes]);

  if (!notes?.length) return null;

  return (
    <div className="sticky-field" ref={fieldRef}>
      {notes.map((note, i) => (
        <button
          type="button"
          key={note.title}
          className="sticky"
          /* Scattered tilt and a small starting offset, so the wall looks
             pinned up over time rather than machine-set. The offsets are fed
             in as --dx/--dy AND as data attributes, so StickyDrag picks the
             note up from where it actually sits. */
          style={{
            '--tilt': `${NOTE_SCATTER[i % NOTE_SCATTER.length].r}deg`,
            '--dx': `${NOTE_SCATTER[i % NOTE_SCATTER.length].x}px`,
            '--dy': `${NOTE_SCATTER[i % NOTE_SCATTER.length].y}px`,
            zIndex: 1 + (i % 3),
          }}
          data-dx={NOTE_SCATTER[i % NOTE_SCATTER.length].x}
          data-dy={NOTE_SCATTER[i % NOTE_SCATTER.length].y}
          onClick={() => onNavigate(note.go)}
          data-reveal
          data-delay={String(Math.min(i, 4))}
        >
          {/* Milo's exact wording, centred, in handwriting. */}
          <span className="sticky-title">{note.title}</span>
          <span className="sticky-blurb">
            <span>{note.blurb}</span>
          </span>
          <span className="sticky-go" aria-hidden="true">
            <ArrowRight size={16} />
          </span>
        </button>
      ))}
    </div>
  );
}

/**
 * FolderTabs — sideways filed folders for choosing a section.
 *
 * The filed-folder look from the reference, but kept as a plain set of three
 * buttons: nobody is forced to browse this way, and every section is still one
 * click from the nav at the top of every page.
 */
export function FolderTabs({ lanes, onNavigate }) {
  return (
    <div className="folder-row">
      {lanes.map((lane, i) => {
        const images = lane.previewImages;
        // Always render three sheets. Real images fill them when they exist;
        // otherwise they're blank paper, so the folder still reads as a folder.
        const sheets = [0, 1, 2].map((n) => images[n] ?? null);

        return (
          <button
            type="button"
            key={lane.key}
            className="folder"
            onClick={() => onNavigate(lane.key)}
            data-reveal
            data-delay={String(i + 1)}
          >
            <span className="folder-tab">{String(i + 1).padStart(2, '0')}</span>
            <span className="folder-back" />

            <span className="folder-papers">
              {sheets.map((image, n) => (
                <span
                  key={n}
                  className={`folder-paper${image ? '' : ' is-blank'}`}
                  /* Each sheet sits a little lower and at its own angle, so
                     the stack looks handled rather than machine-stacked. */
                  style={{
                    '--sheet-tilt': `${(n - 1) * 1.6}deg`,
                    '--sheet-y': `${n * 7}px`,
                  }}
                >
                  {image && <img src={image.src} alt="" loading="lazy" decoding="async" />}
                </span>
              ))}
            </span>

            <span className="folder-front">
              <span className="folder-name">{lane.label}</span>
              <span className="folder-meta">
                {lane.count} {lane.count === 1 ? 'piece' : 'pieces'}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * ScrollEffects — mounts the reveal observer and the parallax layers.
 *
 * Re-runs whenever `view` changes, because navigating swaps the whole page and
 * the new nodes need observing and re-measuring.
 */
export function ScrollEffects({ view }) {
  const revealRef = useRef(null);
  const parallaxRef = useRef(null);

  useEffect(() => {
    const reveal = new ScrollReveal().attach();
    const parallax = new Parallax().attach();
    revealRef.current = reveal;
    parallaxRef.current = parallax;

    return () => {
      reveal.detach();
      parallax.detach();
    };
  }, [view]);

  return null;
}
