import { Youtube, Linkedin, Mail, Linktree, FileText, Play, ArrowUp } from '../components/Icons.jsx';
import ExperienceAccordion from '../components/ExperienceAccordion.jsx';
import ReelPlayer, { hasReel } from '../components/ReelPlayer.jsx';
import { Blob, Split } from '../components/Shapes.jsx';
import BulletinBoard from '../components/BulletinBoard.jsx';
import SkillList, { flattenSkills } from '../components/SkillList.jsx';
import Backdrop from '../components/Backdrop.jsx';
import { CaseStudyIndex } from './CaseStudyPage.jsx';
import { caseStudies } from '../content/loadCaseStudies.js';
import { SideLock } from '../components/Waves.jsx';
import { TagRow, FishShape } from '../components/primitives.jsx';

const CONTACT_ICONS = { mail: Mail, linkedin: Linkedin, youtube: Youtube, linktree: Linktree, file: FileText, play: Play };

/** The wire the board hangs from, knotted at the top centre. */
function Hanger() {
  return (
    <svg className="hanger" viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true">
      <path d="M40 58 L498 16 L960 58" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinejoin="round" />
      <circle cx="500" cy="13" r="7" fill="currentColor" />
    </svg>
  );
}

/* Fish drifting in the space around the name. Fixed positions and angles —
   they don't move, they just face different ways. */
const MASTHEAD_FISH = [
  { at: { top: '4%', left: '2%' }, tone: 'ocean', flip: false, r: -8 },
  { at: { top: '12%', right: '7%' }, tone: 'coral', flip: true, r: 6 },
  { at: { bottom: '26%', left: '8%' }, tone: 'mango', flip: true, r: -4 },
  { at: { bottom: '2%', right: '28%' }, tone: 'lagoon', flip: false, r: 10 },
  { at: { bottom: '6%', right: '2%' }, tone: 'sunshine', flip: true, r: -12 },
  { at: { top: '40%', left: '-2%' }, tone: 'shallow', flip: false, r: 4 },
];
import { content } from '../content/loadContent.js';

/**
 * Home page.
 *
 * Order: masthead → "what are YOU interested in?" (the bulletin board) →
 * experience + skills → the two demo reels → connect → back to top.
 *
 * The sticky-note question sits high on purpose: it's the fastest route for a
 * visitor who already knows what they came for, and everything below it is
 * there for anyone who'd rather scroll.
 */
export default function HomePage({ portfolio, onNavigate }) {
  const { profile } = portfolio;

  const homeReel = {
    file: content.home.reel,
    link: content.home.reelLink,
    fallback: profile.reelUrl,
  };

  // The cabinets are the single source; the board's fish read the flattened
  // version so a folder and its fish always agree on colour.
  const { skills, colors } = flattenSkills(profile.skills);


  return (
    <main id="main" className="page">
      <Backdrop />
      {/* ── Masthead ─────────────────────────────────────────────────────── */}
      <header className="masthead wrap">
        <Blob variant="ocean" parallax={0.16} style={{ width: '52vw', top: '-16vw', left: '-24vw' }} />
        <Blob variant="sun" parallax={0.3} style={{ width: '42vw', top: '20vw', right: '-22vw' }} />

        {/* The portrait sits over the start of the name, so the M is partly
            hidden behind it. The stack's left padding is smaller than the
            portrait's width — that difference is the overlap. */}
        <div className="masthead-stack">
          {/* One graphic: the drawn name with the photo set between the words.
              The real heading is still here for search engines and screen
              readers — it's just not what's painted on screen. */}
          <h1 className="visually-hidden">Milo Lin</h1>

          <img
            className="wordmark"
            src={profile.wordmark}
            srcSet={`${profile.wordmark} 1400w, ${profile.wordmark2x} 2400w`}
            sizes="(max-width: 860px) 92vw, min(1100px, 82vw)"
            alt="Milo Lin"
            width="2146"
            height="735"
            fetchPriority="high"
            data-reveal
          />

          <p className="t-med masthead-role" data-reveal data-delay="1">
            {profile.tagline}
          </p>

          {MASTHEAD_FISH.map((fish, i) => (
            <span
              className="drift-fish"
              key={i}
              style={{ ...fish.at, '--tilt': `${fish.r}deg` }}
              aria-hidden="true"
            >
              <FishShape color={`var(--${fish.tone})`} flip={fish.flip} still />
            </span>
          ))}
        </div>
      </header>

      {/* ── The board, hanging from its wire ─────────────────────────────── */}
      <section className="section">
        <div className="wrap section-head" style={{ textAlign: 'center' }} data-reveal>
          <p className="label">Start anywhere</p>
          <h2 className="t-med" style={{ marginTop: 'var(--s2)' }}>
            What are <em>YOU</em> most interested in?
          </h2>
        </div>

        <Hanger />

        <div className="board-wide" style={{ position: 'relative' }}>
          <span className="board-callout">Click me</span>
          <svg className="board-arrow" viewBox="0 0 90 70" fill="none" aria-hidden="true">
            <path d="M8 6 C 2 38, 26 60, 62 56" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            <path d="M48 44 l16 13 -19 8" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>

          <BulletinBoard
            notes={profile.stickyNotes}
            skills={skills}
            skillColors={colors}
            contacts={profile.contacts}
            scrap={profile.boardScrap}
            images={portfolio.allImages}
            featureCaption={profile.featureCaption}
            onNavigate={onNavigate}
          />
        </div>

      </section>

      {/* ── Experience and Skills, side by side ──────────────────────────── */}
      <section className="section wrap" id="experience">
        <div className="work-split">
          <div>
            <div className="section-head" data-reveal>
              <p className="label">Experience</p>
              <h2 className="t-med">Most recent first</h2>
            </div>
            <ExperienceAccordion groups={portfolio.groups} onLaneSelect={onNavigate} limit={6} />
          </div>

          <div className="work-split-rule">
            <header className="skills-head" data-reveal>
              <p className="label">My toolkit!</p>
              <h2 className="t-big">SKILLS</h2>
            </header>
            <SkillList skills={profile.skills} />
          </div>
        </div>
      </section>

      <CaseStudyIndex studies={caseStudies} onOpen={(id) => onNavigate(`case:${id}`)} />

      {/* ── The two demo reels ───────────────────────────────────────────── */}

      <section className="section wrap">
        <div className="section-head" data-reveal>
          <p className="label">Demo Reels</p>
        </div>

        <div className="reel-pair">
          {(profile.reels ?? []).map((reel, i) => (
            /* The id is what the contact tabs scroll to. */
            <div className="reel-slot" id={reel.id} key={reel.id} data-reveal data-delay={String(i + 1)}>
              <h3 className="t-med reel-slot-title">{reel.label}</h3>
              {hasReel({ fallback: reel.url }) ? (
                <ReelPlayer fallback={reel.url} label={`Play ${reel.label}`} />
              ) : (
                <p className="t-reg muted reel-slot-empty">
                  Add a link in <code>portfolio.data.js</code> under <code>reels</code>, or drop a
                  REEL.mp4 into the matching content folder.
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ── Connect ──────────────────────────────────────────────────────── */}
      <Split tone="coral" fill={
        <>
          <p className="label">Connect</p>
          <h2 className="t-big">Say hello</h2>
        </>
      } plain={
        <>
          <h2 className="t-med">{profile.connectLine}</h2>
          <div className="connect-row">
            <a className="connect-btn" href={profile.youtube} target="_blank" rel="noreferrer noopener" aria-label="YouTube" data-tip="My YouTube channel">
              <Youtube size={22} />
            </a>
            <a className="connect-btn" href={profile.linkedin} target="_blank" rel="noreferrer noopener" aria-label="LinkedIn" data-tip="My LinkedIn profile">
              <Linkedin size={22} />
            </a>
            <a className="connect-btn" href={profile.linktree} target="_blank" rel="noreferrer noopener" aria-label="Linktree" data-tip="Everything else, on my Linktree">
              <Linktree size={22} />
            </a>
            <a className="connect-btn" href={`mailto:${profile.email}`} aria-label="Email" data-tip="Start an email to me">
              <Mail size={22} />
            </a>
          </div>
        </>
      } />

      {/* ── Back to the top ──────────────────────────────────────────────── */}
      <div className="wrap to-top-wrap">
        <button
          type="button"
          className="to-top"
          data-tip="Back to the top of the page"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <ArrowUp size={18} />
          Back to top
        </button>
      </div>

    </main>
  );
}
