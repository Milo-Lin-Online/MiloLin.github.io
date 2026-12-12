import { useEffect } from 'react';

/**
 * Publishes the optional texture images as CSS custom properties.
 *
 * Each property is layered ON TOP of the painted fallback in index.css, so a
 * missing or un-set texture simply doesn't paint and the original look stays.
 * Nothing here needs a conditional in the stylesheet.
 */
export default function Textures({ textures }) {
  useEffect(() => {
    const root = document.documentElement;
    const map = {
      '--tex-page': textures?.background,
      '--tex-board': textures?.board,
      '--tex-sticky': textures?.sticky,
      '--tex-plate': textures?.titlePlate,
    };

    for (const [name, src] of Object.entries(map)) {
      if (src) root.style.setProperty(name, `url("${src}")`);
      else root.style.removeProperty(name);
    }

    return () => Object.keys(map).forEach((name) => root.style.removeProperty(name));
  }, [textures]);

  return null;
}
