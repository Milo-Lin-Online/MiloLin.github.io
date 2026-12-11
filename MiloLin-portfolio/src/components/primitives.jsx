import { memo, useState } from 'react';

/**
 * Rich — renders **double-asterisk** spans as highlighted stats.
 * Lets the data file mark up numbers without pulling in a markdown parser.
 */
export const Rich = memo(function Rich({ text }) {
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith('**') && part.endsWith('**') ? (
          <strong className="stat" key={i}>
            {part.slice(2, -2)}
          </strong>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
});

/** A list of bullets, each able to contain **stats**. */
export const Bullets = memo(function Bullets({ items }) {
  if (!items?.length) return null;
  return (
    <ul className="bullets">
      {items.map((item, i) => (
        <li key={i}>
          {/* The <li> is a grid container, so all inline content has to sit in
              one child — otherwise each <strong> becomes its own grid cell. */}
          <span>
            <Rich text={item} />
          </span>
        </li>
      ))}
    </ul>
  );
});

/**
 * Avatar — the circular company mark next to each accordion row.
 * Uses a real logo when `logo` is set in the data file, otherwise falls back to
 * a monogram on the company's brand colour. No third-party logo requests.
 */
export const Avatar = memo(function Avatar({ experience, size = 38 }) {
  const [logoFailed, setLogoFailed] = useState(false);
  const showLogo = experience.logo && !logoFailed;

  return (
    <div className="avatar" style={{ width: size, height: size }} aria-hidden="true">
      {showLogo ? (
        <img
          src={experience.logo}
          alt=""
          loading="lazy"
          decoding="async"
          /* Missing file falls back to initials instead of a broken image. */
          onError={() => setLogoFailed(true)}
        />
      ) : (
        experience.initials
      )}
    </div>
  );
});

export const Tag = memo(function Tag({ children }) {
  return <span className="tag">{children}</span>;
});

export function TagRow({ items }) {
  if (!items?.length) return null;
  return (
    <div className="tag-row">
      {items.map((item) => (
        <Tag key={item}>{item}</Tag>
      ))}
    </div>
  );
}

/**
 * A fish, drawn at whatever colour is passed in. Used for the decorative fish
 * on the bulletin board and beside each skill category heading, so the two
 * always agree on the silhouette.
 */
export function FishShape({ color, className = 'fish-shape', flip = false, still = false }) {
  const classes = [className, flip ? 'is-flipped' : '', still ? 'is-still' : '']
    .filter(Boolean)
    .join(' ');

  return (
    <svg className={classes} viewBox="0 0 54 30" fill="none" aria-hidden="true">
      <path
        className="fish-shape-tail"
        d="M37,15 C41,10 46,6 51,4 C52,3.6 53,4.5 52.6,5.6 C50.8,10.8 50.8,19.2 52.6,24.4 C53,25.5 52,26.4 51,26 C46,24 41,20 37,15 Z"
        fill={color}
        opacity="0.82"
      />
      <path
        d="M39,15 C39,21.6 30.4,26.4 20.6,26.4 C10.8,26.4 1.6,21.6 1.6,15 C1.6,8.4 10.8,3.6 20.6,3.6 C30.4,3.6 39,8.4 39,15 Z"
        fill={color}
      />
      <circle cx="11" cy="12.4" r="2.4" fill="var(--cream)" />
      <circle cx="11" cy="12.4" r="1.1" fill="var(--driftwood)" />
    </svg>
  );
}

/** The fish, used by the cursor layer. Drawn once, animated entirely in CSS. */
export function FishGlyph() {
  // Geometry is drawn for a 38x24 viewBox. If you change the viewBox, the
  // transform-origin values for .fish-tail / .fish-fin in index.css have to
  // move with it, or the tail will pivot around the wrong point.
  return (
    <svg className="fish-body" viewBox="0 0 38 24" fill="none" aria-hidden="true">
      <path
        className="fish-tail"
        d="M26 12c2.7-3.1 6-5.6 9.4-6.8.8-.3 1.5.5 1.3 1.3-1.3 3.6-1.3 7.2 0 10.8.3.8-.5 1.6-1.3 1.3C32 17.4 28.7 14.9 26 12Z"
        fill="var(--ocean)"
        opacity="0.85"
      />
      <path
        d="M27.5 12c0 5-6 8.7-12.8 8.7C7.9 20.7 1.4 17 1.4 12S7.9 3.3 14.7 3.3C21.5 3.3 27.5 7 27.5 12Z"
        fill="var(--ocean)"
      />
      <path
        className="fish-fin"
        d="M15.8 19.5c1.4 1.6 3.2 2.7 5 3.1.6.2 1.1-.5.8-1a11 11 0 0 1-1.2-3.8Z"
        fill="var(--ocean)"
        opacity="0.7"
      />
      {/* Palette variables were renamed again in v2.0.0 (ocean / cream). */}
      <circle cx="8.5" cy="10.1" r="1.8" fill="var(--cream)" />
    </svg>
  );
}

