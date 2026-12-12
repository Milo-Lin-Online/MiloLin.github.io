import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Mail, Linkedin, Youtube, Linktree, FileText, Play } from './Icons.jsx';

/* What each tear-off actually does, in plain words. */
const TAB_TIPS = {
  LinkedIn: 'Open my LinkedIn profile in a new tab',
  Resume: 'Jump down to my work experience',
  Email: 'Start an email to me',
  'CGI reel': 'Jump down to my CGI and games reel',
  'Motion reel': 'Jump down to my motion graphics reel',
};

const CONTACT_ICONS = { mail: Mail, linkedin: Linkedin, youtube: Youtube, linktree: Linktree, file: FileText, play: Play };
import { FishShape } from './primitives.jsx';
import { StickyDrag } from '../services/StickyDrag.js';

/**
 * The cork bulletin board under "what are YOU most interested in?".
 *
 * Four kinds of thing are pinned to it, all draggable, all remembered:
 *   - sticky notes on the left
 *   - a rotating feature piece in the middle, with a paper caption under it
 *   - a scrap of ruled paper on the right with the current roles
 *   - decorative fish scattered around the edges
 *
 * Positions persist in localStorage, so wherever you leave something is where
 * you'll find it next time.
 */

/* Hand-set scatter rather than Math.random, so the board looks identical on
   every render. Deliberately uneven — a real board is never aligned. Offsets
   feed both --dx/--dy and the data attributes, so StickyDrag picks each item
   up from where it actually sits. */
const NOTE_SCATTER = [
  { r: -5, x: 2, y: 4 },
  { r: 4.5, x: -14, y: 22 },
  { r: -2.5, x: 10, y: -8 },
  { r: 4, x: -2, y: 18 },
  { r: -5, x: 14, y: 30 },
];

/* Fish live in a clear band along the top and bottom of the board, placed with
   pixel offsets from those edges rather than percentages. Percentages were
   measured against the board's full height, so on a tall board "top: 2%" fell
   well inside the content area and the labels landed on the notes.
   Uneven x positions and y offsets keep it looking scattered, not ruled. */
const FISH_SPOTS = [
  { top: '12px', left: '6%', r: -12 },
  { top: '10px', left: '46%', r: 9 },
  { top: '14px', left: '84%', r: -16 },
  { bottom: '12px', left: '20%', r: 13 },
  { bottom: '14px', left: '70%', r: -9 },
];

/**
 * One decorative fish. Hovering rotates to the next skill in its category and
 * shows the name; otherwise it's just a fish on the board.
 */
function SkillFish({ category, skills, color, dragId, spot }) {
  const [index, setIndex] = useState(0);
  const [swimming, setSwimming] = useState(false);

  const rotate = useCallback(() => {
    setIndex((current) => (current + 1) % skills.length);
  }, [skills.length]);

  return (
    <button
      type="button"
      className={`board-fish pinned${swimming ? ' is-swimming' : ''}`}
      style={{
        top: spot.top,
        bottom: spot.bottom,
        left: spot.left,
        '--tilt': `${spot.r}deg`,
        '--dx': '0px',
        '--dy': '0px',
      }}
      data-drag-id={dragId}
      data-dx="0"
      data-dy="0"
      onMouseEnter={rotate}
      onFocus={rotate}
      onClick={() => setSwimming(true)}
      onAnimationEnd={() => setSwimming(false)}
      title={`${category}: ${skills[index]}`}
      data-tip={`${category} — hover to flip through them, click to make it swim, drag to move it`}
    >
      <FishShape color={`var(--${color})`} />
      <span className="board-fish-label">{skills[index]}</span>
    </button>
  );
}

/**
 * The feature piece: one square image from anywhere in the portfolio, picked
 * fresh on every page load, with a paper caption pinned underneath.
 */
function FeaturePiece({ images, caption }) {
  // Chosen once per mount, so it changes on refresh but not on re-render.
  const [pick] = useState(() => {
    if (!images?.length) return null;
    return images[Math.floor(Math.random() * images.length)];
  });

  return (
    <div
      className="feature pinned"
      style={{ '--tilt': '-2deg', '--dx': '0px', '--dy': '0px' }}
      data-drag-id="feature"
      data-dx="0"
      data-dy="0"
      data-tip="A piece of my work, picked at random each time the page loads. Drag it anywhere on the board."
    >
      <span className="feature-pin" aria-hidden="true" />

      <div className="feature-frame">
        {pick ? (
          <img src={pick.src} alt={pick.alt || 'Featured work'} loading="lazy" decoding="async" />
        ) : (
          /* No images in content/ yet — the frame still reads as a frame. */
          <span className="feature-empty">Add work to content/ and it shows up here</span>
        )}
      </div>

      {/* A torn strip of white paper under the frame. */}
      <p className="feature-caption">{caption}</p>
    </div>
  );
}

/**
 * The TAKE ONE flyer: a notice with tear-off tabs along the bottom, the way
 * a flyer on a real board has. Each tab is one of the contact links.
 */
function TakeOne({ contacts }) {
  if (!contacts?.length) return null;

  return (
    /* Fixed to the bottom edge of the board — not draggable, unlike
       everything else pinned up there. */
    <div className="takeone" data-tip="Tear off whichever one you need">
      <span className="takeone-pin" aria-hidden="true" />
      <p className="takeone-head">take one</p>

      <div className="takeone-tabs">
        {contacts.map((contact) => {
          const Icon = CONTACT_ICONS[contact.icon] ?? Mail;
          return (
            <a
              className="takeone-tab"
              key={contact.label}
              href={contact.href}
              data-tip={TAB_TIPS[contact.label] ?? `Open ${contact.label}`}
              target={contact.href.startsWith('http') ? '_blank' : undefined}
              rel={contact.href.startsWith('http') ? 'noreferrer noopener' : undefined}
            >
              <Icon size={16} />
              <span>{contact.label}</span>
            </a>
          );
        })}
      </div>
    </div>
  );
}

/** A torn scrap of ruled paper, with the current roles written on it. */
function PaperScrap({ scrap }) {
  if (!scrap) return null;

  return (
    <div
      className="scrap pinned"
      style={{ '--tilt': '2.4deg', '--dx': '0px', '--dy': '0px' }}
      data-drag-id="scrap"
      data-dx="0"
      data-dy="0"
      data-tip="Where I'm working right now. Drag it anywhere on the board."
    >
      <span className="scrap-tape" aria-hidden="true" />
      <p className="scrap-head">{scrap.heading}</p>

      <ul className="scrap-list">
        {scrap.roles.map((role) => (
          <li key={role.org}>
            <span className="scrap-role">{role.role}</span>
            <span className="scrap-org">{role.org}</span>
            <span className="scrap-when">{role.when}</span>
          </li>
        ))}
      </ul>

      <p className="scrap-credits">{scrap.credits}</p>
    </div>
  );
}

export default function BulletinBoard({
  notes,
  skills,
  skillColors,
  fishOrder,
  contacts,
  scrap,
  images,
  featureCaption = 'made by milo lin',
  onNavigate,
}) {
  const boardRef = useRef(null);

  useEffect(() => {
    if (!boardRef.current) return undefined;
    const drag = new StickyDrag(boardRef.current, {
      selector: '.pinned',
      storageKey: 'milo-board-layout-v1',
    }).attach();

    /**
     * Prints the current arrangement as a snippet to paste into
     * portfolio.data.js, so a layout you like can become the default everyone
     * sees. Dragged positions otherwise live only in your own browser.
     */
    window.__MILO_LAYOUT__ = () => {
      const out = {};
      boardRef.current.querySelectorAll('[data-drag-id]').forEach((el) => {
        out[el.dataset.dragId] = [Number(el.dataset.dx || 0), Number(el.dataset.dy || 0)];
      });
      console.log(JSON.stringify(out, null, 2));
      return out;
    };

    return () => {
      drag.detach();
      delete window.__MILO_LAYOUT__;
    };
  }, [notes, skills]);

  /* Categories in the order the data file asks for, so which fish lands in
     which spot is editable without touching this component. Anything not
     named in fishOrder follows on after the ones that are. */
  const all = Object.entries(skills ?? {});
  const named = (fishOrder ?? []).filter((name) => name in (skills ?? {}));
  const rest = all.map(([name]) => name).filter((name) => !named.includes(name));
  const categories = [...named, ...rest].map((name) => [name, skills[name]]);

  return (
    <div className="board" ref={boardRef}>
      <div className="board-notes">
        {(notes ?? []).map((note, i) => {
          const scatter = NOTE_SCATTER[i % NOTE_SCATTER.length];
          return (
            <button
              type="button"
              key={note.title}
              className="sticky pinned"
              style={{
                '--tilt': `${scatter.r}deg`,
                '--dx': `${scatter.x}px`,
                '--dy': `${scatter.y}px`,
                zIndex: 1 + (i % 3),
              }}
              data-drag-id={`note-${i}`}
              data-dx={scatter.x}
              data-dy={scatter.y}
              /* The blurb shows beside the cursor instead of expanding the
                 note, so a note is always exactly the size it looks. */
              data-tip={`${note.blurb} — click to go there, or drag the note anywhere`}
              onClick={() => onNavigate(note.go)}
            >
              <span className="sticky-title">{note.title}</span>
              {/* Visible only on touch, where there's no hover to show a tip. */}
              <span className="sticky-blurb">{note.blurb}</span>
              <span className="sticky-go" aria-hidden="true">
                <ArrowRight size={16} />
              </span>
            </button>
          );
        })}
      </div>

      {/* Middle column: the polaroid, with the take-one flyer under it. */}
      <div className="board-feature">
        <FeaturePiece images={images} caption={featureCaption} />
      </div>

      <div className="board-paper">
        <PaperScrap scrap={scrap} />
      </div>

      {/* Pinned along the bottom of the board, under everything else. */}
      <div className="board-bottom">
        <TakeOne contacts={contacts} />
      </div>

      {/* Fish around the edges. The wrapper is display:contents on desktop so
          it creates no box and the fish position against the board itself; on
          mobile it becomes a real flex row at the bottom. */}
      <div className="board-shoal">
        {categories.map(([category, list], i) => (
          <SkillFish
            key={category}
            category={category}
            skills={list}
            color={skillColors?.[category] ?? 'ocean'}
            dragId={`fish-${i}`}
            spot={FISH_SPOTS[i % FISH_SPOTS.length]}
          />
        ))}
      </div>
    </div>
  );
}
