import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FiAward, FiBookOpen, FiBriefcase, FiExternalLink, FiFolder, FiGrid, FiLock, FiLogOut, FiMail, FiMenu, FiMoon, FiSettings, FiSun, FiUser, FiX,
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import api from '../../services/api';

const LINKS = [
  { to: 'dashboard', label: 'Dashboard', icon: FiGrid },
  { to: 'profile', label: 'Profile', icon: FiUser },
  { to: 'skills', label: 'Skills', icon: FiAward },
  { to: 'projects', label: 'Projects', icon: FiFolder },
  { to: 'experience', label: 'Experience', icon: FiBriefcase },
  { to: 'education', label: 'Education', icon: FiBookOpen },
  { to: 'messages', label: 'Messages', icon: FiMail, badge: true },
  { to: 'settings', label: 'Website Settings', icon: FiSettings },
  { to: 'account', label: 'Account', icon: FiLock },
];

function Sidebar({ unread, onNavigate }) {
  const { admin, logout } = useAuth();
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 px-5 py-5">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-violet-600 font-bold text-white">{(admin?.name || 'A')[0]}</span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">Portfolio Admin</p>
          <p className="truncate text-xs text-gray-500 dark:text-gray-400">{admin?.email}</p>
        </div>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3" aria-label="Admin">
        {LINKS.map(({ to, label, icon: Icon, badge }) => (
          <NavLink
            key={to}
            to={`/admin/${to}`}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                isActive ? 'bg-violet-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5'
              }`
            }
          >
            <Icon className="shrink-0" />
            <span className="flex-1">{label}</span>
            {badge && unread > 0 && <span className="rounded-full bg-red-500 px-1.5 text-xs font-semibold text-white">{unread}</span>}
          </NavLink>
        ))}
      </nav>
      <div className="space-y-0.5 border-t border-gray-200 p-3 dark:border-white/5">
        <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5">
          <FiExternalLink /> View website
        </a>
        <button onClick={() => logout()} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-red-50 hover:text-red-600 dark:text-gray-300 dark:hover:bg-red-500/10">
          <FiLogOut /> Log out
        </button>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const { theme, toggle } = useTheme();
  const { pathname } = useLocation();

  useEffect(() => {
    api.get('/contact?limit=1').then((r) => setUnread(r.data.unread)).catch(() => {});
  }, [pathname]);

  useEffect(() => {
    const prev = document.title;
    document.title = 'Admin · Portfolio';
    return () => { document.title = prev; };
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-grey-900 dark:text-gray-100">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-gray-200 bg-white dark:border-white/5 dark:bg-grey-800 lg:block">
        <Sidebar unread={unread} />
      </aside>

      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-40 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
            <motion.aside className="absolute inset-y-0 left-0 w-72 bg-white shadow-xl dark:bg-grey-800" initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ ease: 'easeOut', duration: 0.25 }}>
              <button className="absolute right-3 top-5 p-1" onClick={() => setOpen(false)} aria-label="Close menu"><FiX size={20} /></button>
              <Sidebar unread={unread} onNavigate={() => setOpen(false)} />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-gray-200 bg-white/80 px-4 backdrop-blur dark:border-white/5 dark:bg-grey-900/80 md:px-8">
          <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><FiMenu size={20} /></button>
          <span className="text-sm text-gray-500 dark:text-gray-400 lg:block hidden">Manage everything on your public portfolio from here.</span>
          <button onClick={toggle} aria-label="Toggle theme" className="grid h-9 w-9 place-items-center rounded-lg hover:bg-gray-100 dark:hover:bg-white/5">
            {theme === 'dark' ? <FiSun /> : <FiMoon />}
          </button>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-8">
          <motion.div key={pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
            <Outlet context={{ setUnread }} />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
