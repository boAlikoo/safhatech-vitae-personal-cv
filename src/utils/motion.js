// Motion helpers for the KINETIC design. They hold no content.
import { useEffect } from 'react';

export const motionAllowed = () =>
  matchMedia('(prefers-reduced-motion: no-preference)').matches && 'IntersectionObserver' in window;

const clamp = (value) => Math.min(1, Math.max(0, value));

// Adds "is-in" to every [data-reveal] element the first time it scrolls into view.
// The hidden starting state only exists while <html> has the "motion" class (set in main.jsx),
// so content is always visible when motion is off or this code cannot run.
export function useReveal(deps) {
  useEffect(() => {
    if (!document.documentElement.classList.contains('motion')) return;
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      observer.unobserve(entry.target);
    }), { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll('[data-reveal]:not(.is-in)').forEach(element => observer.observe(element));
    return () => observer.disconnect();
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
}

// Scroll-linked values, written as CSS variables (transform-only animation in CSS):
//   [data-scroll]  --progress: 0 when the element's top enters the bottom of the screen,
//                  1 when its top reaches the top of the screen.
//   [data-stage]   --stage: 0 → 1 while the element travels from the bottom to 30% of the screen
//                  (used for section reveals).
//   <html>         --scroll: page scroll in screen heights (0 → 1.5), used by the opening.
// Runs at most once per frame and only while scrolling; never changes how scrolling behaves.
export function useScrollVariables(deps) {
  useEffect(() => {
    if (!document.documentElement.classList.contains('motion')) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const height = innerHeight;
      document.documentElement.style.setProperty('--scroll', Math.min(scrollY / height, 1.5).toFixed(4));
      document.querySelectorAll('[data-scroll]').forEach(element => {
        const box = element.getBoundingClientRect();
        if (box.bottom < -height || box.top > height * 2) return;
        element.style.setProperty('--progress', clamp((height - box.top) / (height + box.height)).toFixed(4));
      });
      document.querySelectorAll('[data-stage]').forEach(element => {
        const top = element.getBoundingClientRect().top;
        element.style.setProperty('--stage', clamp((height - top) / (height * 0.7)).toFixed(4));
      });
    };
    const request = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    addEventListener('scroll', request, { passive: true });
    addEventListener('resize', request);
    return () => {
      removeEventListener('scroll', request);
      removeEventListener('resize', request);
      cancelAnimationFrame(frame);
    };
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
}
