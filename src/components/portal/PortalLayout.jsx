// src/components/portal/PortalLayout.jsx
// App shell for the patient and doctor portals: sidebar on desktop, drawer on mobile.

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, LogOut, Sun, Moon, Globe } from 'lucide-react';
import { useRouter, Link } from '../../context/RouterContext';
import { useTheme } from '../../context/ThemeContext';
import { DemoTag, cx } from './ui';

const NavList = ({ items, path, onPick }) => (
  <nav className="space-y-0.5" aria-label="Portal">
    {items.map((item) => {
      const active = item.match ? item.match(path) : path === item.to;
      return (
        <Link
          key={item.to}
          to={item.to}
          onClick={onPick}
          aria-current={active ? 'page' : undefined}
          className={cx(
            'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
            active ? 'nav-pill-active shadow-soft-sm' : 'text-[#2A2A2E] hover:bg-[#B8643C]/10 hover:text-[#B8643C]',
          )}
        >
          <item.icon className="w-4 h-4 shrink-0" />
          <span className="truncate">{item.label}</span>
          {item.badge ? <span className="ml-auto chip bg-[#B8643C] text-white !py-px">{item.badge}</span> : null}
        </Link>
      );
    })}
  </nav>
);

export const PortalLayout = ({ portalName, items, user, onLogout, children }) => {
  const { path } = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [path]);

  const sidebar = (
    <div className="flex flex-col h-full">
      <Link to="/" className="flex items-center gap-2.5 px-5 h-16 border-b border-[#E7E3DC] shrink-0">
        <img src="/images/hospital/logo.png" alt="" className="w-9 h-9 object-contain" />
        <span className="min-w-0">
          <span className="block font-serif font-semibold text-[17px] text-[#1C1917] leading-tight">Sri Raghurama</span>
          <span className="block text-[10px] uppercase tracking-wider text-[#6B6A72] font-medium">{portalName}</span>
        </span>
      </Link>
      <div className="flex-1 overflow-y-auto custom-scrollbar px-3 py-4" data-lenis-prevent>
        <NavList items={items} path={path} onPick={() => setOpen(false)} />
      </div>
      <div className="border-t border-[#E7E3DC] p-3 space-y-1 shrink-0">
        {user}
        <Link to="/" className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-[#6B6A72] hover:text-[#B8643C] hover:bg-[#B8643C]/10">
          <Globe className="w-4 h-4" /> Hospital website
        </Link>
        <button type="button" onClick={onLogout} className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-[#6B6A72] hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 cursor-pointer">
          <LogOut className="w-4 h-4" /> Log out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex">
      <aside className="hidden lg:block w-64 shrink-0 bg-white border-r border-[#E7E3DC] sticky top-0 h-screen">{sidebar}</aside>

      <AnimatePresence>
        {open && (
          <motion.div className="lg:hidden fixed inset-0 z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-[#1C1917]/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
            <motion.aside
              className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-white border-r border-[#E7E3DC] shadow-soft-lg"
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            >
              {sidebar}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-[#FAF7F2]/85 backdrop-blur-md border-b border-[#E7E3DC] flex items-center gap-3 px-4 sm:px-6 lg:px-8">
          <button type="button" onClick={() => setOpen(true)} className="lg:hidden w-10 h-10 rounded-lg border border-[#E7E3DC] bg-white flex items-center justify-center text-[#1C1917] cursor-pointer" aria-label="Open menu">
            <Menu className="w-5 h-5" />
          </button>
          <p className="lg:hidden font-serif font-semibold text-lg text-[#1C1917] truncate">{portalName}</p>
          <div className="ml-auto flex items-center gap-2">
            <DemoTag className="hidden sm:inline-flex">Demo data · this browser only</DemoTag>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="w-10 h-10 rounded-lg border border-[#E7E3DC] bg-white flex items-center justify-center cursor-pointer hover:text-[#B8643C]"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-stone-700" />}
            </button>
          </div>
        </header>
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-6xl w-full mx-auto animate-fade-up" key={path}>
          {children}
        </main>
      </div>
    </div>
  );
};

export default PortalLayout;
