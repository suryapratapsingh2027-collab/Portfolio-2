export const fmtMonth = (d) => (d ? new Date(d).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : '');

export function expDuration(e) {
  const start = fmtMonth(e.startDate);
  const end = e.current ? 'Present' : fmtMonth(e.endDate);
  return [start, end].filter(Boolean).join(' - ');
}

export function eduDuration(e) {
  if (e.current) return `${e.startYear ? `${e.startYear} - ` : ''}Present`;
  if (e.startYear && e.endYear) return `${e.startYear} - ${e.endYear}`;
  return String(e.endYear || e.startYear || '');
}

export const scrollToId = (id) => {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 64, behavior: reduce ? 'auto' : 'smooth' });
  history.replaceState(null, '', id === 'home' ? window.location.pathname : `#${id}`);
};

export const firstName = (name = '') => name.trim().split(/\s+/)[0] || '';
