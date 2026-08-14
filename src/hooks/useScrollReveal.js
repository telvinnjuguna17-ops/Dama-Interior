import { useEffect, useRef } from 'react';

/**
 * Attaches an IntersectionObserver to the returned ref. When the element
 * scrolls into view, adds the 'is-visible' class (see .reveal in index.css),
 * which triggers a single fade+rise. Fires once per element — this is meant
 * to be one deliberate reveal per section, not a repeating scroll gimmick.
 */
export function useScrollReveal(threshold = 0.15) {
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          node.classList.add('is-visible');
          observer.unobserve(node);
        }
      },
      { threshold }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold]);

  return ref;
}
