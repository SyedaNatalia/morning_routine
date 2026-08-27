import { Link } from 'react-router-dom';
import logo from '../assets/logo.png';

export default function Footer() {
  return (
    <footer className="bg-ink text-paper/70 pt-16 pb-8">
      <div className="max-w-[1220px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10 pb-12 border-b border-paper/12">
          <div className="col-span-1 sm:col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <img src={logo} alt="Morning Routine Builder logo" className="w-9 h-9 rounded-xl" />
              <span className="font-display font-bold text-[16px] text-paper">Morning Routine Builder</span>
            </Link>
            <p className="text-[14px] leading-relaxed max-w-[240px]">
              Personalised routines, smart reminders, and progress tracking for a better start to every day.
            </p>
          </div>

          <div>
            <p className="font-mono text-[11px] tracking-[0.08em] uppercase text-paper/45 mb-4">Product</p>
            <ul className="flex flex-col gap-3 text-[14.5px]">
              <li><Link to="/#features" className="hover:text-paper transition-colors">Features</Link></li>
              <li><Link to="/#how-it-works" className="hover:text-paper transition-colors">How it works</Link></li>
              <li><Link to="/#faq" className="hover:text-paper transition-colors">FAQ</Link></li>
              <li><Link to="/#download" className="hover:text-paper transition-colors">Download</Link></li>
            </ul>
          </div>

          <div>
            <p className="font-mono text-[11px] tracking-[0.08em] uppercase text-paper/45 mb-4">Resources</p>
            <ul className="flex flex-col gap-3 text-[14.5px]">
              <li><Link to="/blog" className="hover:text-paper transition-colors">Blog</Link></li>
              <li><a href="#" className="hover:text-paper transition-colors">Guides</a></li>
              <li><a href="#" className="hover:text-paper transition-colors">Support</a></li>
            </ul>
          </div>

          <div>
            <p className="font-mono text-[11px] tracking-[0.08em] uppercase text-paper/45 mb-4">Company</p>
            <ul className="flex flex-col gap-3 text-[14.5px]">
              <li><a href="#" className="hover:text-paper transition-colors">About</a></li>
              <li><a href="#" className="hover:text-paper transition-colors">Privacy</a></li>
              <li><a href="#" className="hover:text-paper transition-colors">Terms</a></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12.5px] text-paper/40">
          <p>© {new Date().getFullYear()} Morning Routine Builder. All rights reserved.</p>
          <p className="font-mono">Made for better mornings.</p>
        </div>
      </div>
    </footer>
  );
}