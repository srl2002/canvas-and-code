export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Scroll to a section, keep the address bar in step, and move keyboard focus there too.
export function goTo(id) {
  if (id === 'home') dispatchEvent(new Event('home')); // folds the book back into the globe
  const e = document.getElementById(id);
  if (!e) return;
  e.scrollIntoView({ behavior: calm() ? 'instant' : 'smooth' });
  history.replaceState(null, '', '#' + id);
  e.focus({ preventScroll: true });
}
