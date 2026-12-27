import { useEffect } from 'react';

const TARGET_SELECTOR = '#main-content > .s-block:not(.s-block--enhanced-slider)';

/**
 * Adds a one-time scroll reveal to home page blocks.
 *
 * Content is visible by default: only blocks below the fold get
 * `.is-reveal-target` after hydration. The hero is never targeted, and users
 * who prefer reduced motion get no observer or hiding at all. Survives route
 * changes through the `pathname` dependency and cleans up its classes.
 */
export function useRevealOnScroll(pathname: string) {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    if (typeof IntersectionObserver === 'undefined') return;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (reducedMotion?.matches) return;

    const main = document.getElementById('main-content');
    if (!main) return;
    if (!main.querySelector(':scope > .s-block--enhanced-slider')) return;

    const processed = new Set<Element>();
    let scanTimer = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const block = entry.target as HTMLElement;
          block.classList.add('is-revealed');
          observer.unobserve(block);
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );

    const process = () => {
      const blocks = main.querySelectorAll<HTMLElement>(TARGET_SELECTOR);
      blocks.forEach((block, index) => {
        if (processed.has(block)) return;
        processed.add(block);

        const rect = block.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.88) {
          block.classList.add('is-revealed');
          return;
        }

        block.style.setProperty('--reveal-delay', `${Math.min(index, 3) * 50}ms`);
        block.classList.add('is-reveal-target');
        observer.observe(block);
      });
    };

    const schedule = () => {
      if (scanTimer) return;
      scanTimer = window.setTimeout(() => {
        scanTimer = 0;
        process();
      }, 0);
    };

    schedule();

    // Catch blocks added after the first scan (lazy data / editor preview).
    const mutations = new MutationObserver(schedule);
    mutations.observe(main, { childList: true });

    const onReducedMotionChange = () => {
      if (!reducedMotion?.matches) return;
      processed.forEach((element) => element.classList.add('is-revealed'));
    };
    reducedMotion?.addEventListener?.('change', onReducedMotionChange);

    return () => {
      window.clearTimeout(scanTimer);
      observer.disconnect();
      mutations.disconnect();
      reducedMotion?.removeEventListener?.('change', onReducedMotionChange);
      processed.forEach((element) => {
        element.classList.remove('is-reveal-target', 'is-revealed');
        (element as HTMLElement).style.removeProperty('--reveal-delay');
      });
    };
  }, [pathname]);
}
