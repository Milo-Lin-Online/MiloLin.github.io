import { useCallback, useEffect, useMemo, useState } from 'react';
import { Portfolio } from './domain/Portfolio.js';
import { portfolioData } from './data/portfolio.data.js';
import { content } from './content/loadContent.js';
import { FishCursor } from './services/FishCursor.js';
import FishCursorLayer from './components/FishCursorLayer.jsx';
import SplashLayer from './components/SplashLayer.jsx';
import CursorTipLayer from './components/CursorTipLayer.jsx';
import Textures from './components/Textures.jsx';
import StarField from './components/StarField.jsx';
import { ScrollEffects } from './components/Shapes.jsx';
import { Nav, Footer } from './components/Chrome.jsx';
import HomePage from './pages/HomePage.jsx';
import LanePage from './pages/LanePage.jsx';
import CaseStudyPage from './pages/CaseStudyPage.jsx';
import { caseStudies } from './content/loadCaseStudies.js';
import { VERSION, VERSION_LABEL } from './version.js';

export default function App() {
  // Built once. Every component below reads objects, not raw data.
  const portfolio = useMemo(() => Portfolio.from(portfolioData, content), []);

  const [view, setView] = useState('home');
  const [fishEnabled, setFishEnabled] = useState(() => FishCursor.isSupported());

  /* Stars default to on, but off for anyone who asks for reduced motion, and
     the choice is remembered. Storage is wrapped because it throws in private
     browsing — a portfolio shouldn't fall over for a decoration setting. */
  const [starsEnabled, setStarsEnabled] = useState(() => {
    /* ?stars=on / ?stars=off wins over everything, so two links can be put
       side by side for an A/B comparison without touching any settings. */
    try {
      const forced = new URLSearchParams(window.location.search).get('stars');
      if (forced === 'on' || forced === 'off') return forced === 'on';
    } catch {
      /* no URL to read */
    }
    try {
      const saved = window.localStorage.getItem('milo-stars');
      if (saved !== null) return saved === 'on';
    } catch {
      /* no storage available */
    }
    return !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  });

  const toggleStars = () => {
    setStarsEnabled((on) => {
      const next = !on;
      try {
        window.localStorage.setItem('milo-stars', next ? 'on' : 'off');
      } catch {
        /* nothing to remember it with */
      }
      return next;
    });
  };

  const navigate = useCallback((next) => {
    setView(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // Keep the tab title in step with the current lane.
  useEffect(() => {
    const current = portfolio.lane(view);
    document.title = current
      ? `${current.label} — Milo Lin`
      : 'Milo Lin — Game Art, Tech Art, Product';
  }, [view, portfolio]);

  // Makes the live build identifiable without squinting at the corner.
  useEffect(() => {
    window.__MILO_VERSION__ = VERSION;
    console.log(`%cMilo Lin portfolio ${VERSION_LABEL}`, 'color:#5FD4C4');
  }, []);

  const lane = portfolio.lane(view);
  /* Views are 'home', a lane key, or 'case:<folder>'. */
  const study = view.startsWith('case:')
    ? caseStudies.find((c) => c.id === view.slice(5))
    : null;

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <ScrollEffects view={view} />
      <SplashLayer />
      <StarField enabled={starsEnabled} />
      <CursorTipLayer />
      <Textures textures={portfolio.profile.textures} />
      <FishCursorLayer enabled={fishEnabled} />

      <Nav portfolio={portfolio} current={view} onNavigate={navigate} />

      {study ? (
        <CaseStudyPage study={study} onBack={() => navigate('home')} />
      ) : lane ? (
        <LanePage portfolio={portfolio} lane={lane} onNavigate={navigate} />
      ) : (
        <HomePage portfolio={portfolio} onNavigate={navigate} />
      )}

      <Footer
        portfolio={portfolio}
        fishEnabled={fishEnabled}
        starsEnabled={starsEnabled}
        onToggleStars={toggleStars}
        onToggleFish={() => setFishEnabled((on) => !on)}
      />

      <span className="version-badge" title={`Build ${VERSION_LABEL}`}>
        {VERSION_LABEL}
      </span>
    </>
  );
}
