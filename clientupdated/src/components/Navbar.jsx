import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import logo from '../assets/logo.png';

const navLinks = [
  { label: 'Features', to: '/#features' },
  { label: 'How it works', to: '/#how-it-works' },
  { label: 'Blog', to: '/blog' },
  { label: 'FAQ', to: '/#faq' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-paper/85 backdrop-blur-md border-b border-ink/10">
      <div className="max-w-[1220px] mx-auto px-5 sm:px-8 h-16 sm:h-[72px] flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 shrink-0" onClick={() => setOpen(false)}>
          <img src={logo} alt="Morning Routine Builder logo" className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl shadow-card" />
          <span className="font-display font-bold text-[15px] sm:text-[17px] leading-tight tracking-tight">
            Morning Routine<br className="hidden sm:block" /> <span className="sm:hidden"> </span>Builder
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className={`text-[14.5px] font-medium text-ink-soft hover:text-ink transition-colors ${
                link.to === '/blog' && location.pathname.startsWith('/blog') ? 'text-ink' : ''
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <Link
            to="/#download"
            className="inline-flex items-center rounded-full bg-ink text-paper text-[14px] font-semibold px-5 py-2.5 hover:bg-ember transition-colors shadow-card"
          >
            Get the app
          </Link>
        </div>

        <button
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="md:hidden w-10 h-10 flex items-center justify-center rounded-full border border-ink/12"
        >
          <div className="w-4 flex flex-col gap-[5px]">
            <span className={`h-[1.6px] bg-ink transition-transform ${open ? 'translate-y-[6.5px] rotate-45' : ''}`} />
            <span className={`h-[1.6px] bg-ink transition-opacity ${open ? 'opacity-0' : ''}`} />
            <span className={`h-[1.6px] bg-ink transition-transform ${open ? '-translate-y-[6.5px] -rotate-45' : ''}`} />
          </div>
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-ink/10 bg-paper px-5 py-4 flex flex-col gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              onClick={() => setOpen(false)}
              className="py-3 text-[15px] font-semibold border-b border-ink/8 last:border-b-0"
            >
              {link.label}
            </Link>
          ))}
          <Link
            to="/#download"
            onClick={() => setOpen(false)}
            className="mt-4 inline-flex justify-center items-center rounded-full bg-ink text-paper text-[14.5px] font-semibold px-5 py-3"
          >
            Get the app
          </Link>
        </div>
      )}
    </header>
  );
}