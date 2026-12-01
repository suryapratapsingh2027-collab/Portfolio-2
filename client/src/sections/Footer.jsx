import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FiArrowUp } from 'react-icons/fi';
import SocialIcon, { socialLabel } from '../components/SocialIcon';
import { scrollToId } from '../utils';

export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > 600);
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <AnimatePresence>
      {show && (
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          onClick={() => scrollToId('home')}
          aria-label="Back to top"
          className="fixed bottom-5 right-5 z-30 grid h-11 w-11 place-items-center rounded-full bg-violet-600 text-white shadow-lg shadow-violet-600/30 transition hover:-translate-y-1 hover:bg-violet-700"
        >
          <FiArrowUp size={20} />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

export default function Footer({ name, socials = [], navs, footerText }) {
  const year = new Date().getFullYear();
  return (
    <footer className="w-full bg-white text-gray-500 dark:bg-grey-800 dark:text-gray-300">
      <div className="mx-4 flex flex-col items-center justify-between gap-6 py-8 md:mx-6 md:flex-row md:items-start lg:mx-10 xl:mx-auto xl:max-w-6xl">
        <div className="text-center md:text-left">
          <p className="text-lg font-medium text-black dark:text-white">{name}</p>
          {footerText && <p className="mt-1 max-w-xs text-sm">{footerText}</p>}
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm">
            {[{ id: 'home', label: 'Home' }, ...navs].map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} onClick={(e) => { e.preventDefault(); scrollToId(n.id); }} className="transition-colors hover:text-violet-600">{n.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        {socials.length > 0 && (
          <div className="flex items-center gap-1">
            {socials.map((s) => (
              <a key={s._id || s.url} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={socialLabel(s.platform)}
                className="grid place-items-center rounded-full p-3 text-lg transition-colors hover:bg-gray-100 hover:text-violet-600 dark:hover:bg-grey-900">
                <SocialIcon platform={s.platform} />
              </a>
            ))}
          </div>
        )}
      </div>
      <div className="border-t border-gray-100 py-4 text-center text-sm dark:border-grey-900">
        © {year} {name}. Made with <span className="inline-block animate-pulse">❤️</span> by <span className="text-violet-600">{name}</span>
      </div>
    </footer>
  );
}
