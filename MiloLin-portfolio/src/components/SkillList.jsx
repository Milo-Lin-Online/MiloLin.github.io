import { FishShape } from './primitives.jsx';

/**
 * Skills: three categories, each a plain list of the apps and methods.
 *
 * The filing-cabinet version was dropped — it buried the app names a click
 * deep. Everything is visible at once now.
 */
export default function SkillList({ skills }) {
  return (
    <div className="skill-bin">
      {(skills ?? []).map((group, i) => (
        <section
          className="skill-group"
          key={group.name}
          style={{ '--cat': `var(--${group.color})` }}
          data-reveal
          data-delay={String(Math.min(i, 4))}
          data-tip={`${group.items.length} things I use for ${group.name.toLowerCase()} work`}
        >
          <h3 className="skill-group-name">
            <FishShape color={`var(--${group.color})`} still />
            {group.name}
          </h3>

          <ul className="skill-apps">
            {group.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** Flat map for the bulletin board's fish, so a category and its fish agree. */
export function flattenSkills(skills) {
  const map = {};
  const colors = {};
  for (const group of skills ?? []) {
    map[group.name] = group.items;
    colors[group.name] = group.color;
  }
  return { skills: map, colors };
}
