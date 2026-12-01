import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FiSun, FiMoon } from 'react-icons/fi';
import { CgClose, CgMenuRight } from 'react-icons/cg';
import { useTheme } from '../context/ThemeContext';
import useScrolled from '../hooks/useScrolled';
import useActiveSection from '../hooks/useActiveSection';
import { scrollToId } from '../utils';
import { assetUrl } from '../services/api';

function Brand({ logo, logoImage }) {
  return (
    <span className="flex items-center gap-2.5">
      {logoImage && <img src={assetUrl(logoImage)} alt="" width="32" height="32" className="h-8 w-8 rounded-lg transition-transform duration-300 group-hover:rotate-[-6deg] group-hover:scale-105" />}
      <span>{logo}</span>
    </span>
  );
}

function ThemeToggle({ className = '' }) {
  const { theme, toggle } = useTheme();
  return (
    <button
      onClick={toggle}
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`grid h-8 w-8 place-items-center rounded-full transition-colors ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={theme} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
          {theme === 'dark' ? <FiSun /> : <FiMoon />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

export default function Header({ logo, logoImage, navs }) {
  const [open, setOpen] = useState(false);
  const scrolled = useScrolled(90);
  const active = useActiveSection(['home', ...navs.map((n) => n.id)]);
  const items = [{ id: 'home', label: 'Home' }, ...navs];

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const go = (id) => {
    setOpen(false);
    scrollToId(id);
  };

  return (
    <header
      className={`fixed z-30 flex w-full min-w-full flex-col backdrop-blur-lg transition-colors duration-300 ${
        scrolled ? 'border-b border-gray-200 bg-white/40 dark:border-b-0 dark:bg-grey-900/40' : 'border-b-0'
      }`}
    >
      {/* Desktop */}
      <nav aria-label="Primary" className="mx-auto hidden w-full items-center justify-between py-4 sm:flex md:px-6 lg:w-11/12 2xl:w-4/5 2xl:px-0">
        <a href="#home" onClick={(e) => { e.preventDefault(); go('home'); }} aria-label={`${logo}, home`} className="group ml-4 text-lg font-medium transition-colors hover:text-violet-700 dark:hover:text-violet-500 2xl:ml-6 md:ml-0">
          <Brand logo={logo} logoImage={logoImage} />
        </a>
        <ul className="flex items-center gap-6 lg:gap-8">
          {items.map((n) => (
            <li key={n.id}>
              <a
                href={`#${n.id}`}
                onClick={(e) => { e.preventDefault(); go(n.id); }}
                aria-current={active === n.id ? 'true' : undefined}
                className={`relative capitalize transition-colors hover:text-violet-700 dark:hover:text-violet-500 ${active === n.id ? 'text-violet-700 dark:text-violet-500' : ''}`}
              >
                {n.label}
                {active === n.id && (
                  <motion.span layoutId="nav-underline" className="absolute -bottom-1.5 left-0 right-0 h-0.5 rounded-full bg-violet-600" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />
                )}
              </a>
            </li>
          ))}
          <li><ThemeToggle className="hover:bg-gray-100 dark:hover:bg-violet-700" /></li>
        </ul>
      </nav>

      {/* Mobile */}
      <nav aria-label="Mobile" className="flex items-center justify-between p-4 sm:hidden">
        <a href="#home" onClick={(e) => { e.preventDefault(); go('home'); }} aria-label={`${logo}, home`} className="group text-lg font-medium"><Brand logo={logo} logoImage={logoImage} /></a>
        <div className="flex items-center gap-4">
          <ThemeToggle className="bg-gray-100 dark:bg-violet-700" />
          <button onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open}><CgMenuRight size={22} /></button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-50 flex sm:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="w-1/4 bg-black/20" onClick={() => setOpen(false)} />
            <motion.div
              className="flex min-h-screen w-3/4 flex-col gap-3 bg-gray-100/95 p-4 backdrop-blur-sm dark:bg-grey-900/95"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ ease: 'easeOut', duration: 0.3 }}
            >
              <button className="my-2 self-end" onClick={() => setOpen(false)} aria-label="Close menu"><CgClose size={22} /></button>
              {items.map((n, i) =>
                n.id === 'contact' ? null : (
                  <motion.a
                    key={n.id}
                    href={`#${n.id}`}
                    onClick={(e) => { e.preventDefault(); go(n.id); }}
                    initial={{ x: 20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.05 * i + 0.1 }}
                    className={`rounded px-4 py-2 capitalize transition-colors hover:text-violet-600 ${active === n.id ? 'bg-violet-50 text-violet-700 dark:bg-violet-900/20 dark:text-violet-400' : ''}`}
                  >
                    {n.label}
                  </motion.a>
                )
              )}
              {items.some((n) => n.id === 'contact') && (
                <a href="#contact" onClick={(e) => { e.preventDefault(); go('contact'); }} className="mt-2 rounded-md bg-violet-600 px-6 py-2 text-center text-white hover:bg-violet-700">
                  Contact
                </a>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}