import { ArrowLeft, ArrowRight } from '../components/Icons.jsx';
import ReelPlayer, { hasReel } from '../components/ReelPlayer.jsx';

/**
 * One case study.
 *
 * The shape is borrowed from the reference portfolio Milo sent: a spare
 * editorial page — a large title, a thin row of metadata, a short standfirst,
 * then alternating text and full-width imagery with a lot of air between.
 * The work carries the page; the chrome gets out of the way.
 *
 * Everything on it comes from `content/casestudyN/`.
 */
export default function CaseStudyPage({ study, onBack }) {
  if (!study) return null;

  const meta = [study.client, study.role, study.year].filter(Boolean);

  return (
    <main id="main" className="page case-page">
      <div className="wrap">
        <button type="button" className="lane-back" onClick={onBack} data-tip="Back to all case studies">
          <ArrowLeft size={16} />
          All case studies
        </button>

        <header className="case-head">
          <h1 className="t-big">{study.title}</h1>

          {meta.length > 0 && (
            <p className="case-meta">
              {meta.map((item, i) => (
                <span key={i}>{item}</span>
              ))}
            </p>
          )}

          {study.summary && <p className="t-med case-standfirst">{study.summary}</p>}

          {study.link && (
            <a
              className="case-visit"
              href={study.link}
              target="_blank"
              rel="noreferrer noopener"
              data-tip="Open the live site in a new tab"
            >
              Visit the live site
              <ArrowRight size={16} />
            </a>
          )}

          {study.tags.length > 0 && (
            <ul className="case-tags">
              {study.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          )}
        </header>
      </div>

      {study.sections.map((section, i) => (
        <section className="case-section" key={i} data-reveal>
          {(section.heading || section.body.length > 0) && (
            <div className="wrap case-copy">
              {section.heading && <h2 className="case-heading">{section.heading}</h2>}
              {section.body.map((paragraph, n) => (
                <p className="t-reg" key={n}>
                  {paragraph}
                </p>
              ))}
            </div>
          )}

          {/* A reel for this section: a file if there is one, otherwise a
              YouTube or Vimeo link from NN_video.txt. */}
          {section.video && hasReel({ file: section.video.kind === 'file' ? section.video.src : null, link: section.video.kind === 'link' ? section.video.src : null }) && (
            <div className="case-video">
              <ReelPlayer
                file={section.video.kind === 'file' ? section.video.src : null}
                link={section.video.kind === 'link' ? section.video.src : null}
                label={`Play ${section.heading || 'the demo'}`}
              />
            </div>
          )}

          {section.images.length > 0 && (
            /* One image runs full width; two or more share a row and wrap. */
            <div className={`case-shots count-${Math.min(section.images.length, 3)}`}>
              {section.images.map((image) => (
                <figure key={image.src}>
                  <img src={image.src} alt={image.alt} loading="lazy" decoding="async" />
                </figure>
              ))}
            </div>
          )}
        </section>
      ))}

      <div className="wrap case-foot">
        <button type="button" className="to-top" onClick={onBack} data-tip="Back to all case studies">
          <ArrowLeft size={18} />
          All case studies
        </button>
      </div>
    </main>
  );
}

/** The index: a plain list of studies, in the reference's spare style. */
export function CaseStudyIndex({ studies, onOpen }) {
  if (!studies?.length) return null;

  return (
    <section className="section wrap" id="case-studies">
      <div className="section-head" data-reveal>
        <p className="label">Case Studies</p>
        <h2 className="t-med">Selected work, start to finish</h2>
      </div>

      <ul className="case-list">
        {studies.map((study, i) => (
          <li key={study.id} data-reveal data-delay={String(Math.min(i, 4))}>
            <button
              type="button"
              className="case-link"
              onClick={() => onOpen(study.id)}
              data-tip={study.summary || `Open the ${study.title} case study`}
            >
              {study.cover && (
                <span className="case-thumb">
                  <img src={study.cover.src} alt="" loading="lazy" decoding="async" />
                </span>
              )}

              <span className="case-link-text">
                <span className="case-link-title">{study.title}</span>
                {study.client && <span className="case-link-client">{study.client}</span>}
              </span>

              <span className="case-link-year">{study.year}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
